//! The Rust rules must match `tools/reference.py` exactly.

use jamaica_rules::{asert, emission, JMC};
use primitive_types::U256;

fn hex(s: &str) -> U256 {
    U256::from_str_radix(s, 16).unwrap()
}

#[test]
fn emission_matches_reference() {
    let csv = include_str!("../../../vectors/emission.csv");
    for line in csv.lines().skip(1) {
        let v: Vec<u128> = line.split(',').map(|x| x.parse().unwrap()).collect();
        let height = v[0] as u64;
        assert_eq!(emission::subsidy(height), v[1], "subsidy at {height}");
        assert_eq!(emission::issued_through(height), v[2], "issued at {height}");
    }
}

#[test]
fn supply_ends_below_the_ceiling() {
    let end = emission::issued_through(u64::MAX);
    assert_eq!(end, 99_460_012_469_979_200);
    assert!(end < emission::MAX_SUPPLY);
    assert_eq!(emission::MAX_SUPPLY, 1_000_000_000 * JMC);
    assert_eq!(emission::subsidy(u64::MAX), 0);
}

#[test]
fn difficulty_matches_reference() {
    let csv = include_str!("../../../vectors/difficulty.csv");
    let mut rows = 0;
    for line in csv.lines().skip(1) {
        let v: Vec<&str> = line.split(',').collect();
        let p = asert::Params {
            spacing: 120,
            half_life: v[3].parse().unwrap(),
            max_target: U256::MAX >> 2,
        };
        let anchor_time = 1_798_000_000;
        let parent_time = anchor_time + v[2].parse::<u64>().unwrap();
        let got = asert::next_target(
            &p,
            hex(v[0]),
            anchor_time,
            parent_time,
            v[1].parse().unwrap(),
        );
        assert_eq!(got, hex(v[4]), "{line}");
        rows += 1;
    }
    assert!(rows > 500);
}

#[test]
fn extreme_times_do_not_panic() {
    let p = asert::Params {
        spacing: 120,
        half_life: 43_200,
        max_target: U256::MAX >> 2,
    };
    let anchor = U256::MAX >> 3;
    assert_eq!(asert::next_target(&p, anchor, 0, u64::MAX, 0), p.max_target);
    assert_eq!(
        asert::next_target(&p, anchor, u64::MAX, 0, u64::MAX),
        U256::one()
    );
}

#[test]
fn work_counts_expected_hashes() {
    assert_eq!(asert::work(U256::MAX), U256::one());
    assert_eq!(asert::work(U256::MAX >> 3), U256::from(8));
    assert_eq!(asert::work(U256::zero()), U256::MAX);
}
