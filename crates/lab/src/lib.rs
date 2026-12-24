//! A complete JamaicaCHAIN on one machine: wallets, blocks, CPU mining, fork
//! choice. It has no networking. Its job is to be small enough to read in one
//! sitting, so the networked node can be checked against it.

pub mod block;
pub mod chain;
pub mod wallet;

pub use jamaica_pow::{self as pow, blake2_256};
