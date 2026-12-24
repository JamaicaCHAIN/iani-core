IANI Core
=========

A proof-of-work Layer 1 that ordinary computers can mine, and tokens for real everyday goods.

**Read the [whitepaper](WHITEPAPER.md).** The technical detail is in the [design](docs/design.md).

What is IANI?
-------------

IANI is said "I an' I". It comes from the Rastafari "I and I": you and me, as one. It is the name of an independent blockchain and of the coin it runs on. Every IANI comes from mining. There is no premine, founder share or presale, and the price floats.

Sellers can issue goods tokens: claims on real things such as a plate of jerk chicken or a bag of apples. They trade like a memecoin, but each one has IANI locked behind it and is burned when the goods are handed over.

Status: early development. No public network exists, and coins on any network built from this repository are worth nothing. The whitepaper describes the finished design. Some of it, including private payments, is not built yet, and test networks show every account and payment publicly.

This repository holds the whitepaper, the consensus rules, a reference chain that runs on one computer, and an early node that joins several computers into one test network:

| Path | What it is |
|---|---|
| [`WHITEPAPER.md`](WHITEPAPER.md) | What IANI is |
| [`docs/design.md`](docs/design.md) | How it works, in detail |
| [`crates/rules`](crates/rules) | Consensus rules: coin schedule, difficulty, ledger, goods tokens |
| [`crates/lab`](crates/lab) | One-machine reference chain: RandomX mining, signatures, fork choice |
| [`crates/pow`](crates/pow) | RandomX hashing, shared by the lab chain and the node |
| [`node`](node), [`runtime`](runtime), [`pallets`](pallets) | The networked node, built on the Polkadot SDK |
| [`wallet`](wallet) | LIGNUM and the seller's counter, for a phone browser |
| [`tools/reference.py`](tools/reference.py) | Second implementation of the coin schedule and difficulty, used to check the first |
| [`vectors`](vectors) | Test vectors both implementations must match |
| [`mobile`](mobile) | [LIGNUM as an Android app](docs/jamwallet-app.md) |
| [`docs`](docs) | [Build guide](docs/build.md), [running a node](docs/running-a-node.md), [using LIGNUM](docs/jamwallet.md), [roadmap](docs/roadmap.md), [decisions](docs/decisions.md) and [history](docs/history) |

Getting started
---------------

With [Rust](https://rustup.rs), CMake and a C++ compiler installed:

```sh
cargo run --release --locked -p iani-lab -- demo
```

The demo mines IANI on your CPU, sells jerk chicken and apples, redeems one, refunds another, then has a second node check every block. See the [build guide](docs/build.md) for each operating system and the other commands, or [run a node](docs/running-a-node.md) to mine with other computers. With a node running, [LIGNUM](docs/jamwallet.md) sells and redeems from a phone.

License
-------

IANI Core is released under the terms of the MIT license. See [LICENSE](LICENSE) for more information.

Development process
-------------------

The `main` branch is tested on every change but is not guaranteed to be stable. There are no releases yet.

[CONTRIBUTING.md](CONTRIBUTING.md) describes how to propose a change. A change to how the network works starts in the design document. AI coding agents should read [AGENTS.md](AGENTS.md) first.

Report security problems as described in [SECURITY.md](SECURITY.md), not in a public issue.

Testing
-------

This is meant to become software that people trust with money, so testing and review matter more than speed. Reviewing and testing other people's pull requests is as useful as opening new ones.

### Automated testing

```sh
python3 tools/reference.py --check
cargo test --locked
```

New rules need tests, and bug fixes need a test that fails without the fix. Continuous integration runs these, the formatter, the linter and the demo on every pull request.

### Manual testing

Someone other than the author should test a change, especially one that touches consensus, money or keys. Put a test plan in the pull request when the steps are not obvious.
