//! Accounts, transactions and the state they change.

use alloc::{collections::BTreeMap, vec::Vec};
use codec::{Decode, Encode};

use crate::{
    emission,
    goods::{Goods, GoodsId, Listing, Redemption, RedemptionId},
    AccountId,
};

/// Smallest fee per encoded transaction byte, in atomic units.
pub const FEE_PER_BYTE: u128 = 100;

#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub enum Call {
    Transfer {
        to: AccountId,
        amount: u128,
    },
    /// List something real for sale as a token.
    CreateGoods(Listing),
    /// Buy newly issued units at the listed price.
    BuyGoods {
        goods: GoodsId,
        units: u64,
    },
    TransferGoods {
        goods: GoodsId,
        to: AccountId,
        units: u64,
    },
    /// Holder: "I am here for my order." Locks the units.
    Present {
        goods: GoodsId,
        units: u64,
    },
    /// Seller: "Handed over." Burns the units and pays out their escrow.
    Fulfil {
        redemption: RedemptionId,
    },
    /// Unlocks presented units. The seller can decline at any time; the holder
    /// can withdraw once the seller has had the redemption window to answer.
    Cancel {
        redemption: RedemptionId,
    },
    /// Holder of an expired unit takes back the JMC locked behind it.
    Refund {
        goods: GoodsId,
        units: u64,
    },
}

#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub struct Tx {
    /// Genesis hash, so a signature is worthless on any other network.
    pub chain: [u8; 32],
    pub from: AccountId,
    pub nonce: u64,
    pub fee: u128,
    /// Last height at which this may be mined.
    pub valid_until: u64,
    pub call: Call,
}

impl Tx {
    pub fn min_fee(&self) -> u128 {
        self.encoded_size() as u128 * FEE_PER_BYTE
    }
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Encode, Decode)]
pub struct Account {
    pub nonce: u64,
    pub free: u128,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Params {
    /// Blocks before a miner can spend a reward.
    pub maturity: u64,
    /// Blocks a seller has to answer before a holder can withdraw.
    pub redemption_window: u64,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Error {
    WrongChain,
    BadNonce,
    Expired,
    FeeTooLow,
    InsufficientJmc,
    InsufficientUnits,
    ZeroAmount,
    BadListing,
    UnknownGoods,
    SoldOut,
    ListingExpired,
    ListingNotExpired,
    UnknownRedemption,
    NotYours,
    TooEarly,
    Overflow,
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Encode, Decode)]
pub struct State {
    pub height: u64,
    /// All JMC ever created.
    pub issued: u128,
    pub accounts: BTreeMap<AccountId, Account>,
    /// Miner rewards not yet spendable, by the height that unlocks them.
    pub immature: BTreeMap<u64, (AccountId, u128)>,
    pub goods: BTreeMap<GoodsId, Goods>,
    pub holdings: BTreeMap<(GoodsId, AccountId), u64>,
    pub redemptions: BTreeMap<RedemptionId, Redemption>,
    pub next_goods: GoodsId,
    pub next_redemption: RedemptionId,
}

impl State {
    pub fn free(&self, who: &AccountId) -> u128 {
        self.accounts.get(who).map_or(0, |a| a.free)
    }

    pub fn nonce(&self, who: &AccountId) -> u64 {
        self.accounts.get(who).map_or(0, |a| a.nonce)
    }

    pub fn units(&self, goods: GoodsId, who: &AccountId) -> u64 {
        self.holdings.get(&(goods, *who)).copied().unwrap_or(0)
    }

    /// Runs one whole block. On error the state must be thrown away.
    ///
    /// Signatures are the caller's job.
    pub fn apply_block<'a>(
        &mut self,
        p: &Params,
        chain: &[u8; 32],
        author: AccountId,
        txs: impl IntoIterator<Item = &'a Tx>,
    ) -> Result<(), Error> {
        self.height += 1;
        if let Some((who, amount)) = self.immature.remove(&self.height) {
            self.credit(&who, amount);
        }
        let mut fees = 0u128;
        for tx in txs {
            self.apply_tx(p, chain, tx)?;
            fees = fees.checked_add(tx.fee).ok_or(Error::Overflow)?;
        }
        let subsidy = emission::subsidy(self.height);
        self.issued += subsidy;
        self.immature
            .insert(self.height + p.maturity, (author, subsidy + fees));
        Ok(())
    }

    /// Runs one transaction. On error nothing has changed. The fee leaves the
    /// sender here and reaches the miner in `apply_block`.
    pub fn apply_tx(&mut self, p: &Params, chain: &[u8; 32], tx: &Tx) -> Result<(), Error> {
        if tx.chain != *chain {
            return Err(Error::WrongChain);
        }
        if tx.nonce != self.nonce(&tx.from) {
            return Err(Error::BadNonce);
        }
        if self.height > tx.valid_until {
            return Err(Error::Expired);
        }
        if tx.fee < tx.min_fee() {
            return Err(Error::FeeTooLow);
        }
        let spendable = self
            .free(&tx.from)
            .checked_sub(tx.fee)
            .ok_or(Error::InsufficientJmc)?;

        self.apply_call(p, tx.from, spendable, &tx.call)?;

        let sender = self.accounts.entry(tx.from).or_default();
        sender.free -= tx.fee;
        sender.nonce += 1;
        Ok(())
    }

    /// Every arm checks everything before it changes anything. `spendable` is
    /// what the sender has left once the fee is set aside.
    fn apply_call(
        &mut self,
        p: &Params,
        from: AccountId,
        spendable: u128,
        call: &Call,
    ) -> Result<(), Error> {
        match call {
            Call::Transfer { to, amount } => {
                if *amount == 0 {
                    return Err(Error::ZeroAmount);
                }
                if *amount > spendable {
                    return Err(Error::InsufficientJmc);
                }
                self.debit(&from, *amount);
                self.credit(to, *amount);
            }
            Call::CreateGoods(listing) => {
                if !listing.is_valid(self.height) {
                    return Err(Error::BadListing);
                }
                let id = self.next_goods;
                self.next_goods += 1;
                self.goods.insert(
                    id,
                    Goods {
                        issuer: from,
                        listing: listing.clone(),
                        sold: 0,
                        redeemed: 0,
                        refunded: 0,
                        escrow: 0,
                    },
                );
            }
            Call::BuyGoods { goods, units } => {
                let g = self.goods.get_mut(goods).ok_or(Error::UnknownGoods)?;
                if *units == 0 {
                    return Err(Error::ZeroAmount);
                }
                if self.height > g.listing.expires_at {
                    return Err(Error::ListingExpired);
                }
                if *units > g.listing.max_units - g.sold {
                    return Err(Error::SoldOut);
                }
                let n = u128::from(*units);
                let cost = g.listing.price.checked_mul(n).ok_or(Error::Overflow)?;
                if cost > spendable {
                    return Err(Error::InsufficientJmc);
                }
                let upfront = g.listing.upfront_per_unit() * n;
                g.sold += units;
                g.escrow += cost - upfront;
                let issuer = g.issuer;
                self.debit(&from, cost);
                self.credit(&issuer, upfront);
                self.add_units(*goods, from, *units);
            }
            Call::TransferGoods { goods, to, units } => {
                self.take_units(*goods, from, *units)?;
                self.add_units(*goods, *to, *units);
            }
            Call::Present { goods, units } => {
                let g = self.goods.get(goods).ok_or(Error::UnknownGoods)?;
                if self.height > g.listing.expires_at {
                    return Err(Error::ListingExpired);
                }
                self.take_units(*goods, from, *units)?;
                let id = self.next_redemption;
                self.next_redemption += 1;
                self.redemptions.insert(
                    id,
                    Redemption {
                        goods: *goods,
                        holder: from,
                        units: *units,
                        opened_at: self.height,
                    },
                );
            }
            Call::Fulfil { redemption } => {
                let r = self
                    .redemptions
                    .get(redemption)
                    .ok_or(Error::UnknownRedemption)?;
                let g = self.goods.get_mut(&r.goods).ok_or(Error::UnknownGoods)?;
                if g.issuer != from {
                    return Err(Error::NotYours);
                }
                let paid = g.listing.escrow_per_unit() * u128::from(r.units);
                g.redeemed += r.units;
                g.escrow -= paid;
                self.redemptions.remove(redemption);
                self.credit(&from, paid);
            }
            Call::Cancel { redemption } => {
                let r = self
                    .redemptions
                    .get(redemption)
                    .ok_or(Error::UnknownRedemption)?
                    .clone();
                let issuer = self.goods.get(&r.goods).ok_or(Error::UnknownGoods)?.issuer;
                if from != issuer {
                    if from != r.holder {
                        return Err(Error::NotYours);
                    }
                    if self.height < r.opened_at + p.redemption_window {
                        return Err(Error::TooEarly);
                    }
                }
                self.redemptions.remove(redemption);
                self.add_units(r.goods, r.holder, r.units);
            }
            Call::Refund { goods, units } => {
                let g = self.goods.get(goods).ok_or(Error::UnknownGoods)?;
                if self.height <= g.listing.expires_at {
                    return Err(Error::ListingNotExpired);
                }
                self.take_units(*goods, from, *units)?;
                let g = self.goods.get_mut(goods).ok_or(Error::UnknownGoods)?;
                let repaid = g.listing.escrow_per_unit() * u128::from(*units);
                g.refunded += units;
                g.escrow -= repaid;
                self.credit(&from, repaid);
            }
        }
        Ok(())
    }

    // Total JMC is capped far below u128::MAX and callers check balances
    // first, so these two cannot overflow or underflow.
    fn credit(&mut self, who: &AccountId, amount: u128) {
        if amount > 0 {
            self.accounts.entry(*who).or_default().free += amount;
        }
    }

    fn debit(&mut self, who: &AccountId, amount: u128) {
        self.accounts.entry(*who).or_default().free -= amount;
    }

    fn add_units(&mut self, goods: GoodsId, who: AccountId, units: u64) {
        *self.holdings.entry((goods, who)).or_default() += units;
    }

    fn take_units(&mut self, goods: GoodsId, who: AccountId, units: u64) -> Result<(), Error> {
        if units == 0 {
            return Err(Error::ZeroAmount);
        }
        let left = self
            .units(goods, &who)
            .checked_sub(units)
            .ok_or(Error::InsufficientUnits)?;
        if left == 0 {
            self.holdings.remove(&(goods, who));
        } else {
            self.holdings.insert((goods, who), left);
        }
        Ok(())
    }

    /// Recounts everything from scratch and names the first rule that is broken.
    pub fn audit(&self) -> Result<(), &'static str> {
        let free: u128 = self.accounts.values().map(|a| a.free).sum();
        let immature: u128 = self.immature.values().map(|(_, v)| v).sum();
        let escrow: u128 = self.goods.values().map(|g| g.escrow).sum();
        if free + immature + escrow != self.issued {
            return Err("JMC was created or lost outside block rewards");
        }
        if self.issued != emission::issued_through(self.height) {
            return Err("issued JMC does not match the schedule");
        }
        let mut units: BTreeMap<GoodsId, u64> = BTreeMap::new();
        for ((id, _), n) in &self.holdings {
            *units.entry(*id).or_default() += n;
        }
        for r in self.redemptions.values() {
            *units.entry(r.goods).or_default() += r.units;
        }
        for (id, g) in &self.goods {
            if units.remove(id).unwrap_or(0) != g.outstanding() {
                return Err("goods units do not add up");
            }
            if g.sold > g.listing.max_units {
                return Err("more units sold than listed");
            }
            if g.escrow != g.listing.escrow_per_unit() * u128::from(g.outstanding()) {
                return Err("a goods unit is not fully backed by its escrow");
            }
        }
        if !units.is_empty() {
            return Err("units exist for goods that do not");
        }
        Ok(())
    }

    /// Accounts with a balance of this token, for wallets and explorers.
    pub fn holders(&self, goods: GoodsId) -> Vec<(AccountId, u64)> {
        self.holdings
            .range((goods, [0; 32])..=(goods, [0xff; 32]))
            .map(|((_, who), n)| (*who, *n))
            .collect()
    }
}
