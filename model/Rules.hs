-- | IANI's rules for coins, fees and goods tokens, written a second time.
--
-- Read this as the rules themselves. The Rust in @crates/rules@ is what the
-- network runs. This file is never part of a node; 'Main' checks that the two
-- agree.
--
-- It is written from the "Monetary policy", "Goods tokens" and "Accounts,
-- transactions and fees" sections of the design, and does things differently
-- from the Rust on purpose:
--
--   * Numbers have no size limit, so nothing here can overflow.
--   * 'refusals' lists every rule a transaction breaks, where the Rust stops
--     at the first. The order of checks is therefore never a rule.
--   * The IANI locked behind a listing is worked out from its unit counts
--     ('locked'), where the Rust keeps a running total.
--
-- "Unwritten" marks a rule the design does not spell out. Those were taken
-- from the Rust, so agreement on them proves less.
module Rules where

import qualified Data.ByteString.Char8 as B
import Data.ByteString.Char8 (ByteString)
import qualified Data.ByteString as Bytes (isValidUtf8)
import qualified Data.Map.Strict as Map
import Data.Map.Strict (Map)
import qualified Data.Set as Set
import Data.Set (Set)

type Person = ByteString
type Height = Integer
type Units = Integer
type ListingId = Integer
type OrderId = Integer

-- | IANI, counted in atomic units: 100,000,000 to one IANI.
type Amount = Integer

-- | What differs between networks.
data Network = Network
  { genesis :: ByteString
  , maturity :: Height -- ^ Blocks before a miner can spend a reward.
  , patience :: Height -- ^ Blocks a seller has to answer a presented token.
  }

-- | What a seller publishes. It never changes.
data Listing = Listing
  { symbol :: ByteString
  , redeemsFor :: ByteString
  , price :: Amount
  , upfrontShare :: Integer -- ^ Paid at sale, in hundredths of a percent.
  , maxUnits :: Units
  , expiresAt :: Height
  }

data Goods = Goods
  { seller :: Person
  , listing :: Listing
  , sold :: Units
  , handedOver :: Units
  , refunded :: Units
  }

-- | Units presented at the counter, waiting for the seller.
data Order = Order
  { orderOf :: ListingId
  , holder :: Person
  , orderUnits :: Units
  , presentedAt :: Height
  }

data Action
  = Pay Person Amount
  | List Listing
  | Buy ListingId Units
  | Send ListingId Person Units
  | Present ListingId Units
  | HandOver OrderId
  | Cancel OrderId
  | Refund ListingId Units
  | Redeem ListingId Units Person -- ^ One scan at the counter. Names the seller.

-- | A 'Redeem' is an order its holder signed, whoever sends it. So 'from' is
-- the holder, 'counter' is a number the holder made up, and 'validUntil' is the
-- last block the order is good for.
data Tx = Tx
  { network :: ByteString
  , from :: Person
  , counter :: Integer
  , fee :: Amount
  , validUntil :: Height
  , action :: Action
  }

data Books = Books
  { height :: Height
  , coins :: Map Person Amount
  , counters :: Map Person Integer
  , rewards :: Map Height (Person, Amount) -- ^ By the block that frees them.
  , goods :: Map ListingId Goods
  , held :: Map (ListingId, Person) Units
  , orders :: Map OrderId Order
  , nextOrder :: OrderId
  , redeemed :: Set (Person, Integer, Height) -- ^ Used orders that could be sent again.
  }

-- | Before the first block nothing exists, not even one coin.
empty :: Books
empty = Books 0 Map.empty Map.empty Map.empty Map.empty Map.empty Map.empty 0 Set.empty

coinsOf :: Books -> Person -> Amount
coinsOf books who = Map.findWithDefault 0 who (coins books)

counterOf :: Books -> Person -> Integer
counterOf books who = Map.findWithDefault 0 who (counters books)

unitsOf :: Books -> ListingId -> Person -> Units
unitsOf books item who = Map.findWithDefault 0 (item, who) (held books)

-- Coin schedule --------------------------------------------------------------

-- | New IANI created by the block at this height.
subsidy :: Height -> Amount
subsidy h
  | h == 0 = 0
  | h <= 43200 = scheduled * h `div` 43200
  | otherwise = scheduled
  where
    scheduled = 250 * 100000000 `div` 2 ^ ((h - 1) `div` 2000000)

-- Listings -------------------------------------------------------------------

-- | The seller's share of one unit, paid at sale.
-- Unwritten: it is rounded down, for each unit rather than each purchase.
upfront :: Listing -> Amount
upfront l = price l * upfrontShare l `div` 10000

-- | The IANI locked behind one unit.
backing :: Listing -> Amount
backing l = price l - upfront l

outstanding :: Goods -> Units
outstanding g = sold g - handedOver g - refunded g

-- | Locked IANI always equals what the outstanding units are owed.
locked :: Goods -> Amount
locked g = outstanding g * backing (listing g)

proper :: Height -> Listing -> Bool
proper now l =
  and
    [ -- Unwritten: 1 to 12 characters, capital letters and digits only.
      B.length (symbol l) `elem` [1 .. 12]
    , B.all (`elem` ['A' .. 'Z'] ++ ['0' .. '9']) (symbol l)
    , symbol l /= B.pack "IANI"
    , -- Unwritten: "plain text" means any valid UTF-8, and cannot be empty.
      B.length (redeemsFor l) `elem` [1 .. 96]
    , Bytes.isValidUtf8 (redeemsFor l)
    , price l > 0
    , upfrontShare l <= 5000
    , maxUnits l > 0
    , expiresAt l > now
    , expiresAt l - now <= 525600
    ]

-- Fees -----------------------------------------------------------------------

-- | 100 atomic units for each byte of the encoded transaction.
minimumFee :: Tx -> Amount
minimumFee tx = 100 * (id32 + id32 + u64 + u128 + u64 + 1 + body (action tx))
  where
    body (Pay _ _) = id32 + u128
    body (List l) = text (symbol l) + text (redeemsFor l) + u128 + 2 + u64 + u64
    body (Buy _ _) = u64 + u64
    body (Send _ _ _) = u64 + id32 + u64
    body (Present _ _) = u64 + u64
    body (HandOver _) = u64
    body (Cancel _) = u64
    body (Refund _ _) = u64 + u64
    body (Redeem _ _ _) = u64 + u64 + id32
    -- Text carries its length in front, in one byte below 64 and two above.
    text s = toInteger (B.length s) + (if B.length s < 64 then 1 else 2)
    id32 = 32
    u128 = 16
    u64 = 8

-- What is refused ------------------------------------------------------------

data Refusal
  = WrongNetwork
  | WrongCounter
  | TxExpired
  | FeeTooLow
  | NotEnoughCoins
  | NotEnoughUnits
  | Zero
  | UnknownListing
  | UnknownOrder
  | TooBig -- ^ The total does not fit the 128 bits an amount has.
  | BadListing
  | SoldOut
  | ListingExpired
  | ListingNotExpired
  | NotYours
  | TooEarly
  | OrderOver
  | OrderTooLong
  | OrderUsed
  | FeeNotCovered -- ^ The locked IANI is less than the fee.
  deriving (Bounded, Enum, Eq, Ord, Read, Show)

-- | Every rule the transaction breaks. It is allowed when there are none.
refusals :: Network -> Books -> Tx -> [Refusal]
refusals net books tx =
  concat
    [ [WrongNetwork | network tx /= genesis net]
    , [FeeTooLow | fee tx < minimumFee tx]
    , terms
    , broken
    ]
  where
    -- An order costs its holder nothing and leaves their counter alone.
    terms = case action tx of
      Redeem _ _ _ ->
        [OrderOver | now > validUntil tx]
          ++ [OrderTooLong | validUntil tx - now > 10]
          ++ [OrderUsed | usedOrder tx `Set.member` redeemed books]
      _ ->
        [WrongCounter | counter tx /= counterOf books me]
          ++ [TxExpired | now > validUntil tx]
          ++ [NotEnoughCoins | cost + fee tx > coinsOf books me]
          ++ [TooBig | tooBig cost]
    tooBig amount = amount >= 2 ^ (128 :: Int)

    me = from tx
    now = height books

    cost = case action tx of
      Pay _ amount -> amount
      Buy item n -> maybe 0 ((* n) . price . listing) (Map.lookup item (goods books))
      _ -> 0

    broken = case action tx of
      Pay _ amount -> [Zero | amount == 0]
      List l -> [BadListing | not (proper now l)]
      Buy item n -> nonzero n ++ onListing item (\g ->
        -- Unwritten: the block a listing expires at is its last day of trade.
        [ListingExpired | now > expiresAt (listing g)]
          ++ [SoldOut | sold g + n > maxUnits (listing g)])
      -- A token can still be sent after its listing expires.
      Send item _ n -> nonzero n ++ mine item n
      Present item n -> nonzero n ++ mine item n ++ onListing item (\g ->
        [ListingExpired | now > expiresAt (listing g)])
      -- Unwritten: the seller can confirm at any time while the order is open,
      -- even after the listing expires or the holder could have withdrawn.
      HandOver order -> onOrder order (\_ g -> [NotYours | me /= seller g])
      Cancel order -> onOrder order (\o g ->
        [NotYours | me /= seller g, me /= holder o]
          ++ [TooEarly | me /= seller g, now < presentedAt o + patience net])
      Refund item n -> nonzero n ++ mine item n ++ onListing item (\g ->
        [ListingNotExpired | now <= expiresAt (listing g)])
      -- Presenting and handing over in one step, so the rules of both hold.
      Redeem item n to -> nonzero n ++ mine item n ++ onListing item (\g ->
        let owed = n * backing (listing g)
         in [ListingExpired | now > expiresAt (listing g)]
              ++ [NotYours | to /= seller g]
              ++ [FeeNotCovered | owed < fee tx]
              ++ [TooBig | tooBig owed])

    nonzero n = [Zero | n == 0]
    mine item n = [NotEnoughUnits | n > unitsOf books item me]
    onListing item check = maybe [UnknownListing] check (Map.lookup item (goods books))
    onOrder order check = case Map.lookup order (orders books) of
      Nothing -> [UnknownOrder]
      Just o -> check o (goods books Map.! orderOf o)

-- | What makes two orders the same order.
-- Unwritten: a number is only used up together with its holder and last block.
usedOrder :: Tx -> (Person, Integer, Height)
usedOrder tx = (from tx, counter tx, validUntil tx)

-- What is done ---------------------------------------------------------------

-- | Carries out a transaction that 'refusals' allows, and takes its fee.
perform :: Books -> Tx -> Books
perform books tx = case action tx of
  -- The seller is paid what was locked, less the fee.
  Redeem item n to ->
    let g = goods books Map.! item
     in move [(to, n * backing (listing g) - fee tx)]
          . count item g {handedOver = handedOver g + n}
          . hand item me (-n)
          $ books {redeemed = Set.insert (usedOrder tx) (redeemed books)}
  _ -> act books
    { coins = give me (negate (fee tx)) (coins books)
    , counters = Map.insertWith (+) me 1 (counters books)
    }
  where
    me = from tx
    act b = case action tx of
      Redeem _ _ _ -> b -- Done above.
      Pay to amount -> move [(me, -amount), (to, amount)] b
      List l -> b {goods = Map.insert (toInteger (Map.size (goods b))) (Goods me l 0 0 0) (goods b)}
      Buy item n ->
        let g = goods b Map.! item
            l = listing g
         in move [(me, -(n * price l)), (seller g, n * upfront l)]
              . count item g {sold = sold g + n}
              . hand item me n
              $ b
      Send item to n -> hand item to n (hand item me (-n) b)
      Present item n ->
        (hand item me (-n) b)
          { orders = Map.insert (nextOrder b) (Order item me n (height b)) (orders b)
          , nextOrder = nextOrder b + 1
          }
      HandOver order ->
        let o = orders b Map.! order
            g = goods b Map.! orderOf o
         in move [(me, orderUnits o * backing (listing g))]
              . count (orderOf o) g {handedOver = handedOver g + orderUnits o}
              . close order
              $ b
      Cancel order ->
        let o = orders b Map.! order
         in hand (orderOf o) (holder o) (orderUnits o) (close order b)
      Refund item n ->
        let g = goods b Map.! item
         in move [(me, n * backing (listing g))]
              . count item g {refunded = refunded g + n}
              . hand item me (-n)
              $ b

    move payments b = b {coins = foldr (uncurry give) (coins b) payments}
    hand item who n b = b {held = give (item, who) n (held b)}
    count item g b = b {goods = Map.insert item g (goods b)}
    close order b = b {orders = Map.delete order (orders b)}

-- | Adds to someone's total. Totals of zero are not kept.
give :: Ord k => k -> Integer -> Map k Integer -> Map k Integer
give who n = Map.alter (\old -> nonZero (maybe n (+ n) old)) who
  where
    nonZero 0 = Nothing
    nonZero total = Just total

-- Blocks ---------------------------------------------------------------------

-- | Starts the next block. A reward that matures now can be spent in it, and
-- used orders that have run out are forgotten.
open :: Books -> Books
open books = case Map.lookup now (rewards books) of
  Nothing -> next
  Just (who, amount) ->
    next {coins = give who amount (coins next), rewards = Map.delete now (rewards next)}
  where
    now = height books + 1
    next = books {height = now, redeemed = Set.filter (\(_, _, end) -> end >= now) (redeemed books)}

-- | Ends the block: the miner is owed the new coins and every fee.
seal :: Network -> Person -> Amount -> Books -> Books
seal net miner fees books =
  books {rewards = Map.insert (now + maturity net) (miner, subsidy now + fees) (rewards books)}
  where
    now = height books

-- | What must hold after every block. Names whatever does not.
unsound :: Books -> [String]
unsound b =
  concat
    [ ["IANI was created or lost outside block rewards" | total /= sum (map subsidy [1 .. height b])]
    , ["someone has less than nothing" | any (< 0) (coins b) || any (< 0) (held b)]
    , ["units of listing " ++ show item ++ " do not add up" | (item, g) <- Map.toList (goods b), unitsIn item /= outstanding g]
    , ["listing " ++ show item ++ " is oversold" | (item, g) <- Map.toList (goods b), sold g > maxUnits (listing g)]
    ]
  where
    total = sum (coins b) + sum (map snd (Map.elems (rewards b))) + sum (map locked (Map.elems (goods b)))
    unitsIn item = Map.findWithDefault 0 item existing
    existing =
      Map.fromListWith (+) $
        [(item, n) | ((item, _), n) <- Map.toList (held b)]
          ++ [(orderOf o, orderUnits o) | o <- Map.elems (orders b)]
