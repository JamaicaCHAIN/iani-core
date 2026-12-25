//! Accounts, transactions and the state they change.

use alloc::{
    collections::{BTreeMap, BTreeSet},
    vec::Vec,
};
use codec::{Decode, Encode};

use crate::{
    emission,
    goods::{Goods, GoodsId, Listing, Order, Redemption, RedemptionId, Refused},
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
    /// A holder's order that anyone can send for them. It works on its own
    /// terms: `nonce` is a number the holder picks, not the account's counter,
    /// and the fee comes out of the IANI locked behind the units.
    Redeem {
        goods: GoodsId,
        units: u64,
        seller: AccountId,
    },
    /// Holder of an expired unit takes back the IANI locked behind it.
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
    InsufficientFunds,
    InsufficientUnits,
    ZeroAmount,
    UnknownGoods,
    UnknownRedemption,
    Overflow,
    OrderUsed,
    Goods(Refused),
}

impl From<Refused> for Error {
    fn from(why: Refused) -> Self {
        Self::Goods(why)
    }
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Encode, Decode)]
pub struct State {
    pub height: u64,
    /// All IANI ever created.
    pub issued: u128,
    pub accounts: BTreeMap<AccountId, Account>,
    /// Miner rewards not yet spendable, by the height that unlocks them.
    pub immature: BTreeMap<u64, (AccountId, u128)>,
    pub goods: BTreeMap<GoodsId, Goods>,
    pub holdings: BTreeMap<(GoodsId, AccountId), u64>,
    pub redemptions: BTreeMap<RedemptionId, Redemption>,
    /// Signed orders already redeemed, kept until their last block has passed.
    pub used_orders: BTreeSet<(u64, AccountId, u64)>,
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
        self.used_orders = self.used_orders.split_off(&(self.height, [0; 32], 0));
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
        if let Call::Redeem {
            goods,
            units,
            seller,
        } = tx.call
        {
            if tx.fee < tx.min_fee() {
                return Err(Error::FeeTooLow);
            }
            let order = Order {
                goods,
                units,
                holder: tx.from,
                seller,
                number: tx.nonce,
                last_block: tx.valid_until,
            };
            return self.redeem(&order, tx.fee);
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
            .ok_or(Error::InsufficientFunds)?;

        self.apply_call(p, tx.from, spendable, &tx.call)?;

        let sender = self.accounts.entry(tx.from).or_default();
        sender.free -= tx.fee;
        sender.nonce += 1;
        Ok(())
    }

    /// The fee is taken from the locked IANI and reaches the miner in
    /// `apply_block`.
    fn redeem(&mut self, order: &Order, fee: u128) -> Result<(), Error> {
        let used = (order.last_block, order.holder, order.number);
        if self.used_orders.contains(&used) {
            return Err(Error::OrderUsed);
        }
        let mut after = self
            .goods
            .get(&order.goods)
            .ok_or(Error::UnknownGoods)?
            .clone();
        // First, so that asking for too many is always refused as just that.
        if order.units > self.units(order.goods, &order.holder) {
            return Err(Error::InsufficientUnits);
        }
        let paid = after.redeem(self.height, order, fee)?;
        self.take_units(order.goods, order.holder, order.units)?;
        self.goods.insert(order.goods, after);
        self.used_orders.insert(used);
        self.credit(&order.seller, paid);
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
                    return Err(Error::InsufficientFunds);
                }
                self.debit(&from, *amount);
                self.credit(to, *amount);
            }
            Call::CreateGoods(listing) => {
                let goods = Goods::list(from, listing.clone(), self.height)?;
                self.goods.insert(self.next_goods, goods);
                self.next_goods += 1;
            }
            Call::BuyGoods { goods, units } => {
                let g = self.goods.get_mut(goods).ok_or(Error::UnknownGoods)?;
                let mut after = g.clone();
                let sale = after.sell(self.height, *units)?;
                if sale.cost > spendable {
                    return Err(Error::InsufficientFunds);
                }
                *g = after;
                let issuer = g.issuer;
                self.debit(&from, sale.cost);
                self.credit(&issuer, sale.upfront);
                self.add_units(*goods, from, *units);
            }
            Call::TransferGoods { goods, to, units } => {
                self.take_units(*goods, from, *units)?;
                self.add_units(*goods, *to, *units);
            }
            Call::Present { goods, units } => {
                let g = self.goods.get(goods).ok_or(Error::UnknownGoods)?;
                g.check_present(self.height, *units)?;
                self.take_units(*goods, from, *units)?;
                let redemption = Redemption {
                    goods: *goods,
                    holder: from,
                    units: *units,
                    opened_at: self.height,
                };
                self.redemptions.insert(self.next_redemption, redemption);
                self.next_redemption += 1;
            }
            Call::Fulfil { redemption } => {
                let r = self
                    .redemptions
                    .get(redemption)
                    .ok_or(Error::UnknownRedemption)?;
                let g = self.goods.get_mut(&r.goods).ok_or(Error::UnknownGoods)?;
                let owed = g.fulfil(&from, r.units)?;
                self.redemptions.remove(redemption);
                self.credit(&from, owed);
            }
            Call::Cancel { redemption } => {
                let r = self
                    .redemptions
                    .get(redemption)
                    .ok_or(Error::UnknownRedemption)?
                    .clone();
                let g = self.goods.get(&r.goods).ok_or(Error::UnknownGoods)?;
                r.check_cancel(&from, &g.issuer, self.height, p.redemption_window)?;
                self.redemptions.remove(redemption);
                self.add_units(r.goods, r.holder, r.units);
            }
            // Handled in `apply_tx`, because it has no sender to charge.
            Call::Redeem { .. } => return Err(Error::BadNonce),
            Call::Refund { goods, units } => {
                let held = self.units(*goods, &from);
                let g = self.goods.get_mut(goods).ok_or(Error::UnknownGoods)?;
                if *units > held {
                    return Err(Error::InsufficientUnits);
                }
                let owed = g.refund(self.height, *units)?;
                self.take_units(*goods, from, *units)?;
                self.credit(&from, owed);
            }
        }
        Ok(())
    }

    // Total IANI is capped far below u128::MAX and callers check balances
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
            return Err("IANI was created or lost outside block rewards");
        }
        if self.issued != emission::issued_through(self.height) {
            return Err("issued IANI does not match the schedule");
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
