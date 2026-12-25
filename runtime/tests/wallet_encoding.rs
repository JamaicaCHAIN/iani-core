//! LIGNUM encodes transactions, storage keys and records by hand in
//! TypeScript. This writes down what the runtime expects, and `wallet/tests`
//! must produce the same bytes. After a deliberate change, regenerate with:
//!
//! UPDATE=1 cargo test --release -p iani-runtime --test wallet_encoding

use codec::Encode;
use frame_support::traits::Get;
use iani_rules::goods::{Goods, Listing, Order, Redemption};
use iani_runtime::{
    AccountId, Hash, RedeemFee, Runtime, RuntimeCall, RuntimeEvent, SignedPayload, TxExtension,
    UncheckedExtrinsic, VERSION,
};
use pallet_iani_goods::{Call, Event};
use serde_json::{json, Value};
use sp_core::{ed25519::Pair, Pair as _};
use sp_runtime::{generic::Era, DispatchError, MultiAddress, MultiSignature};

const PATH: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../wallet/tests/encoding.json");
const PHRASE: &str = "bottom drive obey lake curtain smoke basket hold race lonely fit walk";
const GENESIS: [u8; 32] = [7; 32];
const BORN: [u8; 32] = [9; 32];

fn hex(value: impl Encode) -> String {
    sp_core::bytes::to_hex(&value.encode(), false)
}

fn raw(bytes: Vec<u8>) -> String {
    sp_core::bytes::to_hex(&bytes, false)
}

fn listing(redeems_for: &str) -> Listing {
    Listing {
        symbol: b"JERK".to_vec(),
        redeems_for: redeems_for.as_bytes().to_vec(),
        price: 200_000_001,
        upfront_bps: 2_500,
        max_units: 40,
        expires_at: 9_000,
    }
}

fn signed(key: &Pair, call: RuntimeCall, height: u64, nonce: u32) -> String {
    let extension: TxExtension = (
        frame_system::AuthorizeCall::new(),
        frame_system::CheckNonZeroSender::new(),
        frame_system::CheckSpecVersion::new(),
        frame_system::CheckTxVersion::new(),
        frame_system::CheckGenesis::new(),
        frame_system::CheckEra::from(Era::mortal(64, height)),
        frame_system::CheckNonce::from(nonce),
        frame_system::CheckWeight::new(),
        pallet_transaction_payment::ChargeTransactionPayment::from(0),
    );
    let implied = (
        (),
        (),
        VERSION.spec_version,
        VERSION.transaction_version,
        Hash::from(GENESIS),
        Hash::from(BORN),
        (),
        (),
        (),
    );
    let payload = SignedPayload::from_raw(call.clone(), extension.clone(), implied);
    let signature = MultiSignature::Ed25519(payload.using_encoded(|bytes| key.sign(bytes)));
    let who: AccountId = key.public().into();
    hex(UncheckedExtrinsic::new_signed(
        call,
        MultiAddress::Id(who),
        signature,
        extension,
    ))
}

fn transactions(key: &Pair, other: &AccountId) -> Value {
    let goods = |call| RuntimeCall::Goods(call);
    let long = "é".repeat(48);
    let calls = [
        (
            "pay",
            RuntimeCall::Balances(pallet_balances::Call::transfer_keep_alive {
                dest: MultiAddress::Id(other.clone()),
                value: 150_000_000,
            }),
        ),
        (
            "payLots",
            RuntimeCall::Balances(pallet_balances::Call::transfer_keep_alive {
                dest: MultiAddress::Id(other.clone()),
                value: 99_460_012_469_979_200,
            }),
        ),
        (
            "list",
            goods(Call::list {
                listing: listing("One quarter jerk chicken"),
            }),
        ),
        // Long enough that the hash of the payload is signed instead.
        (
            "listLong",
            goods(Call::list {
                listing: listing(&long),
            }),
        ),
        ("buy", goods(Call::buy { goods: 3, units: 2 })),
        (
            "send",
            goods(Call::send {
                goods: 3,
                to: other.clone(),
                units: 1,
            }),
        ),
        ("present", goods(Call::present { goods: 3, units: 1 })),
        ("fulfil", goods(Call::fulfil { redemption: 300 })),
        ("cancel", goods(Call::cancel { redemption: 300 })),
        ("refund", goods(Call::refund { goods: 3, units: 1 })),
    ];
    // Each at its own height and counter, to cover their encodings too.
    let all = calls.into_iter().enumerate().map(|(i, (name, call))| {
        let (height, nonce) = (i as u64 * 1_003, i as u32 * 40);
        let bytes = signed(key, call, height, nonce);
        json!({ "name": name, "birth": height, "nonce": nonce, "extrinsic": bytes })
    });
    all.collect()
}

/// An order the holder signs, and the unsigned transaction that carries it.
fn order(key: &Pair, seller: &AccountId) -> Value {
    let order = Order {
        goods: 3,
        units: 2,
        holder: AccountId::from(key.public()),
        seller: seller.clone(),
        number: 0x0123_4567_89ab_cdef,
        last_block: 1_010,
    };
    let message = order.message(&GENESIS);
    let signature = MultiSignature::Ed25519(key.sign(&message));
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
    let call = RuntimeCall::Goods(Call::redeem { order, signature });
    json!({
        "message": raw(message),
        "extrinsic": hex(UncheckedExtrinsic::new_transaction(call, extension)),
        "fee": sp_io::TestExternalities::default().execute_with(RedeemFee::get).to_string(),
    })
}

fn storage(who: &AccountId) -> Value {
    use pallet_iani_goods as goods;
    json!({
        "account": raw(frame_system::Account::<Runtime>::hashed_key_for(who)),
        "events": raw([&b"System"[..], b"Events"].map(sp_io::hashing::twox_128).concat()),
        "rules": raw(pallet_iani_mining::NetworkRules::<Runtime>::hashed_key().to_vec()),
        "window": raw(goods::RedemptionWindow::<Runtime>::hashed_key().to_vec()),
        "nextGoods": raw(goods::NextGoods::<Runtime>::hashed_key().to_vec()),
        "goods3": raw(goods::Goods::<Runtime>::hashed_key_for(3)),
        "holding3": raw(goods::Holdings::<Runtime>::hashed_key_for(3, who)),
        "orders": raw([&b"Goods"[..], b"Redemptions"].map(sp_io::hashing::twox_128).concat()),
    })
}

fn records(who: &AccountId) -> Value {
    let goods = Goods {
        issuer: who.clone(),
        listing: listing("One quarter jerk chicken"),
        sold: 5,
        redeemed: 2,
        refunded: 1,
        escrow: 300_000_002,
    };
    let order = Redemption {
        goods: 3,
        holder: who.clone(),
        units: 2,
        opened_at: 77,
    };
    json!({
        "goods": hex(&goods),
        "lockedPerUnit": goods.listing.escrow_per_unit().to_string(),
        "order": hex(order),
    })
}

/// One of every event the goods flow can leave in a block, then the result.
fn events(who: &AccountId) -> Value {
    use frame_system::{DispatchEventInfo, EventRecord, Phase};
    let who = || who.clone();
    let info = DispatchEventInfo {
        weight: frame_support::weights::Weight::from_parts(1_234_567, 3_593),
        ..Default::default()
    };
    let fee = |actual_fee| {
        RuntimeEvent::TransactionPayment(pallet_transaction_payment::Event::TransactionFeePaid {
            who: who(),
            actual_fee,
            tip: 0,
        })
    };
    let failed = |dispatch_error| {
        RuntimeEvent::System(frame_system::Event::ExtrinsicFailed {
            dispatch_error,
            dispatch_info: info,
        })
    };
    let worked = || {
        RuntimeEvent::System(frame_system::Event::ExtrinsicSuccess {
            dispatch_info: info,
        })
    };
    use pallet_balances::Event as B;
    let busy: Vec<RuntimeEvent> = vec![
        frame_system::Event::NewAccount { account: who() }.into(),
        frame_system::Event::KilledAccount { account: who() }.into(),
        B::Endowed {
            account: who(),
            free_balance: 1,
        }
        .into(),
        B::DustLost {
            account: who(),
            amount: 1,
        }
        .into(),
        B::Transfer {
            from: who(),
            to: who(),
            amount: 1,
        }
        .into(),
        B::Deposit {
            who: who(),
            amount: 1,
        }
        .into(),
        B::Withdraw {
            who: who(),
            amount: 1,
        }
        .into(),
        B::Minted {
            who: who(),
            amount: 1,
        }
        .into(),
        B::MintedCredit { amount: 1 }.into(),
        B::Burned {
            who: who(),
            amount: 1,
        }
        .into(),
        B::BurnedDebt { amount: 1 }.into(),
        B::Issued { amount: 1 }.into(),
        B::Rescinded { amount: 1 }.into(),
        pallet_iani_mining::Event::Mined {
            miner: who(),
            subsidy: 1,
            fees: 1,
        }
        .into(),
        pallet_iani_mining::Event::Matured {
            miner: who(),
            amount: 1,
        }
        .into(),
        Event::Listed {
            goods: 1,
            seller: who(),
        }
        .into(),
        Event::Bought {
            goods: 1,
            buyer: who(),
            units: 1,
            cost: 1,
        }
        .into(),
        Event::Sent {
            goods: 1,
            from: who(),
            to: who(),
            units: 1,
        }
        .into(),
        Event::Presented {
            redemption: 1,
            goods: 1,
            holder: who(),
            units: 1,
        }
        .into(),
        Event::Fulfilled {
            redemption: 1,
            paid: 1,
        }
        .into(),
        Event::Cancelled { redemption: 1 }.into(),
        Event::Refunded {
            goods: 1,
            holder: who(),
            units: 1,
            repaid: 1,
        }
        .into(),
        Event::Redeemed {
            goods: 1,
            holder: who(),
            seller: who(),
            units: 1,
            number: 1,
            paid: 1,
            fee: 1,
        }
        .into(),
        fee(1_000),
        worked(),
    ];
    let refusal = |error: pallet_iani_goods::Error<Runtime>| DispatchError::from(error);
    let by_transaction: Vec<Vec<RuntimeEvent>> = vec![
        busy,
        vec![
            fee(2_000),
            failed(refusal(pallet_iani_goods::Error::SoldOut)),
        ],
        vec![
            fee(3_000),
            failed(DispatchError::Token(
                sp_runtime::TokenError::FundsUnavailable,
            )),
        ],
        vec![fee(4_000), failed(DispatchError::BadOrigin)],
        vec![fee(5_000), worked()],
    ];
    let mut all: Vec<EventRecord<RuntimeEvent, Hash>> = vec![EventRecord {
        phase: Phase::Initialization,
        event: pallet_iani_mining::Event::Matured {
            miner: who(),
            amount: 9,
        }
        .into(),
        topics: vec![],
    }];
    for (index, events) in by_transaction.into_iter().enumerate() {
        all.extend(events.into_iter().map(|event| EventRecord {
            phase: Phase::ApplyExtrinsic(index as u32),
            event,
            topics: vec![Hash::repeat_byte(1)],
        }));
    }
    hex(all).into()
}

#[test]
fn wallet_encodings_match_the_runtime() {
    let key = Pair::from_string(PHRASE, None).unwrap();
    let who: AccountId = key.public().into();
    let other = AccountId::from([5; 32]);
    let prefix: u16 = <Runtime as frame_system::Config>::SS58Prefix::get();
    let expected = json!({
        "about": "Written by runtime/tests/wallet_encoding.rs. Do not edit by hand.",
        "phrase": PHRASE,
        "address": sp_core::crypto::Ss58Codec::to_ss58check_with_version(&who, prefix.into()),
        "id": hex(&who),
        "genesis": hex(Hash::from(GENESIS)),
        "birthHash": hex(Hash::from(BORN)),
        "other": hex(&other),
        "spec": VERSION.spec_version,
        "transactions": transactions(&key, &other),
        "order": order(&key, &other),
        "storage": storage(&who),
        "records": records(&who),
        "events": events(&who),
    });
    if std::env::var_os("UPDATE").is_some() {
        let text = serde_json::to_string_pretty(&expected).unwrap() + "\n";
        std::fs::write(PATH, text).unwrap();
    }
    let committed: Value = serde_json::from_str(&std::fs::read_to_string(PATH).unwrap()).unwrap();
    assert_eq!(
        committed, expected,
        "wallet/tests/encoding.json is out of date"
    );
}
