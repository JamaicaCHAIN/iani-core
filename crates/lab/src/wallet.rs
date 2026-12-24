//! Keys and signatures. Whoever holds the key holds the account.

use codec::{Decode, Encode};
use ed25519_dalek::{Signature, Signer, SigningKey, VerifyingKey};
use jamaica_rules::{
    ledger::{Call, Tx},
    AccountId,
};

/// Signed in front of every transaction, so a signature made for anything else
/// (a login, a document) can never be replayed as a payment.
const TX_DOMAIN: &[u8] = b"JamaicaCHAIN transaction v1";

#[derive(Clone, Debug, PartialEq, Eq, Encode, Decode)]
pub struct SignedTx {
    pub tx: Tx,
    pub signature: [u8; 64],
}

impl SignedTx {
    pub fn verify(&self) -> bool {
        VerifyingKey::from_bytes(&self.tx.from).is_ok_and(|key| {
            key.verify_strict(&payload(&self.tx), &Signature::from_bytes(&self.signature))
                .is_ok()
        })
    }
}

fn payload(tx: &Tx) -> Vec<u8> {
    (TX_DOMAIN, tx).encode()
}

pub struct Wallet(SigningKey);

impl Wallet {
    pub fn from_seed(seed: [u8; 32]) -> Self {
        Self(SigningKey::from_bytes(&seed))
    }

    /// A throwaway key anyone can recompute from its name. Never real funds.
    pub fn insecure_named(name: &str) -> Self {
        Self::from_seed(crate::blake2_256(name.as_bytes()))
    }

    pub fn id(&self) -> AccountId {
        self.0.verifying_key().to_bytes()
    }

    pub fn sign(&self, tx: Tx) -> SignedTx {
        let signature = self.0.sign(&payload(&tx)).to_bytes();
        SignedTx { tx, signature }
    }

    /// Signs `call` with the lowest fee the rules accept.
    pub fn call(&self, chain: [u8; 32], nonce: u64, valid_until: u64, call: Call) -> SignedTx {
        let mut tx = Tx {
            chain,
            from: self.id(),
            nonce,
            fee: 0,
            valid_until,
            call,
        };
        // `fee` is fixed width, so filling it in does not change the size.
        tx.fee = tx.min_fee();
        self.sign(tx)
    }
}
