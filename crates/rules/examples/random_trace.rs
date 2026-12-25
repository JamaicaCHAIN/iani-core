//! Runs random blocks through the ledger and writes down every transaction,
//! what became of it, and the books after each block. The Haskell rules in
//! `model/` replay the output and must agree. See `model/README.md`.
//!
//!     cargo run -p iani-rules --example random_trace [first seed] [runs]

use std::io::{self, BufWriter, Write};

use iani_rules::{
    goods::{Listing, Refused, MAX_LIFETIME, MAX_ORDER_LIFE},
    ledger::{Call, Error, Params, State, Tx},
    AccountId,
};

const CHAIN: [u8; 32] = [7; 32];
/// Short waits, so that a run of 100 blocks gets past all of them.
const P: Params = Params {
    maturity: 3,
    redemption_window: 5,
};
const PEOPLE: [AccountId; 4] = [[1; 32], [2; 32], [3; 32], [4; 32]];
const BLOCKS: u64 = 100;

/// Small xorshift, so a failure replays from its seed.
struct Dice(u64);

impl Dice {
    fn new(seed: u64) -> Self {
        // Spread out, so that neighbouring seeds do not start alike.
        Self(seed.wrapping_mul(0x9e37_79b9_7f4a_7c15) | 1)
    }

    fn roll(&mut self, sides: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        // The high bits, because the low ones of an xorshift are weaker.
        (self.0 >> 16) % sides
    }

    fn one_in(&mut self, n: u64) -> bool {
        self.roll(n) == 0
    }

    fn pick<T: Clone>(&mut self, from: &[T]) -> T {
        from[self.roll(from.len() as u64) as usize].clone()
    }
}

fn random_listing(dice: &mut Dice, height: u64) -> Listing {
    let mut l = Listing {
        symbol: dice.pick(&[b"JERK".to_vec(), b"7UP".to_vec(), b"ABCDEFGHIJ12".to_vec()]),
        redeems_for: dice.pick(&[
            b"One quarter jerk chicken".to_vec(),
            "Bammy & fish, caf\u{e9} \u{1f41f}".into(),
            vec![b'x'; 63],
            vec![b'x'; 64],
            vec![b'x'; 96],
        ]),
        price: 1 + u128::from(dice.roll(500_000)),
        upfront_bps: dice.roll(5_001) as u16,
        max_units: 1 + dice.roll(12),
        expires_at: height + 1 + dice.roll(30),
    };
    // Allowed, but at the edge.
    match dice.roll(12) {
        0 => l.price = u128::MAX - u128::from(dice.roll(3)),
        1 => l.price = 1,
        2 => l.upfront_bps = 5_000,
        3 => l.max_units = u64::MAX,
        4 => l.expires_at = height + MAX_LIFETIME,
        _ => {}
    }
    // One thing wrong.
    if dice.one_in(3) {
        match dice.roll(12) {
            0 => l.symbol = b"IANI".to_vec(),
            1 => l.symbol = dice.pick(&[vec![], b"ABCDEFGHIJ123".to_vec()]),
            2 => l.symbol = dice.pick(&[b"jerk".to_vec(), b"JERK ".to_vec(), vec![0xc9]]),
            3 => l.redeems_for = dice.pick(&[vec![], vec![b'x'; 97]]),
            // Not UTF-8: stray byte, cut short, overlong, surrogate, too high.
            4 => {
                l.redeems_for = dice.pick(&[
                    vec![0xff],
                    vec![b'a', 0xe2, 0x82],
                    vec![0xc0, 0xaf],
                    vec![0xed, 0xa0, 0x80],
                    vec![0xf4, 0x90, 0x80, 0x80],
                ])
            }
            5 => l.price = 0,
            6 => l.upfront_bps = dice.pick(&[5_001, 10_000, u16::MAX]),
            7 => l.max_units = 0,
            8 => l.expires_at = height,
            9 => l.expires_at = height.saturating_sub(1),
            10 => l.expires_at = height + MAX_LIFETIME + 1,
            _ => l.expires_at = u64::MAX,
        }
    }
    l
}

/// Usually something that could work, since blind guesses nearly always fail
/// and would test little. `now` is the ledger partway through the block.
fn random_tx(dice: &mut Dice, now: &State) -> Tx {
    let mut from = dice.pick(&PEOPLE);
    let to = dice.pick(&PEOPLE);
    let mut goods = now.next_goods.saturating_sub(dice.roll(6));
    let mut units = dice.roll(5);
    let mut redemption = now.next_redemption.saturating_sub(dice.roll(4));
    let kind = dice.roll(17);
    let sensible = !dice.one_in(5);

    if sensible && matches!(kind, 6..=9 | 13..=16) && !now.holdings.is_empty() {
        let nth = dice.roll(now.holdings.len() as u64) as usize;
        let ((held, who), n) = now.holdings.iter().nth(nth).unwrap();
        (goods, from) = (*held, *who);
        // Now and then one more than they have.
        units = 1 + dice.roll(n.saturating_add(1));
    }
    if sensible && matches!(kind, 10..=12) && !now.redemptions.is_empty() {
        let nth = dice.roll(now.redemptions.len() as u64) as usize;
        let (id, r) = now.redemptions.iter().nth(nth).unwrap();
        redemption = *id;
        from = if kind == 12 && !dice.one_in(3) {
            r.holder
        } else {
            now.goods[&r.goods].issuer
        };
    }
    if matches!(kind, 3..=5) {
        if let Some(g) = now.goods.get(&goods) {
            let left = g.listing.max_units.saturating_sub(g.sold);
            units = match dice.roll(12) {
                0 => left,
                1 => left.saturating_add(1),
                2 => u64::MAX,
                _ => units,
            };
        }
    }

    let call = match kind {
        0 | 1 => Call::Transfer {
            to,
            amount: u128::from(dice.roll(3_000_000)),
        },
        2 => Call::CreateGoods(random_listing(dice, now.height)),
        3..=5 => Call::BuyGoods { goods, units },
        6 => Call::TransferGoods { goods, to, units },
        7..=9 => Call::Present { goods, units },
        10 | 11 => Call::Fulfil { redemption },
        12 => Call::Cancel { redemption },
        13 => Call::Refund { goods, units },
        _ => Call::Redeem {
            goods,
            units,
            seller: match now.goods.get(&goods) {
                Some(g) if !dice.one_in(12) => g.issuer,
                _ => to,
            },
        },
    };
    let mut tx = Tx {
        chain: CHAIN,
        from,
        nonce: now.nonce(&from),
        fee: 0,
        valid_until: now.height + dice.roll(3),
        call,
    };
    if let Call::Redeem { .. } = tx.call {
        // Few numbers and end blocks, so that some orders come round again.
        tx.nonce = dice.roll(2);
        tx.valid_until = now.height + dice.pick(&[0, 1, 2, 5, MAX_ORDER_LIFE]);
        if dice.one_in(12) {
            tx.valid_until = now.height + MAX_ORDER_LIFE + 1;
        }
    }
    tx.fee = tx.min_fee() + u128::from(dice.pick(&[0u32, 0, 1, 5_000]));
    if let Call::Transfer { amount, .. } = &mut tx.call {
        // Everything they have, or one unit too much, or nothing.
        let all = now.free(&from).saturating_sub(tx.fee);
        match dice.roll(12) {
            0 => *amount = all,
            1 => *amount = all + 1,
            2 => *amount = 0,
            3 => *amount = u128::MAX,
            _ => {}
        }
    }
    if let Call::BuyGoods { goods, units } = &tx.call {
        // A fee that leaves exactly the price, or one unit less.
        let cost = now
            .goods
            .get(goods)
            .and_then(|g| g.listing.price.checked_mul(u128::from(*units)));
        let left = cost.and_then(|cost| now.free(&from).checked_sub(cost));
        if let (Some(left), true) = (left, dice.one_in(6)) {
            tx.fee = tx.fee.max(left + u128::from(dice.roll(2) as u8));
        }
    }
    match dice.roll(40) {
        0 => tx.chain = [8; 32],
        1 => tx.nonce += 1,
        2 => tx.nonce = tx.nonce.saturating_sub(1),
        3 => tx.fee = tx.min_fee() - 1,
        4 => tx.fee = u128::MAX,
        5 => tx.valid_until = now.height - 1,
        _ => {}
    }
    tx
}

/// Hex starts with `x`, so that empty text is still a word.
fn hex(bytes: &[u8]) -> String {
    let mut out = String::from("x");
    for b in bytes {
        out += &format!("{b:02x}");
    }
    out
}

fn terms(l: &Listing) -> String {
    format!(
        "{} {} {} {} {} {}",
        hex(&l.symbol),
        hex(&l.redeems_for),
        l.price,
        l.upfront_bps,
        l.max_units,
        l.expires_at
    )
}

fn describe_tx(tx: &Tx) -> String {
    let call = match &tx.call {
        Call::Transfer { to, amount } => format!("pay {} {amount}", hex(to)),
        Call::CreateGoods(l) => format!("list {}", terms(l)),
        Call::BuyGoods { goods, units } => format!("buy {goods} {units}"),
        Call::TransferGoods { goods, to, units } => format!("send {goods} {} {units}", hex(to)),
        Call::Present { goods, units } => format!("present {goods} {units}"),
        Call::Fulfil { redemption } => format!("handover {redemption}"),
        Call::Cancel { redemption } => format!("cancel {redemption}"),
        Call::Refund { goods, units } => format!("refund {goods} {units}"),
        Call::Redeem {
            goods,
            units,
            seller,
        } => format!("redeem {goods} {units} {}", hex(seller)),
    };
    format!(
        "{} {} {} {} {} {call}",
        hex(&tx.chain),
        hex(&tx.from),
        tx.nonce,
        tx.fee,
        tx.valid_until
    )
}

/// The name `model/Rules.hs` has for each reason.
fn reason(why: &Error) -> &'static str {
    match why {
        Error::WrongChain => "WrongNetwork",
        Error::BadNonce => "WrongCounter",
        Error::Expired => "TxExpired",
        Error::FeeTooLow => "FeeTooLow",
        Error::InsufficientFunds => "NotEnoughCoins",
        Error::InsufficientUnits => "NotEnoughUnits",
        Error::ZeroAmount | Error::Goods(Refused::NoUnits) => "Zero",
        Error::UnknownGoods => "UnknownListing",
        Error::UnknownRedemption => "UnknownOrder",
        Error::Overflow | Error::Goods(Refused::Overflow) => "TooBig",
        Error::Goods(Refused::BadListing) => "BadListing",
        Error::Goods(Refused::SoldOut) => "SoldOut",
        Error::Goods(Refused::Expired) => "ListingExpired",
        Error::Goods(Refused::NotExpired) => "ListingNotExpired",
        Error::Goods(Refused::NotYours) => "NotYours",
        Error::Goods(Refused::TooEarly) => "TooEarly",
        Error::OrderUsed => "OrderUsed",
        Error::Goods(Refused::OrderOver) => "OrderOver",
        Error::Goods(Refused::OrderTooLong) => "OrderTooLong",
        Error::Goods(Refused::BelowFee) => "FeeNotCovered",
    }
}

fn describe_books(out: &mut impl Write, s: &State) -> io::Result<()> {
    writeln!(out, "= issued {}", s.issued)?;
    for (who, a) in &s.accounts {
        if a.free > 0 {
            writeln!(out, "= coins {} {}", hex(who), a.free)?;
        }
        if a.nonce > 0 {
            writeln!(out, "= counter {} {}", hex(who), a.nonce)?;
        }
    }
    for (height, (who, amount)) in &s.immature {
        writeln!(out, "= reward {height} {} {amount}", hex(who))?;
    }
    for ((goods, who), n) in &s.holdings {
        writeln!(out, "= units {goods} {} {n}", hex(who))?;
    }
    for (id, r) in &s.redemptions {
        writeln!(
            out,
            "= order {id} {} {} {} {}",
            r.goods,
            hex(&r.holder),
            r.units,
            r.opened_at
        )?;
    }
    for (last, who, number) in &s.used_orders {
        writeln!(out, "= used {last} {} {number}", hex(who))?;
    }
    for (id, g) in &s.goods {
        writeln!(
            out,
            "= goods {id} {} {} {} {} {} {}",
            hex(&g.issuer),
            terms(&g.listing),
            g.sold,
            g.redeemed,
            g.refunded,
            g.escrow
        )?;
    }
    writeln!(out, "= next {} {}", s.next_goods, s.next_redemption)
}

fn main() -> io::Result<()> {
    let mut args = std::env::args()
        .skip(1)
        .map(|a| a.parse::<u64>().expect("seeds and runs are whole numbers"));
    let first = args.next().unwrap_or(1);
    let runs = args.next().unwrap_or(100);

    let mut out = BufWriter::new(io::stdout().lock());
    for seed in first..first + runs {
        writeln!(
            out,
            "network {seed} {} {} {}",
            hex(&CHAIN),
            P.maturity,
            P.redemption_window
        )?;
        let mut dice = Dice::new(seed);
        let mut state = State::default();
        for _ in 0..BLOCKS {
            writeln!(out, "block")?;
            let miner = dice.pick(&PEOPLE);
            let block = |txs: &[Tx]| {
                let mut after = state.clone();
                after.apply_block(&P, &CHAIN, miner, txs).map(|()| after)
            };
            // Every attempt runs the whole block again, because a refused
            // transaction makes its block invalid.
            let mut txs = Vec::new();
            let mut now = block(&txs).expect("an empty block is valid");
            for _ in 0..dice.roll(16) {
                let tx = random_tx(&mut dice, &now);
                let line = describe_tx(&tx);
                txs.push(tx);
                match block(&txs) {
                    Ok(after) => {
                        now = after;
                        writeln!(out, "tx ok {line}")?;
                    }
                    Err(why) => {
                        txs.pop();
                        writeln!(out, "tx {} {line}", reason(&why))?;
                    }
                }
            }
            describe_books(&mut out, &now)?;
            writeln!(out, "mined {}", hex(&miner))?;
            state = now;
        }
    }
    writeln!(out, "done")?;
    out.flush()
}
