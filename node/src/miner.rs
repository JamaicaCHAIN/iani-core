//! Threads that look for a nonce.

use std::{thread, time::Duration};

use codec::Encode;
use futures::executor::block_on;
use jamaica_pow::{Algorithm, Hasher};
use jamaica_runtime::opaque::Block;
use sc_consensus::JustificationSyncLink;
use sc_consensus_pow::MiningHandle;

use crate::pow::{input, meets, RandomX};

pub fn start<L>(handle: MiningHandle<Block, RandomX, L>, pow: RandomX, threads: u8)
where
    L: JustificationSyncLink<Block> + 'static,
{
    for index in 0..threads {
        let (handle, pow) = (handle.clone(), pow.clone());
        thread::Builder::new()
            .name(format!("miner-{index}"))
            .spawn(move || mine(&handle, &pow, index))
            .expect("the system can start a thread");
    }
}

fn mine<L: JustificationSyncLink<Block>>(
    handle: &MiningHandle<Block, RandomX, L>,
    pow: &RandomX,
    index: u8,
) {
    let mut hasher = Hasher::new(Algorithm::RandomX);
    loop {
        let version = handle.version();
        // Nothing to do while the node is still catching up.
        let Some(work) = handle.metadata() else {
            thread::sleep(Duration::from_millis(200));
            continue;
        };
        let (key, target) = match (pow.key(work.best_hash), pow.target(work.best_hash)) {
            (Ok(key), Ok(target)) => (key, target),
            (Err(e), _) | (_, Err(e)) => {
                log::warn!("Cannot prepare mining work: {e}");
                thread::sleep(Duration::from_secs(1));
                continue;
            }
        };
        // Each thread searches its own 2^56 nonces.
        let mut nonce = u64::from(index) << 56;
        while handle.version() == version {
            match hasher.hash(&key, &input(&work.pre_hash, nonce)) {
                Ok(hash) if meets(&hash, target) => {
                    block_on(handle.submit(nonce.encode()));
                    break;
                }
                Ok(_) => nonce += 1,
                Err(e) => {
                    log::error!("RandomX cannot run on this machine, mining stopped: {e}");
                    return;
                }
            }
        }
    }
}
