# Build guide

You need:

- [Rust](https://rustup.rs) 1.85 or newer
- CMake
- A C++ compiler, because RandomX is written in C++
- Python 3, only for `tools/reference.py`

| System | Compiler and CMake |
|---|---|
| Ubuntu, Debian | `sudo apt install build-essential cmake` |
| macOS | `xcode-select --install`, then `brew install cmake` |
| Windows | [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/) with "Desktop development with C++", which includes CMake |

Then, from the repository folder:

```sh
cargo build --release --locked
```

## Commands

```sh
cargo run --release --locked -p jamaica-lab -- demo      # the jerk chicken story, start to finish
cargo run --release --locked -p jamaica-lab -- supply    # how many JMC exist over time
cargo run --release --locked -p jamaica-lab -- bench     # RandomX speed of this computer, one thread
```

Use `--release`. RandomX is much slower without it.

## Checks

These are the checks that run on every pull request:

```sh
python3 tools/reference.py --check
cargo fmt --all --check
cargo clippy --workspace --all-targets --locked -- -D warnings
cargo test --workspace --locked
cargo build -p jamaica-rules --no-default-features --locked
cargo run --release --locked -p jamaica-lab -- demo
```
