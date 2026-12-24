//! IANI consensus rules as plain functions over plain data.
//!
//! Nothing here does I/O, reads a clock, uses floating point or checks a
//! signature. The lab chain runs these rules today; the networked node is
//! tested against them, so the two implementations check each other.

#![cfg_attr(not(feature = "std"), no_std)]
#![forbid(unsafe_code)]

extern crate alloc;

pub mod asert;
pub mod emission;
pub mod goods;
pub mod ledger;

/// Ticker of the native coin. No goods token may use it.
pub const SYMBOL: &str = "IANI";

/// Atomic units in one IANI.
pub const COIN: u128 = 100_000_000;

/// Raw ed25519 public key.
pub type AccountId = [u8; 32];
