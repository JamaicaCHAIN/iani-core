-- | Replays a trace of random transactions from the Rust rules through
-- 'Rules' and stops at the first difference. See @model/README.md@.
module Main (main) where

import Control.Monad (foldM, forM_, unless)
import qualified Data.ByteString.Char8 as B
import Data.ByteString.Char8 (ByteString)
import Data.Char (chr, digitToInt)
import Data.List ((\\))
import qualified Data.Map.Strict as Map
import qualified Data.Set as Set
import System.Environment (getArgs)
import System.Exit (die)

import Rules

-- | Where the replay has got to.
data Replay = Replay
  { net :: Network
  , run :: ByteString -- ^ Names the seed, so a failure can be repeated.
  , books :: Books
  , fees :: Amount
  , said :: [ByteString] -- ^ The books as the Rust describes them.
  , blocks :: Int
  , tally :: Map.Map String Int
  }

main :: IO ()
main = do
  args <- getArgs
  case args of
    [schedule] -> checkSchedule schedule
    _ -> die "usage: check vectors/emission.csv < trace"
  trace <- B.lines <$> B.getContents
  -- Without its last line the trace was cut short, which must not pass.
  case reverse trace of
    end : _ | end == B.pack "done" -> pure ()
    _ -> die "The trace is incomplete."
  let start = Replay (Network B.empty 0 0) B.empty empty 0 [] 0 Map.empty
  end <- foldM step start (zip [1 ..] (init trace))
  let seen what = Map.findWithDefault 0 what (tally end)
      expected = map ("allowed " ++) actions ++ map show [minBound .. maxBound :: Refusal]
      rare = [what | what <- expected, seen what < 20]
  forM_ expected $ \what -> putStrLn (pad 28 what ++ show (seen what))
  unless (null rare) $ die ("Barely tested: " ++ unwords rare)
  putStrLn $
    "Rust and Haskell agree on " ++ show (sum (tally end)) ++ " transactions in "
      ++ show (blocks end) ++ " blocks."

-- | The Python in @tools/reference.py@ writes this file from the same formula.
checkSchedule :: FilePath -> IO ()
checkSchedule path = do
  rows <- map (B.split ',') . drop 1 . B.lines <$> B.readFile path
  forM_ rows $ \row -> case map number row of
    h : reward : _ | subsidy h == reward -> pure ()
    _ -> die ("Coin schedule differs: " ++ show row)

step :: Replay -> (Int, ByteString) -> IO Replay
step r (at, line) = case B.words line of
  [k, seed, chain, wait, window]
    | k == B.pack "network" ->
        pure r {net = Network (unhex chain) (number wait) (number window), run = seed, books = empty}
  [k] | k == B.pack "block" -> pure r {books = open (books r), fees = 0, said = []}
  k : outcome : rest | k == B.pack "tx" -> transaction (B.unpack outcome) (parseTx rest)
  [k, miner] | k == B.pack "mined" -> closeBlock (unhex miner)
  k : _ | k == B.pack "=" -> pure r {said = B.drop 2 line : said r}
  _ -> stop ["Unreadable line: " ++ B.unpack line]
  where
    stop why = die (unlines (("Seed " ++ B.unpack (run r) ++ ", block " ++ show (height (books r)) ++ ", trace line " ++ show at ++ ":") : why))

    transaction outcome tx = case (outcome, refusals (net r) (books r) tx) of
      ("ok", []) -> pure (note ("allowed " ++ name (action tx))) {books = perform (books r) tx, fees = fees r + fee tx}
      -- The Rust names one reason. It must be one of the real ones.
      (why, reasons) | why `elem` map show reasons -> pure (note why)
      (_, reasons) ->
        stop
          [ "  " ++ B.unpack line
          , "  Rust:    " ++ outcome
          , "  Haskell: " ++ if null reasons then "ok" else unwords (map show reasons)
          ]
    note what = r {tally = Map.insertWith (+) what 1 (tally r)}

    closeBlock miner = do
      let now = seal (net r) miner (fees r) (books r)
          ours = describe now
      unless (null (unsound now)) $ stop (unsound now)
      unless (null (said r \\ ours) && null (ours \\ said r)) $
        stop
          ( "The books differ after this block."
              : map (("  Rust:    " ++) . B.unpack) (said r \\ ours)
              ++ map (("  Haskell: " ++) . B.unpack) (ours \\ said r)
          )
      pure r {books = now, blocks = blocks r + 1}

actions :: [String]
actions = ["pay", "list", "buy", "send", "present", "handover", "cancel", "refund", "redeem"]

name :: Action -> String
name a = case a of
  Pay _ _ -> "pay"
  List _ -> "list"
  Buy _ _ -> "buy"
  Send _ _ _ -> "send"
  Present _ _ -> "present"
  HandOver _ -> "handover"
  Cancel _ -> "cancel"
  Refund _ _ -> "refund"
  Redeem _ _ _ -> "redeem"

-- | The books as text, one fact to a line, in the form the trace uses.
describe :: Books -> [ByteString]
describe b =
  map B.unwords $
    [[B.pack "issued", int (sum (map subsidy [1 .. height b]))]]
      ++ [[B.pack "coins", hex who, int n] | (who, n) <- Map.toList (coins b)]
      ++ [[B.pack "counter", hex who, int n] | (who, n) <- Map.toList (counters b)]
      ++ [[B.pack "reward", int h, hex who, int n] | (h, (who, n)) <- Map.toList (rewards b)]
      ++ [[B.pack "units", int item, hex who, int n] | ((item, who), n) <- Map.toList (held b)]
      ++ [[B.pack "order", int i, int (orderOf o), hex (holder o), int (orderUnits o), int (presentedAt o)] | (i, o) <- Map.toList (orders b)]
      ++ [[B.pack "used", int end, hex who, int n] | (who, n, end) <- Set.toList (redeemed b)]
      ++ [B.pack "goods" : int i : hex (seller g) : terms (listing g) ++ map int [sold g, handedOver g, refunded g, locked g] | (i, g) <- Map.toList (goods b)]
      ++ [[B.pack "next", int (toInteger (Map.size (goods b))), int (nextOrder b)]]
  where
    terms l = [hex (symbol l), hex (redeemsFor l)] ++ map int [price l, upfrontShare l, maxUnits l, expiresAt l]

parseTx :: [ByteString] -> Tx
parseTx (chain : who : count : paid : until' : kind : rest) =
  Tx (unhex chain) (unhex who) (number count) (number paid) (number until') $
    case (B.unpack kind, rest) of
      ("pay", [to, n]) -> Pay (unhex to) (number n)
      ("list", [sym, text, cost, share, most, end]) ->
        List (Listing (unhex sym) (unhex text) (number cost) (number share) (number most) (number end))
      ("buy", [item, n]) -> Buy (number item) (number n)
      ("send", [item, to, n]) -> Send (number item) (unhex to) (number n)
      ("present", [item, n]) -> Present (number item) (number n)
      ("handover", [order]) -> HandOver (number order)
      ("cancel", [order]) -> Cancel (number order)
      ("refund", [item, n]) -> Refund (number item) (number n)
      ("redeem", [item, n, to]) -> Redeem (number item) (number n) (unhex to)
      _ -> error ("Unreadable action: " ++ B.unpack (B.unwords (kind : rest)))
parseTx fields = error ("Unreadable transaction: " ++ B.unpack (B.unwords fields))

number :: ByteString -> Integer
number s = case B.readInteger s of
  Just (n, rest) | B.null rest -> n
  _ -> error ("Not a number: " ++ B.unpack s)

int :: Integer -> ByteString
int = B.pack . show

-- | Hex starts with @x@, so that empty text is still a word.
unhex :: ByteString -> ByteString
unhex = B.pack . pairs . drop 1 . B.unpack
  where
    pairs (a : b : rest) = chr (16 * digitToInt a + digitToInt b) : pairs rest
    pairs _ = []

hex :: ByteString -> ByteString
hex = B.cons 'x' . B.concatMap (\c -> B.pack [digit (fromEnum c `div` 16), digit (fromEnum c `mod` 16)])
  where
    digit = B.index (B.pack "0123456789abcdef")

pad :: Int -> String -> String
pad n s = s ++ replicate (n - length s) ' '
