# Run a node

The node joins several computers into one chain. It is new and for test networks only: keys, rules and history can all be thrown away.

You need [Rust](https://rustup.rs), which fetches the right version by itself, plus a C++ compiler, CMake and [protoc](https://github.com/protocolbuffers/protobuf/releases). On Windows you also need [Strawberry Perl](https://strawberryperl.com), which OpenSSL uses to build. The first build takes 10 to 20 minutes and about 6 GB of disk.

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

## Which network you join

Everyone starts from the same first block, stored in `node/chains/lab.json`. The first time a node starts it logs `Initializing Genesis block` with `header-hash: 0xa02d…0f07`. Any other hash is a different network.

After changing `runtime/` or `pallets/`, run with `--chain lab-from-source` to try your version on a network of its own. To replace the shared lab network, export that chain with `export-chain-spec --raw`, give it a new `id` and `protocolId`, and commit it as `lab.json`.
