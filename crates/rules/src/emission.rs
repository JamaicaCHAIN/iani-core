//! How new IANI is created. A block reward is the only source.

use crate::COIN;

pub const FULL_SUBSIDY: u128 = 250 * COIN;
pub const HALVING_INTERVAL: u64 = 2_000_000;
/// Rewards climb linearly over these first blocks, so being early by an hour
/// is not worth a fortune.
pub const SLOW_START: u64 = 43_200;
/// Hard ceiling. The schedule ends below it and nobody can mint the gap.
pub const MAX_SUPPLY: u128 = 1_000_000_000 * COIN;

/// New IANI, in atomic units, that the block at `height` may create.
pub fn subsidy(height: u64) -> u128 {
    if height == 0 {
        return 0;
    }
    let epoch = (height - 1) / HALVING_INTERVAL;
    let scheduled = u32::try_from(epoch)
        .ok()
        .and_then(|e| FULL_SUBSIDY.checked_shr(e))
        .unwrap_or(0);
    if height <= SLOW_START {
        scheduled * u128::from(height) / u128::from(SLOW_START)
    } else {
        scheduled
    }
}

/// Everything created from genesis through `height`, inclusive.
pub fn issued_through(height: u64) -> u128 {
    let ramp: u128 = (1..=height.min(SLOW_START)).map(subsidy).sum();
    let mut total = ramp;
    let mut from = SLOW_START + 1;
    while from <= height {
        let reward = subsidy(from);
        if reward == 0 {
            break;
        }
        let epoch_end = ((from - 1) / HALVING_INTERVAL + 1) * HALVING_INTERVAL;
        let to = epoch_end.min(height);
        total += reward * u128::from(to - from + 1);
        from = to + 1;
    }
    total
}
