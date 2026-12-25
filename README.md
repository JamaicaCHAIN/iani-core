IANI Core
=========

What is IANI?
-------------

IANI, said "I an' I", is a proof-of-work blockchain that ordinary computers can mine. Every IANI comes from mining, with no premine, founder share or presale. Sellers can issue goods tokens, which are claims on everyday things such as a plate of jerk chicken, with IANI locked behind each one.

IANI Core is the software that runs the network. For more, read the [whitepaper](WHITEPAPER.md).

Setup
-----

Install [Rust](https://rustup.rs), CMake and a C++ compiler, then:

```sh
git clone https://github.com/JamaicaCHAIN/jamaicachain-core
cd jamaicachain-core
cargo run --release --locked -p iani-lab -- demo
```

This mines IANI on your computer and buys, redeems and refunds goods tokens. To go further:

- [Build guide](docs/build.md) for Windows, macOS and Linux
- [Run a node](docs/running-a-node.md) and mine with other computers ([Windows desktop guide](docs/running-a-node-windows.md))
- [LIGNUM](docs/jamwallet.md), the wallet

License
-------

IANI Core is released under the terms of the MIT license. See [LICENSE](LICENSE) for more information.

Contributing
------------

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to propose and test a change, and [SECURITY.md](SECURITY.md) for how to report a security problem.
