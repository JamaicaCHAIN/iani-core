//! The life of a goods token, and a random walk over every transaction type.

use iani_rules::{
    goods::{Listing, Refused},
    ledger::{Call, Error, Params, State, Tx},
    AccountId, COIN,
};

const CHAIN: [u8; 32] = [7; 32];
const P: Params = Params {
    maturity: 1,
    redemption_window: 3,
};
const MINER: AccountId = [1; 32];
const COOK: AccountId = [2; 32];
const ANN: AccountId = [3; 32];
const BOB: AccountId = [4; 32];

fn jerk_chicken(expires_at: u64) -> Listing {
    Listing {
        symbol: b"JERK".to_vec(),
        redeems_for: "One quarter jerk chicken with festival".into(),
        price: 800,
        upfront_bps: 2_500,
        max_units: 10,
        expires_at,
    }
}

fn send(s: &mut State, from: AccountId, call: Call) -> Result<(), Error> {
    let nonce = s.nonce(&from);
    send_as(s, from, nonce, u64::MAX, call)
}

fn send_as(
    s: &mut State,
    from: AccountId,
    nonce: u64,
    valid_until: u64,
    call: Call,
) -> Result<(), Error> {
    let mut tx = Tx {
        chain: CHAIN,
        from,
        nonce,
        fee: 0,
        valid_until,
        call,
    };
    tx.fee = tx.min_fee();
    let fee = tx.fee;
    let before = s.clone();
    let result = s.apply_tx(&P, &CHAIN, &tx);
    if result.is_err() {
        assert_eq!(*s, before, "a failed transaction changed something");
    } else {
        // Stand in for the miner's half of `apply_block`.
        s.accounts.entry(MINER).or_default().free += fee;
        s.audit().unwrap();
    }
    result
}

fn mine(s: &mut State, blocks: u64) {
    for _ in 0..blocks {
        s.apply_block(&P, &CHAIN, MINER, []).unwrap();
        s.audit().unwrap();
    }
}

/// Mined coins, shared out so everyone can pay fees.
fn funded() -> State {
    let mut s = State::default();
    mine(&mut s, 200);
    for who in [COOK, ANN, BOB] {
        send(
            &mut s,
            MINER,
            Call::Transfer {
                to: who,
                amount: COIN,
            },
        )
        .unwrap();
    }
    s
}

#[test]
fn buy_present_and_eat() {
    let mut s = funded();
    let end = s.height + 50;
    send(&mut s, COOK, Call::CreateGoods(jerk_chicken(end))).unwrap();
    let cook = s.free(&COOK);
    send(&mut s, ANN, Call::BuyGoods { goods: 0, units: 2 }).unwrap();
    assert_eq!(s.free(&COOK), cook + 400, "a quarter of 1600 up front");
    assert_eq!(s.goods[&0].escrow, 1_200);

    // It trades like any token: Ann gives one to Bob, and Bob eats.
    send(
        &mut s,
        ANN,
        Call::TransferGoods {
            goods: 0,
            to: BOB,
            units: 1,
        },
    )
    .unwrap();
    send(&mut s, BOB, Call::Present { goods: 0, units: 1 }).unwrap();
    assert_eq!(s.units(0, &BOB), 0);
    assert_eq!(
        send(&mut s, BOB, Call::Fulfil { redemption: 0 }),
        Err(Error::Goods(Refused::NotYours))
    );
    send(&mut s, COOK, Call::Fulfil { redemption: 0 }).unwrap();
    assert_eq!(s.goods[&0].redeemed, 1);
    assert_eq!(s.goods[&0].escrow, 600);
    assert_eq!(
        send(&mut s, COOK, Call::Fulfil { redemption: 0 }),
        Err(Error::UnknownRedemption),
        "one token, one meal"
    );
}

/// Anyone's order for `units` of goods 0, made out to the cook.
fn redeem(
    s: &mut State,
    holder: AccountId,
    number: u64,
    last: u64,
    units: u64,
) -> Result<(), Error> {
    let call = Call::Redeem {
        goods: 0,
        units,
        seller: COOK,
    };
    send_as(s, holder, number, last, call)
}

fn dear_chicken(s: &mut State, blocks: u64) {
    let listing = Listing {
        price: 800_000,
        ..jerk_chicken(s.height + blocks)
    };
    send(s, COOK, Call::CreateGoods(listing)).unwrap();
}

#[test]
fn one_signed_order_buys_one_meal() {
    let mut s = funded();
    dear_chicken(&mut s, 50);
    send(&mut s, ANN, Call::BuyGoods { goods: 0, units: 3 }).unwrap();
    // Ann gives one to a friend who has never held IANI. They can still eat.
    let friend = [9; 32];
    let gift = Call::TransferGoods {
        goods: 0,
        to: friend,
        units: 1,
    };
    send(&mut s, ANN, gift).unwrap();
    let (ann, cook, miner) = (s.accounts[&ANN].clone(), s.free(&COOK), s.free(&MINER));
    let last = s.height + 10;

    redeem(&mut s, ANN, 5, last, 1).unwrap();
    assert_eq!(s.accounts[&ANN], ann, "it costs the holder nothing");
    let fee = s.free(&MINER) - miner;
    assert!(fee > 0);
    assert_eq!(s.free(&COOK), cook + 600_000 - fee);
    assert_eq!((s.units(0, &ANN), s.goods[&0].redeemed), (1, 1));
    assert_eq!(
        redeem(&mut s, ANN, 5, last, 1),
        Err(Error::OrderUsed),
        "the cook cannot burn her second one with the same order"
    );
    redeem(&mut s, friend, 5, last, 1).unwrap();

    // Remembered for as long as it could be sent again, then forgotten.
    mine(&mut s, 10);
    assert_eq!(redeem(&mut s, ANN, 5, last, 1), Err(Error::OrderUsed));
    mine(&mut s, 1);
    assert!(s.used_orders.is_empty());
    assert_eq!(
        redeem(&mut s, ANN, 5, last, 1),
        Err(Error::Goods(Refused::OrderOver))
    );
}

#[test]
fn bad_orders_are_refused() {
    let mut s = funded();
    dear_chicken(&mut s, 5);
    send(&mut s, ANN, Call::BuyGoods { goods: 0, units: 2 }).unwrap();
    let now = s.height;
    let refused = |why| Err(Error::Goods(why));
    assert_eq!(
        redeem(&mut s, ANN, 1, now + 11, 1),
        refused(Refused::OrderTooLong)
    );
    assert_eq!(
        redeem(&mut s, ANN, 1, now + 1, 0),
        refused(Refused::NoUnits)
    );
    assert_eq!(
        redeem(&mut s, BOB, 1, now + 1, 1),
        Err(Error::InsufficientUnits)
    );
    assert_eq!(
        redeem(&mut s, ANN, 1, now + 1, 3),
        Err(Error::InsufficientUnits),
        "more than anyone holds"
    );
    let elsewhere = Call::Redeem {
        goods: 0,
        units: 1,
        seller: BOB,
    };
    assert_eq!(
        send_as(&mut s, ANN, 1, now + 1, elsewhere),
        refused(Refused::NotYours)
    );
    mine(&mut s, 6);
    let now = s.height;
    assert_eq!(
        redeem(&mut s, ANN, 1, now + 1, 1),
        refused(Refused::Expired)
    );

    // The fee has to fit in what is locked.
    let cheap = jerk_chicken(s.height + 50);
    send(&mut s, COOK, Call::CreateGoods(cheap)).unwrap();
    send(&mut s, ANN, Call::BuyGoods { goods: 1, units: 1 }).unwrap();
    let call = Call::Redeem {
        goods: 1,
        units: 1,
        seller: COOK,
    };
    assert_eq!(
        send_as(&mut s, ANN, 1, now + 1, call),
        refused(Refused::BelowFee)
    );
}

#[test]
fn seller_disappears_and_holder_is_repaid() {
    let mut s = funded();
    let end = s.height + 5;
    send(&mut s, COOK, Call::CreateGoods(jerk_chicken(end))).unwrap();
    send(&mut s, ANN, Call::BuyGoods { goods: 0, units: 1 }).unwrap();
    send(&mut s, ANN, Call::Present { goods: 0, units: 1 }).unwrap();
    let cancel = Call::Cancel { redemption: 0 };
    assert_eq!(
        send(&mut s, BOB, cancel.clone()),
        Err(Error::Goods(Refused::NotYours))
    );
    assert_eq!(
        send(&mut s, ANN, cancel.clone()),
        Err(Error::Goods(Refused::TooEarly))
    );
    mine(&mut s, 3);
    send(&mut s, ANN, cancel).unwrap();

    let refund = Call::Refund { goods: 0, units: 1 };
    assert_eq!(
        send(&mut s, ANN, refund.clone()),
        Err(Error::Goods(Refused::NotExpired))
    );
    mine(&mut s, 3);
    assert_eq!(
        send(&mut s, ANN, Call::Present { goods: 0, units: 1 }),
        Err(Error::Goods(Refused::Expired))
    );
    send(&mut s, ANN, refund.clone()).unwrap();
    assert_eq!(s.goods[&0].escrow, 0);
    assert_eq!(send(&mut s, ANN, refund), Err(Error::InsufficientUnits));
}

#[test]
fn seller_can_decline() {
    let mut s = funded();
    let end = s.height + 50;
    send(&mut s, COOK, Call::CreateGoods(jerk_chicken(end))).unwrap();
    send(&mut s, ANN, Call::BuyGoods { goods: 0, units: 1 }).unwrap();
    send(&mut s, ANN, Call::Present { goods: 0, units: 1 }).unwrap();
    send(&mut s, COOK, Call::Cancel { redemption: 0 }).unwrap();
    assert_eq!(s.units(0, &ANN), 1);
}

#[test]
fn bad_listings_are_refused() {
    let mut s = funded();
    let good = jerk_chicken(s.height + 50);
    let bad = [
        Listing {
            symbol: iani_rules::SYMBOL.into(),
            ..good.clone()
        },
        Listing {
            symbol: b"jerk".to_vec(),
            ..good.clone()
        },
        Listing {
            symbol: vec![],
            ..good.clone()
        },
        Listing {
            redeems_for: vec![],
            ..good.clone()
        },
        Listing {
            redeems_for: vec![0xff],
            ..good.clone()
        },
        Listing {
            price: 0,
            ..good.clone()
        },
        Listing {
            upfront_bps: 5_001,
            ..good.clone()
        },
        Listing {
            max_units: 0,
            ..good.clone()
        },
        Listing {
            expires_at: s.height,
            ..good.clone()
        },
        Listing {
            expires_at: u64::MAX,
            ..good
        },
    ];
    for listing in bad {
        assert_eq!(
            send(&mut s, COOK, Call::CreateGoods(listing.clone())),
            Err(Error::Goods(Refused::BadListing)),
            "{listing:?}"
        );
    }
}

#[test]
fn overselling_and_overspending_are_refused() {
    let mut s = funded();
    let end = s.height + 50;
    send(&mut s, COOK, Call::CreateGoods(jerk_chicken(end))).unwrap();
    let huge = Listing {
        price: u128::MAX,
        ..jerk_chicken(end)
    };
    send(&mut s, COOK, Call::CreateGoods(huge)).unwrap();
    let buy = |goods, units| Call::BuyGoods { goods, units };
    assert_eq!(
        send(&mut s, ANN, buy(0, 11)),
        Err(Error::Goods(Refused::SoldOut))
    );
    assert_eq!(
        send(&mut s, ANN, buy(0, 0)),
        Err(Error::Goods(Refused::NoUnits))
    );
    assert_eq!(send(&mut s, ANN, buy(1, 1)), Err(Error::InsufficientFunds));
    assert_eq!(
        send(&mut s, ANN, buy(1, 2)),
        Err(Error::Goods(Refused::Overflow))
    );
    assert_eq!(send(&mut s, ANN, buy(9, 1)), Err(Error::UnknownGoods));
    let all = s.free(&ANN);
    assert_eq!(
        send(
            &mut s,
            ANN,
            Call::Transfer {
                to: BOB,
                amount: all
            }
        ),
        Err(Error::InsufficientFunds),
        "nothing left for the fee"
    );
}

/// Small xorshift, so a failure replays from its seed.
struct Rng(u64);

impl Rng {
    fn below(&mut self, n: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 % n
    }
}

#[test]
fn random_use_never_breaks_the_books() {
    let people = [MINER, COOK, ANN, BOB];
    // Successes per kind of call, to prove the walk really reaches them all.
    let mut done = [0u32; 9];
    for seed in 1..=20 {
        let mut rng = Rng(0x9e37_79b9_7f4a_7c15_u64.wrapping_mul(seed));
        let mut s = funded();
        for _ in 0..1_500 {
            let mut from = people[rng.below(4) as usize];
            let to = people[rng.below(4) as usize];
            // Lean toward things that exist, or most calls would just miss.
            let goods = match s.holdings.keys().nth(rng.below(40) as usize) {
                Some((id, who)) if rng.below(2) == 0 => {
                    from = *who;
                    *id
                }
                _ => s.next_goods.saturating_sub(rng.below(5)),
            };
            let open = s.redemptions.len() as u64;
            let picked = s.redemptions.iter().nth(rng.below(open + 1) as usize);
            let redemption = picked.map_or(u64::MAX, |(id, _)| *id);
            if let (Some((_, r)), 0) = (picked, rng.below(2)) {
                from = s.goods[&r.goods].issuer;
            }
            let units = rng.below(4);
            let kind = rng.below(10) as usize;
            let call = match kind {
                0 => Call::Transfer {
                    to,
                    amount: u128::from(rng.below(5_000)),
                },
                1 => Call::CreateGoods(Listing {
                    // Half of them dear enough to cover the fee of an order.
                    price: u128::from(rng.below(3_000) * [1, 100][rng.below(2) as usize]),
                    upfront_bps: rng.below(5_500) as u16,
                    ..jerk_chicken(s.height + rng.below(40))
                }),
                2 => Call::BuyGoods { goods, units },
                3 => Call::TransferGoods { goods, to, units },
                4 => Call::Present { goods, units },
                5 => Call::Fulfil { redemption },
                6 => Call::Cancel { redemption },
                7 => Call::Refund { goods, units },
                8 => {
                    let seller = s.goods.get(&goods).map_or(to, |g| g.issuer);
                    let call = Call::Redeem {
                        goods,
                        units,
                        seller,
                    };
                    let (number, last) = (rng.below(3), s.height + rng.below(12));
                    done[kind] += u32::from(send_as(&mut s, from, number, last, call).is_ok());
                    continue;
                }
                _ => {
                    mine(&mut s, 1);
                    continue;
                }
            };
            done[kind] += u32::from(send(&mut s, from, call).is_ok());
        }
    }
    assert!(done.iter().all(|&n| n > 20), "barely exercised: {done:?}");
}
