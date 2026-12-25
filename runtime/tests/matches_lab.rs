//! Runs the same random transactions through the node's runtime and the lab
//! ledger. Both must accept and refuse the same calls and end every block with
//! the same books.

use codec::Encode;
use frame_support::{
    assert_noop,
    traits::{fungible::Inspect, Get},
};
use iani_rules::{
    goods::{Listing, Order},
    ledger::{Call, Params, State, Tx},
};
use iani_runtime::{
    AccountId, Balances, Executive, Goods, Hash, Header, Mining, RedeemFee, Runtime, RuntimeCall,
    RuntimeGenesisConfig, RuntimeOrigin, SignedPayload, System, TxExtension, UncheckedExtrinsic,
};
use sp_consensus_pow::POW_ENGINE_ID;
use sp_core::{sr25519::Pair, Pair as _, U256};
use sp_runtime::{
    generic::Era,
    traits::{Dispatchable, Header as _},
    transaction_validity::InvalidTransaction,
    BuildStorage, Digest, DigestItem, MultiAddress, MultiSignature,
};

const CHAIN: [u8; 32] = [7; 32];
const P: Params = Params {
    maturity: 3,
    redemption_window: 5,
};

fn network() -> sp_io::TestExternalities {
    let mut genesis = RuntimeGenesisConfig::default();
    genesis.mining.rules = pallet_iani_mining::Rules {
        spacing: 10,
        half_life: 600,
        first_target: U256::MAX >> 8,
        maturity: P.maturity as u32,
    };
    genesis.goods.redemption_window = P.redemption_window;
    genesis.build_storage().unwrap().into()
}

fn person(n: u8) -> Pair {
    Pair::from_seed(&[n; 32])
}

fn id(pair: &Pair) -> AccountId {
    pair.public().into()
}

fn open_block(height: u32, digest: Digest) {
    Executive::initialize_block(&Header::new(
        height,
        Hash::zero(),
        Hash::zero(),
        System::block_hash(height - 1),
        digest,
    ));
    let now = 1_800_000_000_000 + u64::from(height) * 10_000;
    let time = RuntimeCall::Timestamp(pallet_timestamp::Call::set { now });
    Executive::apply_extrinsic(UncheckedExtrinsic::new_bare(time))
        .unwrap()
        .unwrap();
}

fn mined_by(who: &AccountId) -> Digest {
    Digest {
        logs: vec![DigestItem::PreRuntime(POW_ENGINE_ID, who.encode())],
    }
}

fn sign(from: &Pair, call: RuntimeCall) -> UncheckedExtrinsic {
    let extension: TxExtension = (
        frame_system::AuthorizeCall::new(),
        frame_system::CheckNonZeroSender::new(),
        frame_system::CheckSpecVersion::new(),
        frame_system::CheckTxVersion::new(),
        frame_system::CheckGenesis::new(),
        frame_system::CheckEra::from(Era::Immortal),
        frame_system::CheckNonce::from(System::account_nonce(id(from))),
        frame_system::CheckWeight::new(),
        pallet_transaction_payment::ChargeTransactionPayment::from(0),
    );
    let payload = SignedPayload::new(call.clone(), extension.clone()).unwrap();
    let signature = MultiSignature::Sr25519(payload.using_encoded(|bytes| from.sign(bytes)));
    UncheckedExtrinsic::new_signed(call, MultiAddress::Id(id(from)), signature, extension)
}

fn for_node(call: &Call) -> RuntimeCall {
    use pallet_iani_goods::Call as G;
    let call = match call.clone() {
        Call::Transfer { to, amount } => {
            return RuntimeCall::Balances(pallet_balances::Call::transfer_allow_death {
                dest: MultiAddress::Id(to.into()),
                value: amount,
            })
        }
        Call::CreateGoods(listing) => G::list { listing },
        Call::BuyGoods { goods, units } => G::buy { goods, units },
        Call::TransferGoods { goods, to, units } => G::send {
            goods,
            to: to.into(),
            units,
        },
        Call::Present { goods, units } => G::present { goods, units },
        Call::Fulfil { redemption } => G::fulfil { redemption },
        Call::Cancel { redemption } => G::cancel { redemption },
        Call::Refund { goods, units } => G::refund { goods, units },
        Call::Redeem { .. } => unreachable!("sent by `both_redeem`"),
    };
    RuntimeCall::Goods(call)
}

fn order(
    holder: &Pair,
    seller: &Pair,
    goods: u64,
    units: u64,
    number: u64,
    last_block: u64,
) -> Order<AccountId> {
    Order {
        goods,
        units,
        holder: id(holder),
        seller: id(seller),
        number,
        last_block,
    }
}

/// An order as a seller's phone sends it: signed by the holder, by nobody else.
fn redeem(order: Order<AccountId>, by: &Pair) -> UncheckedExtrinsic {
    let message = order.message(System::block_hash(0).as_ref());
    let signature = MultiSignature::Sr25519(by.sign(&message));
    let extension: TxExtension = (
        frame_system::AuthorizeCall::new(),
        frame_system::CheckNonZeroSender::new(),
        frame_system::CheckSpecVersion::new(),
        frame_system::CheckTxVersion::new(),
        frame_system::CheckGenesis::new(),
        frame_system::CheckEra::from(Era::Immortal),
        frame_system::CheckNonce::from(0),
        frame_system::CheckWeight::new(),
        pallet_transaction_payment::ChargeTransactionPayment::from(0),
    );
    let call = pallet_iani_goods::Call::redeem { order, signature };
    UncheckedExtrinsic::new_transaction(RuntimeCall::Goods(call), extension)
}

/// Runs an order on both. The node never lets a bad one into a block, so there
/// is no fee for trying.
fn both_redeem(lab: &mut State, holder: &Pair, order: Order<AccountId>) -> bool {
    let fee = RedeemFee::get();
    let tx = Tx {
        chain: CHAIN,
        from: id(holder).into(),
        nonce: order.number,
        fee,
        valid_until: order.last_block,
        call: Call::Redeem {
            goods: order.goods,
            units: order.units,
            seller: order.seller.clone().into(),
        },
    };
    let before = pallet_iani_mining::Fees::<Runtime>::get();
    let result = Executive::apply_extrinsic(redeem(order, holder));
    let paid = pallet_iani_mining::Fees::<Runtime>::get() - before;
    let lab_outcome = lab.apply_tx(&P, &CHAIN, &tx);
    assert_eq!(
        result.is_ok(),
        lab_outcome.is_ok(),
        "{:?}: node {result:?}, lab {lab_outcome:?}",
        tx.call
    );
    if let Ok(outcome) = result {
        outcome.expect("an order that gets into a block always works");
        assert_eq!(paid, fee);
        lab.immature.get_mut(&(lab.height + P.maturity)).unwrap().1 += fee;
        true
    } else {
        assert_eq!(paid, 0);
        false
    }
}

/// Runs a transaction on both. Returns whether they accepted it.
fn both(lab: &mut State, from: &Pair, call: Call) -> bool {
    let who: [u8; 32] = id(from).into();
    let before = pallet_iani_mining::Fees::<Runtime>::get();
    let result = Executive::apply_extrinsic(sign(from, for_node(&call)));
    let fee = pallet_iani_mining::Fees::<Runtime>::get() - before;
    let Ok(outcome) = result else {
        assert_eq!(fee, 0, "a transaction kept out of the block cost something");
        return false;
    };

    let tx = Tx {
        chain: CHAIN,
        from: who,
        nonce: lab.nonce(&who),
        fee,
        valid_until: u64::MAX,
        call,
    };
    let lab_outcome = lab.apply_tx(&P, &CHAIN, &tx);
    assert_eq!(
        outcome.is_ok(),
        lab_outcome.is_ok(),
        "{:?}: node {outcome:?}, lab {lab_outcome:?}",
        tx.call
    );
    if outcome.is_err() {
        // The one intended difference: the node still charges for this.
        let account = lab.accounts.get_mut(&who).unwrap();
        account.free -= fee;
        account.nonce += 1;
    }
    lab.immature.get_mut(&(lab.height + P.maturity)).unwrap().1 += fee;
    outcome.is_ok()
}

fn compare(lab: &State, people: &[Pair]) {
    lab.audit().unwrap();
    assert_eq!(Balances::total_issuance(), lab.issued);
    for who in people.iter().map(id) {
        let key: [u8; 32] = who.clone().into();
        assert_eq!(Balances::balance(&who), lab.free(&key));
        assert_eq!(u64::from(System::account_nonce(&who)), lab.nonce(&key));
        for goods in lab.goods.keys() {
            assert_eq!(
                pallet_iani_goods::Holdings::<Runtime>::get(goods, &who),
                lab.units(*goods, &key)
            );
        }
    }
    assert_eq!(
        pallet_iani_goods::NextGoods::<Runtime>::get(),
        lab.next_goods
    );
    for (goods, expected) in &lab.goods {
        let stored = pallet_iani_goods::Goods::<Runtime>::get(goods).unwrap();
        assert_eq!(stored.encode(), expected.encode());
    }
    assert_eq!(
        pallet_iani_goods::Redemptions::<Runtime>::iter().count(),
        lab.redemptions.len()
    );
    for (redemption, expected) in &lab.redemptions {
        let stored = pallet_iani_goods::Redemptions::<Runtime>::get(redemption).unwrap();
        assert_eq!(stored.encode(), expected.encode());
    }
    assert_eq!(
        pallet_iani_goods::UsedOrders::<Runtime>::iter().count(),
        lab.used_orders.len()
    );
    let locked: u128 = lab.goods.values().map(|g| g.escrow).sum();
    assert_eq!(Balances::balance(&Goods::escrow()), locked);
    let (owed, held) = Mining::unpaid();
    assert_eq!(owed, held);
    assert_eq!(owed, lab.immature.values().map(|(_, v)| v).sum::<u128>());
}

struct Dice(u64);

impl Dice {
    fn roll(&mut self, sides: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 % sides
    }
}

/// A random call and who makes it. Usually something that could work, since
/// blind guesses nearly always fail and would test little.
fn random_step(dice: &mut Dice, lab: &State, people: &[Pair]) -> (usize, Call) {
    let mut from = dice.roll(people.len() as u64) as usize;
    let to = id(&people[dice.roll(people.len() as u64) as usize]).into();
    let mut goods = lab.next_goods.saturating_sub(dice.roll(4));
    let mut units = dice.roll(4);
    let mut redemption = lab.next_redemption.saturating_sub(dice.roll(4));
    let kind = dice.roll(14);
    let person = |who: &[u8; 32]| people.iter().position(|p| id(p) == (*who).into()).unwrap();

    if dice.roll(4) > 0 {
        let pick = dice.roll(1 << 32) as usize;
        if matches!(kind, 5..=7 | 11..) && !lab.holdings.is_empty() {
            let ((held, who), n) = lab.holdings.iter().nth(pick % lab.holdings.len()).unwrap();
            (goods, from, units) = (*held, person(who), 1 + dice.roll(*n));
        }
        if matches!(kind, 8..=10) && !lab.redemptions.is_empty() {
            let (key, r) = lab
                .redemptions
                .iter()
                .nth(pick % lab.redemptions.len())
                .unwrap();
            redemption = *key;
            let holder_asks = kind == 10 && dice.roll(2) == 0;
            from = person(if holder_asks {
                &r.holder
            } else {
                &lab.goods[&r.goods].issuer
            });
        }
    }

    let call = match kind {
        0 => Call::Transfer {
            to,
            amount: 1 + u128::from(dice.roll(60_000_000)),
        },
        1 => Call::CreateGoods(Listing {
            symbol: b"JERK".to_vec(),
            redeems_for: b"One quarter jerk chicken".to_vec(),
            price: 1 + u128::from(dice.roll(2_000_000)),
            // Sometimes over the limit of 5,000.
            upfront_bps: dice.roll(5_500) as u16,
            max_units: dice.roll(12),
            expires_at: lab.height + dice.roll(40),
        }),
        2..=4 => Call::BuyGoods { goods, units },
        5 => Call::TransferGoods { goods, to, units },
        6 | 7 => Call::Present { goods, units },
        8 | 9 => Call::Fulfil { redemption },
        10 => Call::Cancel { redemption },
        11 => Call::Refund { goods, units },
        _ => Call::Redeem {
            goods,
            units,
            seller: lab.goods.get(&goods).map_or(to, |g| g.issuer),
        },
    };
    (from, call)
}

#[test]
fn random_transactions_give_the_same_books() {
    let people: Vec<Pair> = (1..=4).map(person).collect();
    // How often each kind of call went through, and was refused.
    let mut seen = std::collections::BTreeMap::<String, [u32; 2]>::new();
    for seed in 1..=4 {
        let mut dice = Dice(seed * 0x9e37_79b9);
        let mut lab = State::default();
        network().execute_with(|| {
            for height in 1..=250u32 {
                let miner = id(&people[height as usize % people.len()]);
                open_block(height, mined_by(&miner));
                lab.apply_block(&P, &CHAIN, miner.into(), []).unwrap();
                for _ in 0..dice.roll(8) {
                    let (from, call) = random_step(&mut dice, &lab, &people);
                    let kind = format!("{call:?}");
                    let kind = kind.split([' ', '(']).next().unwrap().to_string();
                    let ok = if let Call::Redeem {
                        goods,
                        units,
                        seller,
                    } = call
                    {
                        let seller = people.iter().find(|p| id(p) == seller.into()).unwrap();
                        let (number, last) = (dice.roll(3), lab.height + dice.roll(12));
                        let order = order(&people[from], seller, goods, units, number, last);
                        both_redeem(&mut lab, &people[from], order)
                    } else {
                        both(&mut lab, &people[from], call)
                    };
                    seen.entry(kind).or_default()[usize::from(!ok)] += 1;
                }
                Executive::finalize_block();
                compare(&lab, &people);
            }
        });
    }
    println!("{seen:?}");
    assert_eq!(seen.len(), 9);
    for (kind, [accepted, refused]) in seen {
        assert!(accepted >= 20 && refused >= 20, "{kind} is barely tested");
    }
}

#[test]
fn an_order_works_once_for_whoever_signed_it() {
    network().execute_with(|| {
        let [cook, ann, bob] = [1, 2, 3].map(person);
        for height in 1..=40 {
            open_block(
                height,
                mined_by(&id(if height % 2 == 0 { &cook } else { &ann })),
            );
            if height < 40 {
                Executive::finalize_block();
            }
        }
        let go = |from: &Pair, call| {
            Executive::apply_extrinsic(sign(from, RuntimeCall::Goods(call)))
                .unwrap()
                .unwrap()
        };
        let listing = Listing {
            symbol: b"JERK".to_vec(),
            redeems_for: b"One quarter jerk chicken".to_vec(),
            price: 2_000_000,
            upfront_bps: 0,
            max_units: 5,
            expires_at: 100,
        };
        go(&cook, pallet_iani_goods::Call::list { listing });
        go(&ann, pallet_iani_goods::Call::buy { goods: 0, units: 3 });

        // A wallet can work out the fee and the size in advance.
        let good = order(&ann, &cook, 0, 1, 7, 50);
        let bytes = redeem(good.clone(), &ann).encoded_size() as u32;
        assert_eq!(bytes, iani_runtime::REDEEM_BYTES);

        let refused = |tx: UncheckedExtrinsic, why: pallet_iani_goods::Error<Runtime>| {
            let sp_runtime::DispatchError::Module(module) = why.into() else {
                unreachable!()
            };
            let code = InvalidTransaction::Custom(module.error[0]);
            assert_eq!(Executive::apply_extrinsic(tx), Err(code.into()));
        };
        use pallet_iani_goods::Error as E;
        refused(redeem(good.clone(), &bob), E::BadSignature);
        refused(redeem(good.clone(), &cook), E::BadSignature);
        let mut more = redeem(good.clone(), &ann);
        if let RuntimeCall::Goods(pallet_iani_goods::Call::redeem { order, .. }) =
            &mut more.function
        {
            order.units = 2;
        }
        refused(more, E::BadSignature);

        let (cook_had, ann_had) = (Balances::balance(&id(&cook)), Balances::balance(&id(&ann)));
        Executive::apply_extrinsic(redeem(good.clone(), &ann))
            .unwrap()
            .unwrap();
        assert_eq!(Balances::balance(&id(&ann)), ann_had);
        assert_eq!(
            Balances::balance(&id(&cook)),
            cook_had + 2_000_000 - RedeemFee::get()
        );
        refused(redeem(good, &ann), E::OrderUsed);
        assert_eq!(pallet_iani_goods::Holdings::<Runtime>::get(0, id(&ann)), 2);
    });
}

#[test]
fn nobody_can_reach_the_dangerous_calls() {
    network().execute_with(|| {
        let who = id(&person(1));
        open_block(1, mined_by(&who));
        let calls = [
            RuntimeCall::System(frame_system::Call::set_code { code: vec![1] }),
            RuntimeCall::System(frame_system::Call::remark { remark: vec![1] }),
            RuntimeCall::Balances(pallet_balances::Call::force_transfer {
                source: MultiAddress::Id(who.clone()),
                dest: MultiAddress::Id(id(&person(2))),
                value: 1,
            }),
            RuntimeCall::Balances(pallet_balances::Call::force_set_balance {
                who: MultiAddress::Id(who.clone()),
                new_free: 1,
            }),
        ];
        for call in calls {
            assert_noop!(
                call.dispatch(RuntimeOrigin::signed(who.clone())),
                frame_system::Error::<Runtime>::CallFiltered
            );
        }
    });
}

#[test]
#[should_panic(expected = "every block names the account that mined it")]
fn a_block_without_a_miner_is_invalid() {
    network().execute_with(|| {
        open_block(1, Digest::default());
        Executive::finalize_block();
    });
}
