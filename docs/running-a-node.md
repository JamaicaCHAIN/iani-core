# Run a node

The node joins several computers into one chain. It is new and for test networks only: keys, rules and history can all be thrown away.

You need Rust with `rustup target add wasm32v1-none` and `rustup component add rust-src`, a C++ compiler, CMake and [protoc](https://github.com/protocolbuffers/protobuf/releases). The first build takes 10 to 20 minutes and about 6 GB of disk.

```sh
cargo build --release -p jamaica-node
./target/release/jamaica-node key generate                      # keep the secret phrase, copy the SS58 address
./target/release/jamaica-node --mine YOUR_ADDRESS --allow-private-ip --no-telemetry
```

It prints its identity (`12D3Koo...`) as it starts. On a second computer, add the first one's address:

```sh
./target/release/jamaica-node --allow-private-ip --no-telemetry \
  --bootnodes /ip4/FIRST_COMPUTER_IP/tcp/30333/ws/p2p/FIRST_COMPUTER_IDENTITY
```

Leave out `--mine` for a node that only checks blocks. Each mining thread uses about 256 MB of memory.
