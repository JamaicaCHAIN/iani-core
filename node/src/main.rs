//! The JamaicaCHAIN node. Every node checks every rule; `--mine` also makes
//! it look for blocks.

mod cli;
mod miner;
mod pow;
mod rpc;
mod service;

fn main() -> sc_cli::Result<()> {
    cli::run()
}
