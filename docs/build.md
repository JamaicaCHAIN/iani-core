# Build guide

This covers the consensus rules and the lab chain. For the networked node, see [Run a node](running-a-node.md).

You need:

- [Rust](https://rustup.rs) through rustup, which installs the version pinned in `rust-toolchain.toml` by itself
- CMake
- A C++ compiler, because RandomX is written in C++
- Python 3, only for `tools/reference.py`
- [GHC](https://www.haskell.org/ghcup/), the Haskell compiler, only for `model/check.sh`

| System | Compiler and CMake |
|---|---|
| Ubuntu, Debian | `sudo apt install build-essential cmake` |
| macOS | `xcode-select --install`, then `brew install cmake` |
| Windows | [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/) with "Desktop development with C++", which includes CMake |

Then, from the repository folder:

```sh
cargo build --release --locked
```

This skips the node, which pulls in the whole Polkadot SDK.

## Commands

```sh
cargo run --release --locked -p iani-lab -- demo      # the jerk chicken story, start to finish
cargo run --release --locked -p iani-lab -- supply    # how many IANI exist over time
cargo run --release --locked -p iani-lab -- bench     # RandomX speed of this computer, one thread
```

Use `--release`. RandomX is much slower without it.

## Checks

These are the checks that run on every pull request:

```sh
python3 tools/reference.py --check
cargo fmt --all --check
cargo clippy --all-targets --locked -- -D warnings
cargo test --locked
cargo build -p iani-rules --no-default-features --locked
cargo run --release --locked -p iani-lab -- demo
model/check.sh
```

If you changed `node/`, `runtime/` or `pallets/`, also run these. They need the extra tools in [Run a node](running-a-node.md), and the first build takes 10 to 20 minutes:

```sh
SKIP_WASM_BUILD=1 cargo clippy --workspace --all-targets --locked -- -D warnings
cargo build --release --locked -p iani-node
cargo test --release --locked -p iani-runtime -p iani-node
```

The wallet's checks are in [LIGNUM](jamwallet.md#checks).
