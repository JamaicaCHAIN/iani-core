# The rules in Haskell

A second version of IANI's rules for balances, fees, block rewards and goods tokens. It checks the Rust and is never part of a node.

| File | Contents |
|---|---|
| `Rules.hs` | The rules, written to be read |
| `Main.hs` | Replays a trace and compares |
| `check.sh` | Builds both sides and runs them |
| `../crates/rules/examples/random_trace.rs` | Makes the random transactions and records what the Rust did |

You need [GHC](https://www.haskell.org/ghcup/) 9.4 or newer, and nothing else from Haskell. On Ubuntu 24.04, `sudo apt install ghc` is enough.

```sh
model/check.sh            # seeds 1 to 100, about 75,000 transactions
model/check.sh 5000 1000  # 1,000 other seeds, starting at 5000
```

The Rust runs random blocks and writes down each transaction, whether it was accepted, and all the books after each block. The Haskell works out the same from the transactions alone. The check fails if

- one accepts a transaction the other refuses,
- the Rust refuses for a reason the Haskell does not find,
- any balance, reward, unit, order or locked amount differs after a block,
- the Haskell's own books stop adding up, or
- any action, or any reason to refuse, came up fewer than 20 times.

A failure prints its seed. `model/check.sh <seed> 1` repeats it, with a "Barely tested" complaint at the end if that one run agrees.

## When they disagree

One of them has a bug, or the written rule is unclear. Decide from the written rule which is wrong. Never copy one into the other to make the check pass: two copies of one mistake agree perfectly.

## What it does not cover

- Private payments. It models the public balances that today's test networks use. Decision 23 replaces those, and this has to change with them.
- Signatures, proof of work, difficulty, choosing between chains and networking.
- The networked node directly. The node uses the same Rust rules crate, and `runtime/tests/matches_lab.rs` compares its books with the lab ledger's. The node also handles failed transactions and execution fees differently.
- Rules marked "Unwritten" in `Rules.hs`. The design does not spell them out, so they were taken from the Rust. Agreement there shows only that both say the same thing.
