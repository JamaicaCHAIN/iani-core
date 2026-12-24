//! Proof of work. RandomX is built around what ordinary CPUs are good at, so a
//! household desktop is not shut out by specialised mining hardware.

use randomx_rs::{RandomXCache, RandomXError, RandomXFlag, RandomXVM};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Algorithm {
    RandomX,
    /// One BLAKE2b. Offers no protection at all; exists so tests of everything
    /// except the hash finish quickly.
    InsecureFast,
}

/// Blocks each RandomX key lasts.
pub const KEY_PERIOD: u64 = 2_048;
/// Blocks between the key block and the first block that uses it, so nodes
/// can prepare the next key in time.
pub const KEY_DELAY: u64 = 64;

/// Height of the block whose id is the RandomX key at `height`.
pub fn key_height(height: u64) -> u64 {
    if height <= KEY_PERIOD + KEY_DELAY {
        0
    } else {
        (height - KEY_DELAY - 1) / KEY_PERIOD * KEY_PERIOD
    }
}

/// Hashes with one key loaded, reloading when asked for another.
pub struct Hasher {
    algorithm: Algorithm,
    vm: Option<([u8; 32], RandomXVM)>,
}

impl Hasher {
    pub fn new(algorithm: Algorithm) -> Self {
        Self {
            algorithm,
            vm: None,
        }
    }

    pub fn hash(&mut self, key: &[u8; 32], input: &[u8]) -> Result<[u8; 32], RandomXError> {
        if self.algorithm == Algorithm::InsecureFast {
            return Ok(blake2_256(&[key, input].concat()));
        }
        if self.vm.as_ref().is_none_or(|(loaded, _)| loaded != key) {
            // Light mode: 256 MiB instead of 2 GiB, same result, slower.
            let flags = RandomXFlag::get_recommended_flags();
            let cache = RandomXCache::new(flags, key)?;
            self.vm = Some((*key, RandomXVM::new(flags, Some(cache), None)?));
        }
        let (_, vm) = self.vm.as_ref().expect("loaded above");
        let out = vm.calculate_hash(input)?;
        Ok(out.try_into().expect("RandomX returns 32 bytes"))
    }
}

/// BLAKE2b with a 32-byte output.
pub fn blake2_256(data: &[u8]) -> [u8; 32] {
    use blake2::{digest::consts::U32, Blake2b, Digest};
    Blake2b::<U32>::digest(data).into()
}
