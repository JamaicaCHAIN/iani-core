//! A complete JamaicaCHAIN on one machine: wallets, blocks, CPU mining, fork
//! choice. It has no networking. Its job is to be small enough to read in one
//! sitting, so the networked node can be checked against it.

pub mod block;
pub mod chain;
pub mod pow;
pub mod wallet;

/// BLAKE2b with a 32-byte output.
pub fn blake2_256(data: &[u8]) -> [u8; 32] {
    use blake2::{digest::consts::U32, Blake2b, Digest};
    Blake2b::<U32>::digest(data).into()
}
