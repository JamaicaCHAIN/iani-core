//! What a node must refuse, and which history it must pick.

use codec::{Decode, Encode};
use iani_lab::{
    block::{txs_root, Block},
    chain::{Accepted, Chain, Rejected, Spec},
    pow::{key_height, Algorithm, Hasher},
    wallet::{SignedTx, Wallet},
};
use iani_rules::{ledger::Call, ledger::Error, COIN};
use primitive_types::U256;

const LATER: u64 = u64::MAX / 2;

fn spec() -> Spec {
    Spec {
        algorithm: Algorithm::InsecureFast,
        ..Spec::lab()
    }
}

/// Mines `blocks` blocks to `who`, `gap` seconds apart.
fn grow(c: &mut Chain, who: &Wallet, blocks: u64, gap: u64) -> Vec<Block> {
    (0..blocks)
        .map(|_| {
            let time = c.block(&c.tip()).unwrap().header.time + gap;
            let block = c.mine(who.id(), &[], time).unwrap();
            assert_eq!(c.accept(block.clone(), LATER), Ok(Accepted::Extended));
            c.state().audit().unwrap();
            block
        })
        .collect()
}

fn pay(c: &Chain, from: &Wallet, to: &Wallet, amount: u128) -> SignedTx {
    let call = Call::Transfer {
        to: to.id(),
        amount,
    };
    from.call(c.genesis(), c.state().nonce(&from.id()), LATER, call)
}

/// Re-mines a block after a test has tampered with it.
fn reseal(c: &mut Chain, mut b: Block) -> Block {
    b.header.txs_root = txs_root(&b.txs);
    b.header = c.seal(b.header).unwrap();
    b
}

#[test]
fn randomx_matches_the_published_vector() {
    // From tests.cpp in tevador/RandomX. The key is 12 bytes there, so this
    // goes to the library directly rather than through `Hasher`.
    use randomx_rs::{RandomXCache, RandomXFlag, RandomXVM};
    let flags = RandomXFlag::get_recommended_flags();
    let cache = RandomXCache::new(flags, b"test key 000").unwrap();
    let vm = RandomXVM::new(flags, Some(cache), None).unwrap();
    assert_eq!(
        hex::encode(vm.calculate_hash(b"This is a test").unwrap()),
        "639183aae1bf4c9a35884cb46b09cad9175f04efd7684e7262a0ac1c2f0b4e3f"
    );
}

#[test]
fn hasher_reloads_when_the_key_changes() {
    let mut h = Hasher::new(Algorithm::RandomX);
    let a = h.hash(&[1; 32], b"x").unwrap();
    let b = h.hash(&[2; 32], b"x").unwrap();
    assert_ne!(a, b);
    assert_eq!(h.hash(&[1; 32], b"x").unwrap(), a);
}

#[test]
fn key_changes_every_2048_blocks_after_a_delay() {
    assert_eq!(key_height(1), 0);
    assert_eq!(key_height(2_112), 0);
    assert_eq!(key_height(2_113), 2_048);
    assert_eq!(key_height(4_160), 2_048);
    assert_eq!(key_height(4_161), 4_096);
}

#[test]
fn a_chain_crosses_a_key_change() {
    let mut c = Chain::new(spec());
    let miner = Wallet::insecure_named("miner");
    for _ in 0..2_120 {
        let time = c.block(&c.tip()).unwrap().header.time + 120;
        let block = c.mine(miner.id(), &[], time).unwrap();
        c.accept(block, LATER).unwrap();
    }
    c.state().audit().unwrap();
}

#[test]
fn blocks_survive_encoding() {
    let mut c = Chain::new(spec());
    let block = grow(&mut c, &Wallet::insecure_named("m"), 1, 120).remove(0);
    assert_eq!(Block::decode(&mut &block.encode()[..]).unwrap(), block);
}

#[test]
fn rewards_wait_for_maturity() {
    let mut c = Chain::new(spec());
    let (a, b) = (Wallet::insecure_named("a"), Wallet::insecure_named("b"));
    grow(&mut c, &a, 10, 120);
    assert_eq!(c.state().free(&a.id()), 0);
    grow(&mut c, &b, 1, 120);
    assert_eq!(c.state().free(&a.id()), 578_703, "the first block's reward");
}

#[test]
fn cheating_blocks_are_refused() {
    let mut c = Chain::new(spec());
    let (a, b) = (Wallet::insecure_named("a"), Wallet::insecure_named("b"));
    grow(&mut c, &a, 40, 120);
    let tip = c.block(&c.tip()).unwrap().header.clone();
    let time = tip.time + 120;
    let good = c.mine(a.id(), &[pay(&c, &a, &b, 1_000)], time).unwrap();
    assert_eq!(good.txs.len(), 1);
    let change = |f: &dyn Fn(&mut Block)| {
        let mut block = good.clone();
        f(&mut block);
        block
    };

    // Keeps the tampered header but searches until the work is *not* enough.
    let mut lazy = good.clone();
    while {
        lazy.header.nonce += 1;
        let resealed = c.seal(lazy.header.clone()).unwrap();
        resealed.nonce == lazy.header.nonce
    } {}
    assert_eq!(c.accept(lazy, LATER), Err(Rejected::NotEnoughWork));

    let easy = change(&|b| b.header.target = U256::MAX);
    assert_eq!(c.accept(easy, LATER), Err(Rejected::BadTarget));

    let mut old = good.clone();
    old.header.time = tip.time;
    let old = reseal(&mut c, old);
    assert_eq!(c.accept(old, LATER), Err(Rejected::TooOld));
    assert_eq!(
        c.accept(good.clone(), time - 601),
        Err(Rejected::TooFarAhead)
    );

    let skipped = change(&|b| b.header.height += 1);
    assert_eq!(c.accept(skipped, LATER), Err(Rejected::BadHeight));
    let orphan = change(&|b| b.header.parent = [9; 32]);
    assert_eq!(c.accept(orphan, LATER), Err(Rejected::UnknownParent));

    // The state root is where a miner would have to lie to pay itself extra.
    let greedy = reseal(&mut c, change(&|b| b.header.state_root = [0; 32]));
    assert_eq!(c.accept(greedy, LATER), Err(Rejected::BadStateRoot));

    let swapped = change(&|b| b.txs.clear());
    assert_eq!(c.accept(swapped, LATER), Err(Rejected::BadTxsRoot));

    let raised = change(&|b| {
        if let Call::Transfer { amount, .. } = &mut b.txs[0].tx.call {
            *amount += 1;
        }
    });
    let raised = reseal(&mut c, raised);
    assert_eq!(c.accept(raised, LATER), Err(Rejected::BadSignature));

    let twice = change(&|b| b.txs.push(b.txs[0].clone()));
    let twice = reseal(&mut c, twice);
    assert_eq!(
        c.accept(twice, LATER),
        Err(Rejected::BadTx(Error::BadNonce))
    );

    let rich = pay(&c, &a, &b, 1_000 * COIN);
    let overspend = change(&|b| b.txs = vec![rich.clone()]);
    let overspend = reseal(&mut c, overspend);
    assert_eq!(
        c.accept(overspend, LATER),
        Err(Rejected::BadTx(Error::InsufficientFunds))
    );

    let other = Chain::new(Spec {
        name: "elsewhere",
        ..spec()
    });
    let call = Call::Transfer {
        to: b.id(),
        amount: 1,
    };
    let foreign = a.call(other.genesis(), 0, LATER, call);
    let replay = change(&|b| b.txs = vec![foreign.clone()]);
    let replay = reseal(&mut c, replay);
    assert_eq!(
        c.accept(replay, LATER),
        Err(Rejected::BadTx(Error::WrongChain))
    );

    // None of that disturbed the honest block.
    assert_eq!(c.accept(good.clone(), LATER), Ok(Accepted::Extended));
    assert_eq!(c.accept(good, LATER), Err(Rejected::AlreadyKnown));
}

#[test]
fn most_work_wins_even_with_fewer_blocks() {
    // A short half-life makes a chain that rushes its clock much harder.
    let mut spec = spec();
    spec.difficulty.half_life = 600;
    let (a, b) = (Wallet::insecure_named("a"), Wallet::insecure_named("b"));
    let (mut long, mut heavy) = (Chain::new(spec.clone()), Chain::new(spec));
    let long_blocks = grow(&mut long, &a, 40, 120);
    let heavy_blocks = grow(&mut heavy, &b, 30, 1);
    assert!(heavy.total_work() > long.total_work());

    for block in heavy_blocks {
        long.accept(block, LATER).unwrap();
    }
    assert_eq!(long.height(), 30);
    assert_eq!(long.tip(), heavy.tip());
    assert_eq!(long.state(), heavy.state(), "a's rewards are gone");
    // And the lighter chain cannot win a node back.
    for block in long_blocks {
        assert_eq!(heavy.accept(block, LATER), Ok(Accepted::SideBranch));
    }
}

#[test]
fn an_order_nobody_signed_is_refused() {
    let mut c = Chain::new(spec());
    let [cook, ann] = ["cook", "ann"].map(Wallet::insecure_named);
    grow(&mut c, &ann, 11, 120);
    let order = |by: &Wallet, c: &Chain| {
        let call = Call::Redeem {
            goods: 0,
            units: 1,
            seller: cook.id(),
        };
        by.call(c.genesis(), 1, c.height() + 5, call)
    };
    // The cook signs what only Ann may.
    let mut forged = order(&cook, &c);
    forged.tx.from = ann.id();
    assert!(!forged.verify());
    assert!(order(&ann, &c).verify());
}

#[test]
fn a_reorg_undoes_payments() {
    let (a, b) = (Wallet::insecure_named("a"), Wallet::insecure_named("b"));
    let (mut left, mut right) = (Chain::new(spec()), Chain::new(spec()));
    for block in grow(&mut left, &a, 30, 120) {
        right.accept(block, LATER).unwrap();
    }
    let time = left.block(&left.tip()).unwrap().header.time + 120;
    let paid = left
        .mine(a.id(), &[pay(&left, &a, &b, 5_000)], time)
        .unwrap();
    left.accept(paid, LATER).unwrap();
    assert_eq!(left.state().free(&b.id()), 5_000);

    // The first block ties, and the lower id wins a tie. So the switch comes
    // with either block, depending on the ids, but it happens exactly once.
    let mut switches = vec![];
    for block in grow(&mut right, &b, 2, 120) {
        let accepted = left.accept(block, LATER).unwrap();
        if matches!(accepted, Accepted::Reorganised { .. }) {
            switches.push(accepted);
        }
    }
    assert_eq!(switches, [Accepted::Reorganised { undone: 1 }]);
    assert_eq!(left.state(), right.state());
    assert_eq!(
        left.state().nonce(&a.id()),
        0,
        "the payment can be sent again"
    );
}

#[test]
fn a_heavier_branch_with_a_bad_block_is_dropped() {
    let (a, b) = (Wallet::insecure_named("a"), Wallet::insecure_named("b"));
    let mut c = Chain::new(spec());
    let blocks = grow(&mut c, &a, 3, 120);
    let good_tip = c.tip();

    // A side branch from height 1 whose second block lies about the state.
    let mut other = Chain::new(spec());
    other.accept(blocks[0].clone(), LATER).unwrap();
    let side = grow(&mut other, &b, 3, 119);
    c.accept(side[0].clone(), LATER).unwrap();
    let mut lie = side[1].clone();
    lie.header.state_root = [0; 32];
    lie.header = other.seal(lie.header).unwrap();
    let mut child = side[2].clone();
    let first = c.accept(lie.clone(), LATER);
    child.header.parent = lie.header.id();
    // Ties may be tried at once; otherwise the child forces the switch.
    if first == Ok(Accepted::SideBranch) {
        child.header = c.seal(child.header).unwrap();
        assert_eq!(c.accept(child, LATER), Err(Rejected::BadStateRoot));
    } else {
        assert_eq!(first, Err(Rejected::BadStateRoot));
    }
    assert_eq!(c.tip(), good_tip);
    c.state().audit().unwrap();
}
