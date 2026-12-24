//! A private payment built with Zcash's Orchard library, on its corrected
//! Ironwood rules. A trial to measure cost. Not for real money.

use incrementalmerkletree::{Hashable, Level};
use nonempty::NonEmpty;
use orchard::{
    builder::{Builder, BundleType},
    bundle::{Authorized, BundleVersion, Flags, TxVersion},
    circuit::ProvingKey,
    keys::{FullViewingKey, PreparedIncomingViewingKey, Scope, SpendAuthorizingKey, SpendingKey},
    note::{ExtractedNoteCommitment, Nullifier, TransmittedNoteCiphertext},
    note_encryption::{IronwoodDomain, NoteBytesData},
    primitives::redpallas::{Signature, VerificationKey},
    tree::{MerkleHashOrchard, MerklePath},
    value::{NoteValue, ValueCommitment},
    Action, Address, Anchor, Bundle, Note, Proof,
};
use rand::{CryptoRng, Rng};
use zcash_note_encryption::try_note_decryption;

pub type Payment = Bundle<Authorized, i64>;
pub const VERSION: BundleVersion = BundleVersion::ironwood_v3();

pub fn key(n: u8) -> SpendingKey {
    SpendingKey::from_bytes([n; 32]).unwrap()
}

pub fn address(sk: &SpendingKey) -> Address {
    FullViewingKey::from(sk).address_at(0u32, Scope::External)
}

/// The message the signatures cover: everything in the payment, and the network.
/// A real chain would also cover an expiry.
pub fn message(commitment: [u8; 32]) -> [u8; 32] {
    commitment
}

/// Mining reward: one private coin, whose amount is public as a negative balance.
pub fn reward<R: Rng + CryptoRng>(pk: &ProvingKey, to: Address, value: u64, mut rng: R) -> Payment {
    let empty = MerkleHashOrchard::empty_root(32.into()).into();
    let mut b = Builder::new(BundleType::Coinbase, VERSION, Flags::SPENDS_DISABLED, empty).unwrap();
    b.add_output(None, to, NoteValue::from_raw(value), [0; 512])
        .unwrap();
    let (b, _) = b.build::<i64>(&mut rng).unwrap().unwrap();
    let msg = message(b.commitment(TxVersion::V6).unwrap().into());
    b.create_proof(pk, &mut rng)
        .unwrap()
        .apply_signatures(rng, msg, &[])
        .unwrap()
}

/// Finds a coin sent to this key.
pub fn receive(p: &Payment, sk: &SpendingKey) -> Vec<Note> {
    let fvk = FullViewingKey::from(sk);
    let keys =
        [Scope::External, Scope::Internal].map(|s| PreparedIncomingViewingKey::new(&fvk.to_ivk(s)));
    p.actions()
        .iter()
        .filter_map(|a| {
            keys.iter()
                .find_map(|k| try_note_decryption(&IronwoodDomain::for_action(a), k, a))
        })
        .map(|(note, _, _)| note)
        .collect()
}

/// Places the coins at the start of an otherwise empty tree of all coins.
pub fn tree(notes: &[Note]) -> (Anchor, Vec<MerklePath>) {
    let leaf: Vec<_> = notes
        .iter()
        .map(|n| MerkleHashOrchard::from_cmx(&ExtractedNoteCommitment::from(n.commitment())))
        .collect();
    let mut paths = vec![Vec::with_capacity(32); leaf.len()];
    let mut row = leaf;
    for l in 0..32u8 {
        let level = Level::from(l);
        let empty = MerkleHashOrchard::empty_root(level);
        for (i, p) in paths.iter_mut().enumerate() {
            p.push(*row.get((i >> l) ^ 1).unwrap_or(&empty));
        }
        row = row
            .chunks(2)
            .map(|c| MerkleHashOrchard::combine(level, &c[0], c.get(1).unwrap_or(&empty)))
            .collect();
    }
    let paths = paths
        .into_iter()
        .enumerate()
        .map(|(i, p)| {
            incrementalmerkletree::MerklePath::<_, 32>::from_parts(p, (i as u64).into())
                .unwrap()
                .into()
        })
        .collect();
    (row[0].into(), paths)
}

/// Who gets how much, and what the miner gets.
pub struct Order {
    pub to: Address,
    pub value: u64,
    pub fee: u64,
}

/// Pays the order and returns the change to the sender.
pub fn pay<R: Rng + CryptoRng>(
    pk: &ProvingKey,
    sk: &SpendingKey,
    coins: &[(Note, MerklePath)],
    anchor: Anchor,
    order: Order,
    mut rng: R,
) -> Payment {
    let Order { to, value, fee } = order;
    let fvk = FullViewingKey::from(sk);
    let total: u64 = coins.iter().map(|(n, _)| n.value().inner()).sum();
    let mut b = Builder::new(
        BundleType::DEFAULT,
        VERSION,
        VERSION.default_flags(),
        anchor,
    )
    .unwrap();
    for (note, path) in coins {
        b.add_spend(fvk.clone(), *note, path.clone()).unwrap();
    }
    b.add_output(None, to, NoteValue::from_raw(value), [0; 512])
        .unwrap();
    let change = NoteValue::from_raw(total - value - fee);
    b.add_output(
        None,
        fvk.address_at(0u32, Scope::Internal),
        change,
        [0; 512],
    )
    .unwrap();
    let (b, _) = b.build::<i64>(&mut rng).unwrap().unwrap();
    let msg = message(b.commitment(TxVersion::V6).unwrap().into());
    b.create_proof(pk, &mut rng)
        .unwrap()
        .apply_signatures(rng, msg, &[SpendAuthorizingKey::from(sk)])
        .unwrap()
}

/// The bytes that would go in a block.
pub fn encode(p: &Payment) -> Vec<u8> {
    let mut o = vec![p.actions().len() as u8, p.flag_byte()];
    o.extend(p.value_balance().to_le_bytes());
    o.extend(p.anchor().to_bytes());
    for a in p.actions() {
        let c = a.encrypted_note();
        o.extend(a.nullifier().to_bytes());
        o.extend(<[u8; 32]>::from(a.rk()));
        o.extend(a.cmx().to_bytes());
        o.extend(a.cv_net().to_bytes());
        o.extend(c.epk_bytes);
        o.extend(c.enc_ciphertext.0);
        o.extend(c.out_ciphertext);
        o.extend(<[u8; 64]>::from(a.authorization()));
    }
    o.extend(<[u8; 64]>::from(p.authorization().binding_signature()));
    o.extend(p.authorization().proof().as_ref());
    o
}

fn take<const N: usize>(b: &mut &[u8]) -> Option<[u8; N]> {
    let (head, rest) = b.split_first_chunk::<N>()?;
    *b = rest;
    Some(*head)
}

/// Reads untrusted bytes. Returns nothing for anything malformed, and never panics.
pub fn decode(mut b: &[u8]) -> Option<Payment> {
    let b = &mut b;
    let [n, flags] = take::<2>(b)?;
    let flags = Flags::from_byte(flags, VERSION)?;
    let balance = i64::from_le_bytes(take(b)?);
    let anchor = Option::from(Anchor::from_bytes(take(b)?))?;
    let mut actions = vec![];
    for _ in 0..n {
        let nf = Option::from(Nullifier::from_bytes(&take(b)?))?;
        let rk = VerificationKey::try_from(take::<32>(b)?).ok()?;
        let cmx = Option::from(ExtractedNoteCommitment::from_bytes(&take(b)?))?;
        let cv = Option::from(ValueCommitment::from_bytes(&take(b)?))?;
        let note = TransmittedNoteCiphertext {
            epk_bytes: take(b)?,
            enc_ciphertext: NoteBytesData(take(b)?),
            out_ciphertext: take(b)?,
        };
        let sig = Signature::from(take::<64>(b)?);
        actions.push(Action::from_parts(nf, rk, cmx, note, cv, sig).ok()?);
    }
    let binding = Signature::from(take::<64>(b)?);
    let auth = Authorized::from_parts(Proof::new(b.to_vec()), binding);
    Bundle::try_from_parts(
        NonEmpty::from_vec(actions)?,
        flags,
        balance,
        anchor,
        auth,
        VERSION,
    )
    .ok()
}
