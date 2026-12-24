//! Difficulty. ASERT (the aserti3-2d polynomial used by Bitcoin Cash) with
//! genesis as the anchor: the target depends only on how far the chain is
//! ahead of or behind schedule, so there is no window of blocks to game.

use primitive_types::{U256, U512};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Params {
    /// Seconds between blocks when the chain is on schedule.
    pub spacing: u64,
    /// Being this many seconds behind schedule doubles the target.
    pub half_life: u64,
    /// Easiest target allowed.
    pub max_target: U256,
}

/// Target for the block after `parent_height`.
pub fn next_target(
    p: &Params,
    anchor_target: U256,
    anchor_time: u64,
    parent_time: u64,
    parent_height: u64,
) -> U256 {
    let elapsed = i128::from(parent_time) - i128::from(anchor_time);
    let ideal = i128::from(p.spacing) * i128::from(parent_height);
    let exponent = (elapsed - ideal) * 65_536 / i128::from(p.half_life);

    let shifts = exponent >> 16;
    let frac = (exponent & 0xffff) as u128;
    // 2^(frac/65536) scaled by 65536, accurate to about 0.013%.
    let factor = 65_536
        + ((195_766_423_245_049 * frac
            + 971_821_376 * frac * frac
            + 5_127 * frac * frac * frac
            + (1 << 47))
            >> 48);

    // The product is under 2^273, so a left shift below 239 fits in 512 bits.
    let product = U512::from(anchor_target) * U512::from(factor);
    let wide = if shifts >= 239 {
        U512::MAX
    } else if shifts >= 0 {
        product << shifts as usize
    } else if shifts > -512 {
        product >> (-shifts) as usize
    } else {
        U512::zero()
    } >> 16;

    if wide.is_zero() {
        U256::one()
    } else if wide > U512::from(p.max_target) {
        p.max_target
    } else {
        U256::try_from(wide).expect("at most max_target")
    }
}

/// Expected hashes to meet `target`. Fork choice sums this, never block count.
pub fn work(target: U256) -> U256 {
    if target == U256::MAX {
        return U256::one();
    }
    // Only an impossible target of zero saturates.
    ((!target) / (target + 1)).saturating_add(U256::one())
}
