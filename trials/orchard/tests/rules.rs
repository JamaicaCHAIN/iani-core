//! What a node may and may not accept.
use orchard::{
    bundle::{BatchValidator, TxVersion},
    circuit::{ProvingKey, VerifyingKey},
};
use orchard_trial::*;

fn valid(vk: &VerifyingKey, p: &Payment) -> bool {
    let mut b = BatchValidator::new(vk);
    let msg = message(p.commitment(TxVersion::V6).unwrap().into());
    b.add_bundle(p, msg).is_ok() && b.validate(rand::rng())
}

#[test]
fn payment_works_and_tampering_fails() {
    let pk = ProvingKey::build(VERSION.circuit_version());
    let vk = pk.verifying_key();
    let (alice, bob, eve) = (key(1), key(2), key(3));

    let r = reward(&pk, address(&alice), 1000, rand::rng());
    assert_eq!(*r.value_balance(), -1000, "reward amount is public");
    assert!(valid(&vk, &r));
    let coin = receive(&r, &alice)[0];
    let (anchor, paths) = tree(&[coin]);
    let coins = [(coin, paths[0].clone())];
    let pay_bob = || {
        pay(
            &pk,
            &alice,
            &coins,
            anchor,
            Order {
                to: address(&bob),
                value: 600,
                fee: 1,
            },
            rand::rng(),
        )
    };
    let p = pay_bob();
    assert!(valid(&vk, &p));
    assert_eq!(*p.value_balance(), 1, "only the fee is public");

    // Each side finds its own coin and a stranger finds nothing.
    let sums = |k| {
        receive(&p, k)
            .iter()
            .map(|n| n.value().inner())
            .collect::<Vec<_>>()
    };
    assert_eq!(sums(&bob), [600]);
    assert_eq!(sums(&alice), [399]);
    assert!(sums(&eve).is_empty());

    // Spending the coin twice gives the same marker, so a node can refuse the second.
    let q = pay_bob();
    let marks = |p: &Payment| {
        p.actions()
            .iter()
            .map(|a| a.nullifier().to_bytes())
            .collect::<Vec<_>>()
    };
    assert_eq!(
        marks(&p).iter().filter(|m| marks(&q).contains(m)).count(),
        1
    );

    // The encoding round-trips, and no changed byte is accepted.
    let bytes = encode(&p);
    let back = decode(&bytes).unwrap();
    assert!(valid(&vk, &back));
    assert_eq!(encode(&back), bytes);
    let mut refused_when_read = 0;
    // Step 157 is coprime to the layout, so it lands in every field.
    let tries: Vec<_> = (0..bytes.len()).step_by(157).collect();
    for i in &tries {
        let mut bad = bytes.clone();
        bad[*i] ^= 1;
        match decode(&bad) {
            None => refused_when_read += 1,
            Some(b) => assert!(!valid(&vk, &b), "changed byte {i} was accepted"),
        }
    }
    // Claim a bigger fee than was paid: money from nothing.
    let mut bad = bytes.clone();
    bad[2] = 200;
    assert!(!valid(&vk, &decode(&bad).unwrap()));
    // Too short, too long.
    assert!(decode(&bytes[..bytes.len() - 1]).is_none());
    assert!(decode(&[&bytes[..], &[0]].concat()).is_none());
    println!(
        "{} altered copies refused, {refused_when_read} of them on reading",
        tries.len()
    );
}
