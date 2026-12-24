//! Connects RandomX and the runtime's difficulty to the SDK's block import.

use std::sync::{mpsc, Arc};

use codec::{Decode, Encode};
use jamaica_pow::{blake2_256, key_height, Algorithm, Hasher};
use jamaica_rules::asert;
use jamaica_runtime::{opaque::Block, Hash};
use pallet_jamaica_mining::MiningApi;
use sc_consensus_pow::{Error, PowAlgorithm};
use sp_api::ProvideRuntimeApi;
use sp_blockchain::HeaderBackend;
use sp_consensus_pow::Seal;
use sp_core::U256;
use sp_runtime::{generic::BlockId, traits::Header as _};

use crate::service::FullClient;

/// What is hashed: the block without its seal, then the nonce.
pub fn input(pre_hash: &Hash, nonce: u64) -> Vec<u8> {
    (pre_hash, nonce).encode()
}

pub fn meets(hash: &[u8; 32], target: U256) -> bool {
    U256::from_big_endian(hash) <= target
}

type Request = ([u8; 32], Vec<u8>, mpsc::Sender<Option<[u8; 32]>>);

#[derive(Clone)]
pub struct RandomX {
    client: Arc<FullClient>,
    /// One thread does all checking, so a node needs one 256 MB cache however
    /// many tasks are importing blocks.
    checker: mpsc::Sender<Request>,
}

impl RandomX {
    pub fn new(client: Arc<FullClient>) -> Self {
        let (checker, requests) = mpsc::channel::<Request>();
        std::thread::Builder::new()
            .name("randomx-check".into())
            .spawn(move || {
                let mut hasher = Hasher::new(Algorithm::RandomX);
                for (key, input, reply) in requests {
                    let _ = reply.send(hasher.hash(&key, &input).ok());
                }
            })
            .expect("the system can start a thread");
        Self { client, checker }
    }

    fn hash(&self, key: [u8; 32], input: Vec<u8>) -> Result<[u8; 32], Error<Block>> {
        let (reply, answer) = mpsc::channel();
        let failed = || Error::Other("RandomX could not run on this machine".into());
        self.checker
            .send((key, input, reply))
            .map_err(|_| failed())?;
        answer.recv().ok().flatten().ok_or_else(failed)
    }

    pub fn target(&self, parent: Hash) -> Result<U256, Error<Block>> {
        self.client
            .runtime_api()
            .next_target(parent)
            .map_err(|e| Error::Runtime(e.to_string()))
    }

    /// RandomX key for the child of `parent`: the hash of an earlier block on
    /// the same branch.
    pub fn key(&self, parent: Hash) -> Result<[u8; 32], Error<Block>> {
        let header = |hash: Hash| {
            self.client
                .header(hash)
                .map_err(Error::Client)?
                .ok_or_else(|| Error::Other(format!("missing header {hash}")))
        };
        let canonical = |number| self.client.hash(number).map_err(Error::Client);

        let mut hash = parent;
        let mut at = header(hash)?;
        let wanted = key_height(u64::from(*at.number()) + 1) as u32;
        while *at.number() > wanted {
            // Once on the best chain, jump. Look twice, in case the best chain
            // changes in between.
            if canonical(*at.number())? == Some(hash) {
                let key = canonical(wanted)?;
                if let (Some(key), true) = (key, canonical(*at.number())? == Some(hash)) {
                    return Ok(key.0);
                }
            }
            hash = *at.parent_hash();
            at = header(hash)?;
        }
        Ok(hash.0)
    }
}

impl PowAlgorithm<Block> for RandomX {
    /// Expected hashes per block. The SDK adds these up to compare branches.
    type Difficulty = U256;

    fn difficulty(&self, parent: Hash) -> Result<U256, Error<Block>> {
        self.target(parent).map(asert::work)
    }

    /// On an exact tie every node picks the same branch, whichever it saw first.
    fn break_tie(&self, own: &Seal, new: &Seal) -> bool {
        blake2_256(new) < blake2_256(own)
    }

    fn verify(
        &self,
        parent: &BlockId<Block>,
        pre_hash: &Hash,
        _pre_digest: Option<&[u8]>,
        seal: &Seal,
        _difficulty: U256,
    ) -> Result<bool, Error<Block>> {
        let BlockId::Hash(parent) = parent else {
            return Err(Error::Other("parent must be given by hash".into()));
        };
        // Exactly one encoding per nonce, or a block could have two hashes.
        let mut bytes = &seal[..];
        let Ok(nonce) = u64::decode(&mut bytes) else {
            return Ok(false);
        };
        if !bytes.is_empty() {
            return Ok(false);
        }
        let hash = self.hash(self.key(*parent)?, input(pre_hash, nonce))?;
        Ok(meets(&hash, self.target(*parent)?))
    }
}
