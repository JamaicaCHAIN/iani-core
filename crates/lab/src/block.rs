use codec::{Decode, Encode};
use jamaica_rules::AccountId;
use primitive_types::U256;

use crate::{blake2_256, wallet::SignedTx};

pub type BlockId = [u8; 32];

#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub struct Header {
    pub version: u16,
    pub parent: BlockId,
    pub height: u64,
    /// Unix seconds.
    pub time: u64,
    pub target: U256,
    pub txs_root: [u8; 32],
    /// Hash of the whole ledger after this block.
    pub state_root: [u8; 32],
    /// Who is paid for this block.
    pub author: AccountId,
    pub nonce: u64,
}

impl Header {
    pub fn id(&self) -> BlockId {
        blake2_256(&self.encode())
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub struct Block {
    pub header: Header,
    pub txs: Vec<SignedTx>,
}

pub fn txs_root(txs: &[SignedTx]) -> [u8; 32] {
    blake2_256(&txs.encode())
}
