//! orchard-trial prepare FILE COUNT | prove SPENDS [RUNS] | verify FILE
//! Set RAYON_NUM_THREADS to limit the cores used.
use orchard::{
    bundle::{BatchValidator, TxVersion},
    circuit::{ProvingKey, VerifyingKey},
};
use orchard_trial::*;
use rand::{rngs::StdRng, SeedableRng};
use std::time::Instant;

fn peak_mib() -> u64 {
    let s = std::fs::read_to_string("/proc/self/status").unwrap_or_default();
    s.lines()
        .find_map(|l| {
            l.strip_prefix("VmHWM:")?
                .trim()
                .strip_suffix("kB")?
                .trim()
                .parse::<u64>()
                .ok()
        })
        .unwrap_or(0)
        / 1024
}

fn time<T>(name: &str, runs: usize, mut f: impl FnMut() -> T) -> T {
    let mut t = vec![];
    let mut out = None;
    for _ in 0..runs {
        let s = Instant::now();
        out = Some(f());
        t.push(s.elapsed().as_secs_f64() * 1000.0);
    }
    t.sort_by(f64::total_cmp);
    println!(
        "{name}: median {:.1} ms, range {:.1}-{:.1}, n={runs}",
        t[runs / 2],
        t[0],
        t[runs - 1]
    );
    out.unwrap()
}

fn valid(vk: &VerifyingKey, ps: &[Payment]) -> bool {
    let mut b = BatchValidator::new(vk);
    for p in ps {
        let msg = message(p.commitment(TxVersion::V6).unwrap().into());
        if b.add_bundle(p, msg).is_err() {
            return false;
        }
    }
    b.validate(rand::rng())
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mut rng: StdRng = StdRng::from_rng(&mut rand::rng());
    let (alice, bob) = (key(1), key(2));
    match args[1].as_str() {
        "prove" => {
            let spends: usize = args[2].parse().unwrap();
            let runs = args.get(3).map_or(7, |n| n.parse().unwrap());
            println!("peak before keys: {} MiB", peak_mib());
            let pk = time("build proving key", 1, || {
                ProvingKey::build(VERSION.circuit_version())
            });
            println!("peak after keys: {} MiB", peak_mib());
            let notes: Vec<_> = (0..spends)
                .map(|_| receive(&reward(&pk, address(&alice), 1000, &mut rng), &alice)[0])
                .collect();
            let (anchor, paths) = tree(&notes);
            let coins: Vec<_> = notes.into_iter().zip(paths).collect();
            let p = time(
                &format!("make payment, {spends} coin(s) in, 2 out"),
                runs,
                || {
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
                        &mut rng,
                    )
                },
            );
            println!(
                "actions {}, bytes {}, peak {} MiB",
                p.actions().len(),
                encode(&p).len(),
                peak_mib()
            );
        }
        "prepare" => {
            let pk = ProvingKey::build(VERSION.circuit_version());
            let r = reward(&pk, address(&alice), 1000, &mut rng);
            println!(
                "reward: actions {}, bytes {}",
                r.actions().len(),
                encode(&r).len()
            );
            let note = receive(&r, &alice)[0];
            let (anchor, paths) = tree(&[note]);
            let coins = [(note, paths[0].clone())];
            let mut out = vec![];
            for _ in 0..args[3].parse().unwrap() {
                let e = encode(&pay(
                    &pk,
                    &alice,
                    &coins,
                    anchor,
                    Order {
                        to: address(&bob),
                        value: 600,
                        fee: 1,
                    },
                    &mut rng,
                ));
                out.extend((e.len() as u32).to_le_bytes());
                out.extend(e);
            }
            std::fs::write(&args[2], out).unwrap();
        }
        "verify" => {
            let raw = std::fs::read(&args[2]).unwrap();
            let mut b = &raw[..];
            let mut ps = vec![];
            while let Some((n, rest)) = b.split_first_chunk::<4>() {
                let (e, rest) = rest.split_at(u32::from_le_bytes(*n) as usize);
                ps.push(decode(e).unwrap());
                b = rest;
            }
            let vk = time("build checking key", 1, || {
                VerifyingKey::build(VERSION.circuit_version())
            });
            println!("peak after key: {} MiB", peak_mib());
            assert!(time("check 1 payment", 15, || valid(&vk, &ps[..1])));
            for n in [2, 10, 85] {
                if n <= ps.len() {
                    assert!(time(&format!("check {n} payments together"), 5, || valid(
                        &vk,
                        &ps[..n]
                    )));
                }
            }
            let sk = key(9);
            time(
                &format!(
                    "scan {} payments for a stranger's wallet (full, 2 keys)",
                    ps.len()
                ),
                5,
                || ps.iter().map(|p| receive(p, &sk).len()).sum::<usize>(),
            );
            println!("peak {} MiB", peak_mib());
        }
        _ => panic!("prove SPENDS [RUNS] | prepare FILE COUNT | verify FILE"),
    }
}
