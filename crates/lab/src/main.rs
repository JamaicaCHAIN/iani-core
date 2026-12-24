//! `jamaica-lab demo` tells the jerk chicken story on a real chain.

use std::{process::ExitCode, time::Instant};

use jamaica_lab::{
    chain::{Chain, Spec},
    pow::{Algorithm, Hasher},
    wallet::{SignedTx, Wallet},
};
use jamaica_rules::{emission, goods::Listing, ledger::Call, JMC};

const USAGE: &str = "\
jamaica-lab: JamaicaCHAIN on one machine. Coins here are worth nothing.

  jamaica-lab demo      mine JMC, sell jerk chicken and apples, redeem, refund
  jamaica-lab supply    how many JMC exist over time
  jamaica-lab bench     RandomX speed of this computer, one thread, light mode";

fn main() -> ExitCode {
    match std::env::args().nth(1).as_deref() {
        Some("demo") => demo(),
        Some("supply") => supply(),
        Some("bench") => bench(),
        _ => {
            eprintln!("{USAGE}");
            return ExitCode::FAILURE;
        }
    }
    ExitCode::SUCCESS
}

fn jmc(amount: u128) -> String {
    format!("{}.{:08} JMC", amount / JMC, amount % JMC)
}

struct Demo {
    chain: Chain,
    /// Pretend clock: every block takes exactly two minutes.
    time: u64,
}

impl Demo {
    fn mine(&mut self, miner: &Wallet, pool: &[SignedTx]) {
        self.time += 120;
        let block = self.chain.mine(miner.id(), pool, self.time).expect("mines");
        assert_eq!(
            block.txs.len(),
            pool.len(),
            "a demo transaction was refused"
        );
        self.chain
            .accept(block, self.time)
            .expect("own block is valid");
    }

    /// Signs `call`, mines it into a block and says so.
    fn act(&mut self, who: &Wallet, miner: &Wallet, call: Call, story: &str) {
        let state = self.chain.state();
        let tx = who.call(
            self.chain.genesis(),
            state.nonce(&who.id()),
            state.height + 20,
            call,
        );
        self.mine(miner, &[tx]);
        let id = hex::encode(&self.chain.tip()[..6]);
        println!("  block {:>3}  {id}  {story}", self.chain.height());
    }
}

fn demo() {
    let [kemar, tanya, cook, farmer, ann, ben] =
        ["Kemar", "Tanya", "Miss P", "Devon", "Ann", "Ben"].map(Wallet::insecure_named);
    let spec = Spec::lab();
    let mut d = Demo {
        time: spec.genesis_time,
        chain: Chain::new(spec),
    };

    println!("1. Kemar and Tanya mine on ordinary CPUs. Nobody starts with any JMC.");
    let started = Instant::now();
    for i in 0..60 {
        d.mine(if i % 3 == 0 { &tanya } else { &kemar }, &[]);
    }
    let s = d.chain.state();
    println!(
        "  60 blocks in {:.1}s, {} created, Kemar can spend {}\n",
        started.elapsed().as_secs_f32(),
        jmc(s.issued),
        jmc(s.free(&kemar.id()))
    );

    println!("2. Kemar shares coins he mined. An airdrop moves JMC; it never makes any.");
    for (who, name, amount) in [
        (&ann, "Ann", 3 * JMC),
        (&cook, "Miss P", JMC / 100),
        (&farmer, "Devon", JMC / 100),
        (&ben, "Ben", JMC / 100),
    ] {
        let call = Call::Transfer {
            to: who.id(),
            amount,
        };
        d.act(
            &kemar,
            &tanya,
            call,
            &format!("{name} receives {}", jmc(amount)),
        );
    }

    println!("\n3. Two sellers list real things.");
    let expires_at = d.chain.height() + 10;
    let listing = |symbol: &str, what: &str, price, upfront_bps| {
        Call::CreateGoods(Listing {
            symbol: symbol.into(),
            redeems_for: what.into(),
            price,
            upfront_bps,
            max_units: 100,
            expires_at,
        })
    };
    let jerk = listing(
        "JERK",
        "One quarter jerk chicken with festival",
        2 * JMC,
        2_500,
    );
    d.act(
        &cook,
        &tanya,
        jerk,
        "Miss P lists JERK at 2 JMC, 25% paid at sale",
    );
    let apple = listing("APPLE", "One bag of six otaheite apples", JMC / 4, 0);
    d.act(
        &farmer,
        &tanya,
        apple,
        "Devon lists APPLE at 0.25 JMC, all held until pickup",
    );

    println!("\n4. Ann buys, and passes a token on like any other coin.");
    let buy = |goods, units| Call::BuyGoods { goods, units };
    d.act(&ann, &tanya, buy(0, 1), "Ann buys 1 JERK");
    d.act(&ann, &tanya, buy(1, 2), "Ann buys 2 APPLE");
    let gift = Call::TransferGoods {
        goods: 1,
        to: ben.id(),
        units: 1,
    };
    d.act(&ann, &tanya, gift, "Ann sends 1 APPLE to Ben");
    println!(
        "  held in escrow: {}",
        jmc(d.chain.state().goods.values().map(|g| g.escrow).sum())
    );

    println!("\n5. Lunch.");
    let present = Call::Present { goods: 0, units: 1 };
    d.act(
        &ann,
        &tanya,
        present,
        "Ann presents her JERK at the counter",
    );
    let fulfil = Call::Fulfil { redemption: 0 };
    d.act(
        &cook,
        &tanya,
        fulfil,
        "Miss P hands over the food: token burned, escrow paid",
    );

    println!("\n6. Devon never shows up. The listing expires and Ben gets his JMC back.");
    while d.chain.height() < expires_at {
        d.mine(&kemar, &[]);
    }
    let before = d.chain.state().free(&ben.id());
    let refund = Call::Refund { goods: 1, units: 1 };
    d.act(&ben, &tanya, refund, "Ben returns the expired APPLE");
    println!(
        "  Ben's balance went up by {}",
        jmc(d.chain.state().free(&ben.id()) - before)
    );

    println!("\n7. A second node checks every block from the start.");
    let mut second = Chain::new(Spec::lab());
    for height in 1..=d.chain.height() {
        let block = d
            .chain
            .best_block(height)
            .expect("on the best chain")
            .clone();
        second.accept(block, d.time).expect("second node agrees");
    }
    assert_eq!(second.tip(), d.chain.tip());
    assert_eq!(second.state(), d.chain.state());
    second.state().audit().expect("the books balance");
    println!(
        "  same tip {}, same balances, {} in existence, all from mining",
        hex::encode(&second.tip()[..6]),
        jmc(second.state().issued)
    );
}

fn supply() {
    println!("{:<22}{:>12}  {:>18}", "", "block", "JMC in existence");
    for (label, height) in [
        ("Day 1", 720),
        ("Slow start ends", emission::SLOW_START),
        ("Year 1", 262_800),
        ("Year 4", 1_051_200),
        ("First halving", emission::HALVING_INTERVAL),
        ("Second halving", 2 * emission::HALVING_INTERVAL),
        ("Last coin", u64::MAX),
    ] {
        let block = if height == u64::MAX {
            "-".into()
        } else {
            height.to_string()
        };
        let whole = emission::issued_through(height) / JMC;
        println!("{label:<22}{block:>12}  {whole:>18}");
    }
}

fn bench() {
    let mut hasher = Hasher::new(Algorithm::RandomX);
    let key = [0; 32];
    hasher.hash(&key, b"warm up").expect("RandomX runs here");
    let started = Instant::now();
    let mut hashes = 0u64;
    while started.elapsed().as_secs() < 5 {
        hasher
            .hash(&key, &hashes.to_le_bytes())
            .expect("RandomX runs here");
        hashes += 1;
    }
    let rate = hashes as f64 / started.elapsed().as_secs_f64();
    println!("{rate:.0} hashes per second");
}
