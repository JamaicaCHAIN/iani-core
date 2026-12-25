# Run a node

The node joins several computers into one chain. It is new and for test networks only: keys, rules and history can all be thrown away. Its coins are worth nothing, and every account and payment on it is public.

On a Windows 10 or 11 desktop, start with [Run a node on Windows](running-a-node-windows.md) for the prebuilt download, firewall prompts, thread settings and Windows paths.

You need [Rust](https://rustup.rs), which fetches the right version by itself, plus a C++ compiler, CMake and [protoc](https://github.com/protocolbuffers/protobuf/releases). On Windows you also need [Strawberry Perl](https://strawberryperl.com), which OpenSSL uses to build. The first build takes 10 to 20 minutes and about 6 GB of disk.

```sh
cargo build --release -p iani-node
./target/release/iani-node key generate                      # keep the secret phrase, copy the SS58 address
./target/release/iani-node --mine YOUR_ADDRESS --allow-private-ip --no-telemetry
```

It prints its identity (`12D3Koo...`) as it starts. On a second computer, add the first one's address:

```sh
./target/release/iani-node --allow-private-ip --no-telemetry \
  --bootnodes /ip4/FIRST_COMPUTER_IP/tcp/30333/ws/p2p/FIRST_COMPUTER_IDENTITY
```

Leave out `--mine` for a node that only checks blocks. Each mining thread uses about 256 MB of memory.

## Finding other nodes

A node only has to be told about another one once. It asks that node for more, saves the ones it connects to in `peers.txt`, and tries them the next time it starts. Nodes on the same home network find each other without being told.

- `--dns-seed NAME` asks a domain name for nodes when the node has fewer than two. The name needs a text record at `_dnsaddr.NAME` for each node, such as `dnsaddr=/ip4/ADDRESS/tcp/30333/ws/p2p/IDENTITY`.
- `--open-port` asks your router to let other nodes connect to yours from the internet. It is off unless you ask, because this software is new and has had no security review. It opens only the node's own port, 30333.

At least one node has to be reachable from the internet for strangers to join. Until the test network has one, use an address from someone you know.

## Sell and redeem something

For a phone, use [LIGNUM](jamwallet.md). From a terminal, these commands sign on your computer and talk to your own node. Save the output of `key generate` to a file and pass it with `--key-file`.

```sh
# Seller: 10 units at 0.02 IANI, a quarter paid at sale, the rest locked until handover
iani-node wallet --key-file seller.key list JERK "One quarter jerk chicken" 0.02 --units 10 --upfront 25
# Buyer: buy 2 units of goods 0, then present one at the counter
iani-node wallet --key-file buyer.key buy 0 2
iani-node wallet --key-file buyer.key present 0 1
# Seller: food handed over, so burn the unit and collect the locked IANI
iani-node wallet --key-file seller.key fulfil 0
# Anyone: balance and goods
iani-node wallet --key-file buyer.key show
```

`wallet --help` lists the rest. Every transaction expires after 64 blocks if no miner includes it.

## Which network you join

Everyone starts from the same first block, stored in `node/chains/lab.json`. The first time a node starts it logs `Initializing Genesis block` with `header-hash: 0xa02d…0f07`. Any other hash is a different network. This network started before the rename, so its files still say `jamaica_lab_1` and its runtime `jamaicachain`.

A node built before the rename kept its data in a folder named after the old program, `jamaica-node`. To keep that data, pass the old folder with `--base-path`, or let the new program download the chain again.

After changing `runtime/` or `pallets/`, run with `--chain lab-from-source` to try your version on a network of its own. To replace the shared lab network, export that chain with `export-chain-spec --raw`, give it a new `id` and `protocolId`, and commit it as `lab.json`.
