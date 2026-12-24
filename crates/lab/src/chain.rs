//! Checking blocks and choosing between competing histories.

use std::collections::{HashMap, HashSet};

use codec::Encode;
use jamaica_rules::{
    asert,
    ledger::{self, State, Tx},
    AccountId,
};
use primitive_types::U256;

use crate::{
    blake2_256,
    block::{txs_root, Block, BlockId, Header},
    pow::{self, Algorithm, Hasher},
    wallet::SignedTx,
};

pub const VERSION: u16 = 1;
pub const MAX_BLOCK_BYTES: usize = 1 << 20;
/// A block must be later than the median of this many before it.
const MEDIAN_SPAN: usize = 11;

/// Everything that makes one network different from another. All of it is
/// hashed into genesis, so two networks can never be confused.
#[derive(Clone, Debug)]
pub struct Spec {
    pub name: &'static str,
    pub algorithm: Algorithm,
    pub ledger: ledger::Params,
    pub difficulty: asert::Params,
    pub genesis_time: u64,
    pub genesis_target: U256,
    /// How far ahead of our clock a block's time may be, in seconds.
    pub max_drift: u64,
}

impl Spec {
    /// Proposed public rules, on a network whose coins are worth nothing.
    /// Every number here is still open for review.
    pub fn candidate() -> Self {
        Self {
            name: "jamaica-candidate",
            algorithm: Algorithm::RandomX,
            ledger: ledger::Params {
                maturity: 100,
                redemption_window: 30,
            },
            difficulty: asert::Params {
                spacing: 120,
                half_life: 12 * 60 * 60,
                max_target: U256::MAX >> 2,
            },
            genesis_time: 1_798_000_000,
            genesis_target: U256::MAX >> 3,
            max_drift: 600,
        }
    }

    /// The candidate rules with short waits, for demos.
    pub fn lab() -> Self {
        let mut spec = Self::candidate();
        spec.name = "jamaica-lab";
        spec.ledger.maturity = 10;
        spec.ledger.redemption_window = 5;
        spec
    }

    fn genesis(&self) -> Block {
        let rules = (
            self.name,
            self.algorithm == Algorithm::RandomX,
            (self.ledger.maturity, self.ledger.redemption_window),
            (
                self.difficulty.spacing,
                self.difficulty.half_life,
                self.difficulty.max_target,
            ),
            self.max_drift,
        );
        Block {
            header: Header {
                version: VERSION,
                parent: blake2_256(&rules.encode()),
                height: 0,
                time: self.genesis_time,
                target: self.genesis_target,
                txs_root: txs_root(&[]),
                state_root: state_root(&State::default()),
                author: [0; 32],
                nonce: 0,
            },
            txs: Vec::new(),
        }
    }
}

pub fn state_root(state: &State) -> [u8; 32] {
    blake2_256(&state.encode())
}

#[derive(Debug, PartialEq, Eq)]
pub enum Rejected {
    AlreadyKnown,
    UnknownParent,
    InvalidParent,
    BadVersion,
    BadHeight,
    TooOld,
    TooFarAhead,
    BadTarget,
    NotEnoughWork,
    TooBig,
    BadTxsRoot,
    BadSignature,
    BadTx(ledger::Error),
    BadStateRoot,
    /// RandomX could not run here. Says nothing about the block.
    HasherFailed,
}

#[derive(Debug, PartialEq, Eq)]
pub enum Accepted {
    /// Extended the best chain.
    Extended,
    /// Valid work on a branch that is not the best.
    SideBranch,
    /// Replaced the last `undone` blocks with a branch holding more work.
    Reorganised { undone: u64 },
}

struct Entry {
    block: Block,
    total_work: U256,
}

pub struct Chain {
    spec: Spec,
    genesis: BlockId,
    blocks: HashMap<BlockId, Entry>,
    /// Blocks with enough work that break the ledger rules, and descendants.
    invalid: HashSet<BlockId>,
    /// Ids of the best chain, indexed by height.
    best: Vec<BlockId>,
    state: State,
    hasher: Hasher,
}

impl Chain {
    pub fn new(spec: Spec) -> Self {
        let block = spec.genesis();
        let genesis = block.header.id();
        let entry = Entry {
            block,
            total_work: U256::zero(),
        };
        Self {
            hasher: Hasher::new(spec.algorithm),
            spec,
            genesis,
            blocks: HashMap::from([(genesis, entry)]),
            invalid: HashSet::new(),
            best: vec![genesis],
            state: State::default(),
        }
    }

    /// Identifies this network. Goes into every transaction.
    pub fn genesis(&self) -> BlockId {
        self.genesis
    }

    pub fn state(&self) -> &State {
        &self.state
    }

    pub fn height(&self) -> u64 {
        self.state.height
    }

    pub fn tip(&self) -> BlockId {
        *self.best.last().expect("genesis is always there")
    }

    pub fn total_work(&self) -> U256 {
        self.blocks[&self.tip()].total_work
    }

    pub fn block(&self, id: &BlockId) -> Option<&Block> {
        self.blocks.get(id).map(|e| &e.block)
    }

    pub fn best_block(&self, height: u64) -> Option<&Block> {
        self.best.get(height as usize).and_then(|id| self.block(id))
    }

    /// Builds the next block on the best chain and searches for its nonce.
    /// Transactions that do not apply are left out.
    pub fn mine(
        &mut self,
        author: AccountId,
        pool: &[SignedTx],
        time: u64,
    ) -> Result<Block, Rejected> {
        let parent = self.tip();
        let mut included: Vec<SignedTx> = Vec::new();
        let mut trial = self.state.clone();
        trial.height += 1;
        if let Some((who, amount)) = trial.immature.get(&trial.height).copied() {
            trial.accounts.entry(who).or_default().free += amount;
        }
        // Leave room for the header and the length of the list.
        let mut size = 1_024;
        for signed in pool {
            let bytes = signed.encoded_size();
            if size + bytes <= MAX_BLOCK_BYTES
                && signed.verify()
                && trial
                    .apply_tx(&self.spec.ledger, &self.genesis, &signed.tx)
                    .is_ok()
            {
                size += bytes;
                included.push(signed.clone());
            }
        }

        let mut state = self.state.clone();
        self.run(&mut state, author, &included)?;
        let header = Header {
            version: VERSION,
            parent,
            height: state.height,
            time,
            target: self.next_target(&parent),
            txs_root: txs_root(&included),
            state_root: state_root(&state),
            author,
            nonce: 0,
        };
        Ok(Block {
            header: self.seal(header)?,
            txs: included,
        })
    }

    /// Searches for a nonce that gives `header` enough work.
    pub fn seal(&mut self, mut header: Header) -> Result<Header, Rejected> {
        let key = self.pow_key(&header);
        while !self.has_work(&key, &header)? {
            header.nonce += 1;
        }
        Ok(header)
    }

    /// Checks a block from anyone and adopts it if it makes the best chain.
    /// `now` is this node's clock.
    pub fn accept(&mut self, block: Block, now: u64) -> Result<Accepted, Rejected> {
        let id = block.header.id();
        if self.blocks.contains_key(&id) {
            return Err(Rejected::AlreadyKnown);
        }
        self.check_header(&block.header, now)?;
        if block.encoded_size() > MAX_BLOCK_BYTES {
            return Err(Rejected::TooBig);
        }
        if txs_root(&block.txs) != block.header.txs_root {
            return Err(Rejected::BadTxsRoot);
        }
        if !block.txs.iter().all(SignedTx::verify) {
            return Err(Rejected::BadSignature);
        }

        let parent = block.header.parent;
        let total_work = self.blocks[&parent].total_work + asert::work(block.header.target);
        let old_tip = self.tip();

        if parent == old_tip {
            let mut state = self.state.clone();
            self.execute(&mut state, &block)?;
            self.blocks.insert(id, Entry { block, total_work });
            self.best.push(id);
            self.state = state;
            return Ok(Accepted::Extended);
        }

        self.blocks.insert(id, Entry { block, total_work });
        // Most work wins. On an exact tie the lower id does, so every node
        // that has seen both blocks agrees.
        let ours = self.total_work();
        if total_work < ours || (total_work == ours && id > old_tip) {
            return Ok(Accepted::SideBranch);
        }
        self.switch_to(id)
    }

    /// Replays the branch ending at `tip` and makes it the best chain. If a
    /// block on it breaks the rules, the current chain stays.
    fn switch_to(&mut self, tip: BlockId) -> Result<Accepted, Rejected> {
        let mut path = vec![tip];
        while path[path.len() - 1] != self.genesis {
            path.push(self.blocks[&path[path.len() - 1]].block.header.parent);
        }
        path.reverse();
        let shared = path
            .iter()
            .zip(&self.best)
            .take_while(|(a, b)| a == b)
            .count();

        let mut state = State::default();
        for (i, id) in path.iter().enumerate().skip(1) {
            if let Err(why) = self.execute(&mut state, &self.blocks[id].block) {
                self.invalid.extend(&path[i..]);
                return Err(why);
            }
        }
        let undone = (self.best.len() - shared) as u64;
        self.best = path;
        self.state = state;
        Ok(Accepted::Reorganised { undone })
    }

    fn check_header(&mut self, h: &Header, now: u64) -> Result<(), Rejected> {
        let parent = self
            .blocks
            .get(&h.parent)
            .ok_or(Rejected::UnknownParent)?
            .block
            .header
            .clone();
        if self.invalid.contains(&h.parent) {
            return Err(Rejected::InvalidParent);
        }
        if h.version != VERSION {
            return Err(Rejected::BadVersion);
        }
        if h.height != parent.height + 1 {
            return Err(Rejected::BadHeight);
        }
        if h.time <= self.median_time(&h.parent) {
            return Err(Rejected::TooOld);
        }
        if h.time > now.saturating_add(self.spec.max_drift) {
            return Err(Rejected::TooFarAhead);
        }
        if h.target != self.next_target(&h.parent) {
            return Err(Rejected::BadTarget);
        }
        // Last, because it is the only check that costs real CPU time.
        let key = self.pow_key(h);
        if !self.has_work(&key, h)? {
            return Err(Rejected::NotEnoughWork);
        }
        Ok(())
    }

    fn has_work(&mut self, key: &[u8; 32], h: &Header) -> Result<bool, Rejected> {
        let hash = self
            .hasher
            .hash(key, &h.encode())
            .map_err(|_| Rejected::HasherFailed)?;
        Ok(U256::from_big_endian(&hash) <= h.target)
    }

    fn pow_key(&self, h: &Header) -> [u8; 32] {
        let wanted = pow::key_height(h.height);
        self.ancestors(&h.parent)
            .find(|(_, a)| a.height == wanted)
            .expect("the key block is always an ancestor")
            .0
    }

    fn next_target(&self, parent: &BlockId) -> U256 {
        let parent = &self.blocks[parent].block.header;
        asert::next_target(
            &self.spec.difficulty,
            self.spec.genesis_target,
            self.spec.genesis_time,
            parent.time,
            parent.height,
        )
    }

    fn median_time(&self, tip: &BlockId) -> u64 {
        let mut times: Vec<u64> = self
            .ancestors(tip)
            .take(MEDIAN_SPAN)
            .map(|(_, h)| h.time)
            .collect();
        times.sort_unstable();
        times[times.len() / 2]
    }

    /// Headers from `tip` back to genesis, `tip` included.
    fn ancestors(&self, tip: &BlockId) -> impl Iterator<Item = (BlockId, &Header)> {
        let mut next = Some(*tip);
        std::iter::from_fn(move || {
            let id = next?;
            let header = &self.blocks[&id].block.header;
            next = (id != self.genesis).then_some(header.parent);
            Some((id, header))
        })
    }

    fn run(&self, state: &mut State, author: AccountId, txs: &[SignedTx]) -> Result<(), Rejected> {
        let txs = txs.iter().map(|s| &s.tx as &Tx);
        state
            .apply_block(&self.spec.ledger, &self.genesis, author, txs)
            .map_err(Rejected::BadTx)
    }

    fn execute(&self, state: &mut State, block: &Block) -> Result<(), Rejected> {
        self.run(state, block.header.author, &block.txs)?;
        if state_root(state) != block.header.state_root {
            return Err(Rejected::BadStateRoot);
        }
        Ok(())
    }
}
