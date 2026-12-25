//! The IANI node. Every node checks every rule; `--mine` also makes
//! it look for blocks.

// The SDK's own error types are this large, and these paths run once.
#![allow(clippy::result_large_err, clippy::type_complexity)]

mod cli;
mod miner;
mod peers;
mod pow;
mod rpc;
mod service;
mod wallet;

fn main() -> sc_cli::Result<()> {
    cli::run()
}
