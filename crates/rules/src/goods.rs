//! Goods tokens: a tradable token that is a claim on something real, such as
//! one plate of jerk chicken or one bag of apples.
//!
//! What separates one from a memecoin is that every unit has IANI locked behind
//! it. Buying a unit locks its price; the seller is paid when the goods are
//! handed over and the unit is burned; if the listing expires first, whoever
//! holds the unit gets the locked IANI back.

use alloc::vec::Vec;
use codec::{Decode, DecodeWithMemTracking, Encode};

use crate::AccountId;

pub type GoodsId = u64;
pub type RedemptionId = u64;

/// Why a goods token operation is refused.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Refused {
    BadListing,
    NoUnits,
    SoldOut,
    Expired,
    NotExpired,
    NotYours,
    TooEarly,
    Overflow,
    OrderOver,
    OrderTooLong,
    BelowFee,
}

pub const MAX_SYMBOL: usize = 12;
pub const MAX_TEXT: usize = 96;
/// Sellers may take at most this share at sale, to buy ingredients. The rest
/// waits in escrow until the goods are handed over.
pub const MAX_UPFRONT_BPS: u16 = 5_000;
/// About two years of blocks. Stops a listing locking buyers' IANI forever.
pub const MAX_LIFETIME: u64 = 525_600;

/// Blocks a signed order can last, so the chain only has to remember used ones
/// for that long.
pub const MAX_ORDER_LIFE: u64 = 10;

/// What a seller publishes. Fixed for the life of the token: a new price or a
/// new recipe is a new listing, so every unit of one token is worth the same.
#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode, DecodeWithMemTracking)]
#[cfg_attr(feature = "scale-info", derive(scale_info::TypeInfo))]
pub struct Listing {
    /// Ticker, `A-Z0-9`. Not unique: the id and the issuer identify a token.
    pub symbol: Vec<u8>,
    /// What one unit redeems for, in words a buyer can hold the seller to.
    pub redeems_for: Vec<u8>,
    /// Atomic IANI per unit.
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
            && self.symbol != crate::SYMBOL.as_bytes();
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

#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode, DecodeWithMemTracking)]
#[cfg_attr(feature = "scale-info", derive(scale_info::TypeInfo))]
pub struct Goods<Id = AccountId> {
    pub issuer: Id,
    pub listing: Listing,
    pub sold: u64,
    /// Units burned because the goods were handed over.
    pub redeemed: u64,
    /// Units burned because the listing expired and the holder was repaid.
    pub refunded: u64,
    /// IANI locked behind every unit still in existence.
    pub escrow: u128,
}

/// What a purchase moves, in atomic IANI.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Sale {
    /// Paid by the buyer.
    pub cost: u128,
    /// The part of `cost` that goes straight to the seller. The rest is locked.
    pub upfront: u128,
}

/// Each method checks first and changes nothing when it refuses. Moving IANI
/// and units between people is the caller's half of the job.
impl<Id: PartialEq> Goods<Id> {
    pub fn list(issuer: Id, listing: Listing, height: u64) -> Result<Self, Refused> {
        if !listing.is_valid(height) {
            return Err(Refused::BadListing);
        }
        Ok(Self {
            issuer,
            listing,
            sold: 0,
            redeemed: 0,
            refunded: 0,
            escrow: 0,
        })
    }

    pub fn outstanding(&self) -> u64 {
        self.sold - self.redeemed - self.refunded
    }

    pub fn sell(&mut self, height: u64, units: u64) -> Result<Sale, Refused> {
        self.check_present(height, units)?;
        if units > self.listing.max_units - self.sold {
            return Err(Refused::SoldOut);
        }
        let n = u128::from(units);
        let cost = self.listing.price.checked_mul(n).ok_or(Refused::Overflow)?;
        let upfront = self.listing.upfront_per_unit() * n;
        self.escrow = self
            .escrow
            .checked_add(cost - upfront)
            .ok_or(Refused::Overflow)?;
        self.sold += units;
        Ok(Sale { cost, upfront })
    }

    /// Whether units can be presented to the seller now.
    pub fn check_present(&self, height: u64, units: u64) -> Result<(), Refused> {
        if units == 0 {
            return Err(Refused::NoUnits);
        }
        if height > self.listing.expires_at {
            return Err(Refused::Expired);
        }
        Ok(())
    }

    /// Burns units the seller has honoured. Returns the IANI the seller is owed.
    pub fn fulfil(&mut self, by: &Id, units: u64) -> Result<u128, Refused> {
        if *by != self.issuer {
            return Err(Refused::NotYours);
        }
        self.redeemed += units;
        Ok(self.unlock(units))
    }

    /// Burns units on a signed order, in one step. `fee` comes out of the IANI
    /// locked behind them. Returns what is left for the seller.
    pub fn redeem(&mut self, height: u64, order: &Order<Id>, fee: u128) -> Result<u128, Refused> {
        if order.seller != self.issuer {
            return Err(Refused::NotYours);
        }
        if height > order.last_block {
            return Err(Refused::OrderOver);
        }
        if order.last_block - height > MAX_ORDER_LIFE {
            return Err(Refused::OrderTooLong);
        }
        self.check_present(height, order.units)?;
        let paid = self
            .listing
            .escrow_per_unit()
            .checked_mul(u128::from(order.units))
            .ok_or(Refused::Overflow)?
            .checked_sub(fee)
            .ok_or(Refused::BelowFee)?;
        if order.units > self.outstanding() {
            return Err(Refused::NoUnits);
        }
        self.redeemed += order.units;
        self.unlock(order.units);
        Ok(paid)
    }

    /// Burns expired units. Returns the IANI their holder is owed.
    pub fn refund(&mut self, height: u64, units: u64) -> Result<u128, Refused> {
        if units == 0 {
            return Err(Refused::NoUnits);
        }
        if height <= self.listing.expires_at {
            return Err(Refused::NotExpired);
        }
        self.refunded += units;
        Ok(self.unlock(units))
    }

    fn unlock(&mut self, units: u64) -> u128 {
        let amount = self.listing.escrow_per_unit() * u128::from(units);
        self.escrow -= amount;
        amount
    }
}

/// What a holder signs at the counter so the seller can redeem in one step.
#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode, DecodeWithMemTracking)]
#[cfg_attr(feature = "scale-info", derive(scale_info::TypeInfo))]
pub struct Order<Id = AccountId> {
    pub goods: GoodsId,
    pub units: u64,
    pub holder: Id,
    pub seller: Id,
    /// Chosen by the holder. An order with the same number and last block works
    /// only once.
    pub number: u64,
    /// Last block height at which the order is good.
    pub last_block: u64,
}

impl<Id: Encode> Order<Id> {
    /// The bytes the holder signs. They name the network, and no transaction
    /// starts this way, so the signature is good for nothing else.
    pub fn message(&self, genesis: &[u8]) -> Vec<u8> {
        let mut bytes = b"IANI redeem order v1".to_vec();
        bytes.extend_from_slice(genesis);
        self.encode_to(&mut bytes);
        bytes
    }
}

/// Units a holder has presented and the seller has not yet answered.
#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode, DecodeWithMemTracking)]
#[cfg_attr(feature = "scale-info", derive(scale_info::TypeInfo))]
pub struct Redemption<Id = AccountId> {
    pub goods: GoodsId,
    pub holder: Id,
    pub units: u64,
    pub opened_at: u64,
}

impl<Id: PartialEq> Redemption<Id> {
    /// The seller can decline at any time. The holder can withdraw once the
    /// seller has had `window` blocks to answer.
    pub fn check_cancel(
        &self,
        by: &Id,
        issuer: &Id,
        height: u64,
        window: u64,
    ) -> Result<(), Refused> {
        if by == issuer {
            Ok(())
        } else if *by != self.holder {
            Err(Refused::NotYours)
        } else if height < self.opened_at + window {
            Err(Refused::TooEarly)
        } else {
            Ok(())
        }
    }
}
