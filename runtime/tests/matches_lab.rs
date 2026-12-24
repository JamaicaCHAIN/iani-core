//! Runs the same random transactions through the node's runtime and the lab
//! ledger. Both must accept and refuse the same calls and end every block with
//! the same books.

use codec::Encode;
use frame_support::{assert_noop, traits::fungible::Inspect};
use jamaica_rules::{
    goods::Listing,
    ledger::{Call, Params, State, Tx},
};
use jamaica_runtime::{
    AccountId, Balances, Executive, Goods, Hash, Header, Mining, Runtime, RuntimeCall,
    RuntimeGenesisConfig, RuntimeOrigin, SignedPayload, System, TxExtension, UncheckedExtrinsic,
};
use sp_consensus_pow::POW_ENGINE_ID;
use sp_core::{sr25519::Pair, Pair as _, U256};
use sp_runtime::{
    generic::Era,
    traits::{Dispatchable, Header as _},
    BuildStorage, Digest, DigestItem, MultiAddress, MultiSignature,
};

const CHAIN: [u8; 32] = [7; 32];
const P: Params = Params {
    maturity: 3,
    redemption_window: 5,
};

fn network() -> sp_io::TestExternalities {
    let mut genesis = RuntimeGenesisConfig::default();
    genesis.mining.rules = pallet_jamaica_mining::Rules {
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
    use pallet_jamaica_goods::Call as G;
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
    };
    RuntimeCall::Goods(call)
}

/// Runs a transaction on both. Returns whether they accepted it.
fn both(lab: &mut State, from: &Pair, call: Call) -> bool {
    let who: [u8; 32] = id(from).into();
    let before = pallet_jamaica_mining::Fees::<Runtime>::get();
    let result = Executive::apply_extrinsic(sign(from, for_node(&call)));
    let fee = pallet_jamaica_mining::Fees::<Runtime>::get() - before;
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
                pallet_jamaica_goods::Holdings::<Runtime>::get(goods, &who),
                lab.units(*goods, &key)
            );
        }
    }
    assert_eq!(
        pallet_jamaica_goods::NextGoods::<Runtime>::get(),
        lab.next_goods
    );
    for (goods, expected) in &lab.goods {
        let stored = pallet_jamaica_goods::Goods::<Runtime>::get(goods).unwrap();
        assert_eq!(stored.encode(), expected.encode());
    }
    assert_eq!(
        pallet_jamaica_goods::Redemptions::<Runtime>::iter().count(),
        lab.redemptions.len()
    );
    for (redemption, expected) in &lab.redemptions {
        let stored = pallet_jamaica_goods::Redemptions::<Runtime>::get(redemption).unwrap();
        assert_eq!(stored.encode(), expected.encode());
    }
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
    let kind = dice.roll(12);
    let person = |who: &[u8; 32]| people.iter().position(|p| id(p) == (*who).into()).unwrap();

    if dice.roll(4) > 0 {
        let pick = dice.roll(1 << 32) as usize;
        if matches!(kind, 5..=7 | 11) && !lab.holdings.is_empty() {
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
            price: 1 + u128::from(dice.roll(500_000)),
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
        _ => Call::Refund { goods, units },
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
                    let ok = both(&mut lab, &people[from], call);
                    seen.entry(kind).or_default()[usize::from(!ok)] += 1;
                }
                Executive::finalize_block();
                compare(&lab, &people);
            }
        });
    }
    println!("{seen:?}");
    assert_eq!(seen.len(), 8);
    for (kind, [accepted, refused]) in seen {
        assert!(accepted >= 20 && refused >= 20, "{kind} is barely tested");
    }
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
