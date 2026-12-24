//! What the Android app calls. Every call returns milliseconds, or -1 if it failed.

use orchard::{
    bundle::{BatchValidator, TxVersion},
    circuit::ProvingKey,
    tree::MerklePath,
    Anchor, Note,
};
use orchard_trial::*;
use std::{ffi::c_void, sync::OnceLock, time::Instant};

struct Ready {
    pk: ProvingKey,
    coins: [(Note, MerklePath); 1],
    anchor: Anchor,
}

static READY: OnceLock<Ready> = OnceLock::new();

/// Builds the proving key and a coin to spend. Only the key is timed.
pub fn prepare() -> i64 {
    let start = Instant::now();
    let pk = ProvingKey::build(VERSION.circuit_version());
    let ms = start.elapsed().as_millis() as i64;
    let alice = key(1);
    let coin = receive(&reward(&pk, address(&alice), 1000, rand::rng()), &alice)[0];
    let (anchor, mut paths) = tree(&[coin]);
    let coins = [(coin, paths.remove(0))];
    match READY.set(Ready { pk, coins, anchor }) {
        Ok(()) => ms,
        Err(_) => -1,
    }
}

/// Makes one payment on this many cores, then checks it.
pub fn payment(cores: usize) -> i64 {
    let Some(r) = READY.get() else { return -1 };
    let Ok(pool) = rayon::ThreadPoolBuilder::new().num_threads(cores).build() else {
        return -1;
    };
    let start = Instant::now();
    let p = pool.install(|| {
        let order = Order {
            to: address(&key(2)),
            value: 600,
            fee: 1,
        };
        pay(&r.pk, &key(1), &r.coins, r.anchor, order, rand::rng())
    });
    let ms = start.elapsed().as_millis() as i64;

    let vk = r.pk.verifying_key();
    let mut batch = BatchValidator::new(&vk);
    let msg = message(p.commitment(TxVersion::V6).unwrap().into());
    if batch.add_bundle(&p, msg).is_ok() && batch.validate(rand::rng()) {
        ms
    } else {
        -1
    }
}

#[no_mangle]
pub extern "system" fn Java_org_iani_orchardtrial_Main_prepare(
    _: *mut c_void,
    _: *mut c_void,
) -> i64 {
    prepare()
}

#[no_mangle]
pub extern "system" fn Java_org_iani_orchardtrial_Main_payment(
    _: *mut c_void,
    _: *mut c_void,
    cores: i32,
) -> i64 {
    payment(cores.max(1) as usize)
}

#[test]
fn makes_a_valid_payment() {
    assert_eq!(payment(1), -1, "nothing is prepared yet");
    assert!(prepare() > 0);
    assert!(payment(1) > 0);
    assert!(payment(2) > 0);
}
