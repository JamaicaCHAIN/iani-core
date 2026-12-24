//! Goods tokens: a tradable token that is a claim on something real, such as
//! one plate of jerk chicken or one bag of apples.
//!
//! What separates one from a memecoin is that every unit has JMC locked behind
//! it. Buying a unit locks its price; the seller is paid when the goods are
//! handed over and the unit is burned; if the listing expires first, whoever
//! holds the unit gets the locked JMC back.

use alloc::vec::Vec;
use codec::{Decode, Encode};

use crate::AccountId;

pub type GoodsId = u64;
pub type RedemptionId = u64;

pub const MAX_SYMBOL: usize = 12;
pub const MAX_TEXT: usize = 96;
/// Sellers may take at most this share at sale, to buy ingredients. The rest
/// waits in escrow until the goods are handed over.
pub const MAX_UPFRONT_BPS: u16 = 5_000;
/// About two years of blocks. Stops a listing locking buyers' JMC forever.
pub const MAX_LIFETIME: u64 = 525_600;

/// What a seller publishes. Fixed for the life of the token: a new price or a
/// new recipe is a new listing, so every unit of one token is worth the same.
#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub struct Listing {
    /// Ticker, `A-Z0-9`. Not unique: the id and the issuer identify a token.
    pub symbol: Vec<u8>,
    /// What one unit redeems for, in words a buyer can hold the seller to.
    pub redeems_for: Vec<u8>,
    /// Atomic JMC per unit.
    pub price: u128,
    /// Share of the price paid to the seller at sale, in hundredths of a percent.
    pub upfront_bps: u16,
    pub max_units: u64,
    /// Last block height at which a unit can be bought or presented.
    pub expires_at: u64,
}

impl Listing {
    pub fn upfront_per_unit(&self) -> u128 {
        // Split first so a huge price cannot overflow.
        let bps = u128::from(self.upfront_bps);
        self.price / 10_000 * bps + self.price % 10_000 * bps / 10_000
    }

    pub fn escrow_per_unit(&self) -> u128 {
        self.price - self.upfront_per_unit()
    }

    pub fn is_valid(&self, height: u64) -> bool {
        let symbol_ok = !self.symbol.is_empty()
            && self.symbol.len() <= MAX_SYMBOL
            && self
                .symbol
                .iter()
                .all(|c| c.is_ascii_uppercase() || c.is_ascii_digit())
            && self.symbol != b"JMC";
        let text_ok = !self.redeems_for.is_empty()
            && self.redeems_for.len() <= MAX_TEXT
            && core::str::from_utf8(&self.redeems_for).is_ok();
        symbol_ok
            && text_ok
            && self.price > 0
            && self.upfront_bps <= MAX_UPFRONT_BPS
            && self.max_units > 0
            && self.expires_at > height
            && self.expires_at - height <= MAX_LIFETIME
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub struct Goods {
    pub issuer: AccountId,
    pub listing: Listing,
    pub sold: u64,
    /// Units burned because the goods were handed over.
    pub redeemed: u64,
    /// Units burned because the listing expired and the holder was repaid.
    pub refunded: u64,
    /// JMC locked behind every unit still in existence.
    pub escrow: u128,
}

impl Goods {
    pub fn outstanding(&self) -> u64 {
        self.sold - self.redeemed - self.refunded
    }
}

/// Units a holder has presented and the seller has not yet answered.
#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub struct Redemption {
    pub goods: GoodsId,
    pub holder: AccountId,
    pub units: u64,
    pub opened_at: u64,
}
