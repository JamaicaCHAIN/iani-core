# JamaicaCHAIN

A proof-of-work Layer 1 that ordinary computers can mine, and tokens you can eat.

- **JMC** is the native coin. Every JMC comes from mining. There is no premine, no founder share and no presale. Its price floats.
- **Goods tokens** are claims on real everyday things: a plate of jerk chicken, a bag of apples. They trade like a memecoin, but each one has JMC locked behind it and is burned when the goods are handed over.

Status: early development. Coins on any network built from this repository are worth nothing.

## Try it

Needs [Rust](https://rustup.rs), CMake and a C++ compiler.

```sh
cargo run --release -p jamaica-lab -- demo
```

It mines about 75 blocks with RandomX on your CPU, sells jerk chicken and apples, redeems one, refunds another, then has a second node check every block. It takes well under a minute on a desktop.

## How a goods token works

1. A seller lists something: what one unit redeems for, its price in JMC, how many exist, and when the listing expires.
2. A buyer pays. The seller may take up to half at sale to cover ingredients. The rest is locked in the token.
3. The token can be sent to anyone.
4. The holder presents it at the counter. The seller hands over the food and confirms. The token is burned and the locked JMC is released.
5. If the listing expires first, whoever holds the token returns it for the locked JMC.

The chain cannot see whether food changed hands. It limits what a dishonest seller can take, and records what each seller did.

## What is here

| Path | What it is |
|---|---|
| `crates/rules` | The consensus rules as pure functions: coin schedule, difficulty, ledger, goods tokens |
| `crates/lab` | A one-machine reference chain using those rules: RandomX mining, signatures, fork choice |
| `tools/reference.py` | A second implementation of the coin schedule and difficulty; generates `vectors/` |
| [`docs/roadmap.md`](docs/roadmap.md) | What gets built next, in order |
| [`docs/decisions.md`](docs/decisions.md) | Choices made so far, and the ones still open |

## Background documents

- [Whitepaper draft v2.3](JamaicaChain_v2.3_Whitepaper_Draft.md): the design this code follows.
- [Initial development spec, Dec 24](JamaicaChain_Sovereignty_Initial_Development_Spec_and_Roadmap.md): the engineering detail still applies. Its order of work is replaced by the roadmap above.
- Kept for history, not being built: [Dec 5 Sovereignty concept](docs/sovereignty/Sovereignty_Concept_and_Build_Plan.md), [Nov 25 technical specification](docs/specification/JAMAICACHAIN_Technical_Specification.md), [2024 manifesto](docs/original-manifesto/genesis-block.md).
