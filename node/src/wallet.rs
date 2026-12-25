//! A small command-line wallet, for trying the chain before LIGNUM exists.
//! It signs here and only sends finished transactions to the node.

use std::{fmt, path::PathBuf, time::Duration};

use codec::{Decode, Encode};
use frame_system::{EventRecord, Phase};
use iani_rules::{
    goods::{self, Listing},
    COIN, SYMBOL,
};
use iani_runtime::{
    AccountId, Hash, Runtime, RuntimeCall, RuntimeError, RuntimeEvent, SignedPayload, TxExtension,
    UncheckedExtrinsic, VERSION,
};
use jsonrpsee::{
    core::client::ClientT,
    http_client::{HttpClient, HttpClientBuilder},
    rpc_params,
};
use pallet_iani_goods::{Call as Goods, Event};
use serde_json::Value;
use sp_core::{crypto::Ss58Codec, sr25519, Pair};
use sp_runtime::{generic::Era, MultiAddress, MultiSignature};

type Error = Box<dyn std::error::Error + Send + Sync>;

/// Blocks a transaction stays valid for. It can never be replayed after that.
const LIFETIME: u64 = 64;

/// Rules this wallet can sign for. The first test network runs version 1, whose
/// calls and events are the same apart from the later `redeem`.
const SPECS: std::ops::RangeInclusive<u32> = 1..=VERSION.spec_version;

#[derive(Debug, clap::Args)]
pub struct Wallet {
    /// The node to talk to.
    #[arg(long, default_value = "http://127.0.0.1:9944")]
    rpc: String,

    /// File holding your secret phrase, as `key generate` prints it.
    #[arg(long)]
    key_file: PathBuf,

    #[command(subcommand)]
    action: Action,
}

#[derive(Debug, clap::Subcommand)]
enum Action {
    /// Show your address, IANI and goods tokens.
    Show,
    /// Send IANI.
    Pay { to: String, amount: Amount },
    /// Offer something real for sale as a token.
    List {
        /// Up to 12 capital letters and digits, such as JERK.
        symbol: String,
        /// What one unit gets you, such as "One quarter jerk chicken".
        redeems_for: String,
        /// Price of one unit in IANI.
        price: Amount,
        /// How many units exist.
        #[arg(long)]
        units: u64,
        /// Percent of the price you get at sale. The rest is locked until
        /// you hand over the goods.
        #[arg(long, default_value_t = 0, value_parser = clap::value_parser!(u16).range(0..=50))]
        upfront: u16,
        /// Blocks until unsold and unused units expire.
        #[arg(long, default_value_t = 1_000)]
        blocks: u64,
    },
    /// Buy units of a goods token by its number.
    Buy { goods: u64, units: u64 },
    /// Give units to someone.
    Send { goods: u64, to: String, units: u64 },
    /// Buyer: "I am here for my order."
    Present { goods: u64, units: u64 },
    /// Seller: "Handed over." Burns the units and pays you what was locked.
    Fulfil { redemption: u64 },
    /// Call off an order that was presented.
    Cancel { redemption: u64 },
    /// Swap expired units for the IANI locked behind them.
    Refund { goods: u64, units: u64 },
}

/// IANI, written with up to eight decimal places.
#[derive(Clone, Copy, Debug, PartialEq)]
struct Amount(u128);

impl std::str::FromStr for Amount {
    type Err = &'static str;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        const WRONG: &str = "write an amount like 12 or 0.5, with up to 8 decimal places";
        let (whole, part) = s.split_once('.').unwrap_or((s, "0"));
        let digits = |s: &str| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit());
        if !digits(whole) || !digits(part) || part.len() > 8 {
            return Err(WRONG);
        }
        let part: u128 = format!("{part:0<8}").parse().map_err(|_| WRONG)?;
        let whole: u128 = whole.parse().map_err(|_| WRONG)?;
        let total = whole.checked_mul(COIN).and_then(|n| n.checked_add(part));
        total.map(Self).ok_or(WRONG)
    }
}

impl fmt::Display for Amount {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}.{:08} {SYMBOL}", self.0 / COIN, self.0 % COIN)
    }
}

impl Wallet {
    pub fn run(&self) -> sc_cli::Result<()> {
        sc_cli::build_runtime()?
            .block_on(self.act())
            .map_err(sc_cli::Error::Application)
    }

    async fn act(&self) -> Result<(), Error> {
        let key = read_key(&text(std::fs::read(&self.key_file)?)?)?;
        let node = Node(HttpClientBuilder::default().build(&self.rpc)?);
        let call = match &self.action {
            Action::Show => return node.show(&key.public().into()).await,
            Action::Pay { to, amount } => {
                RuntimeCall::Balances(pallet_balances::Call::transfer_allow_death {
                    dest: MultiAddress::Id(address(to)?),
                    value: amount.0,
                })
            }
            Action::List {
                symbol,
                redeems_for,
                price,
                units,
                upfront,
                blocks,
            } => RuntimeCall::Goods(Goods::list {
                listing: Listing {
                    symbol: symbol.clone().into_bytes(),
                    redeems_for: redeems_for.clone().into_bytes(),
                    price: price.0,
                    upfront_bps: upfront * 100,
                    max_units: *units,
                    expires_at: node.best().await?.0 + blocks,
                },
            }),
            &Action::Buy { goods, units } => RuntimeCall::Goods(Goods::buy { goods, units }),
            Action::Send { goods, to, units } => RuntimeCall::Goods(Goods::send {
                goods: *goods,
                to: address(to)?,
                units: *units,
            }),
            &Action::Present { goods, units } => {
                RuntimeCall::Goods(Goods::present { goods, units })
            }
            &Action::Fulfil { redemption } => RuntimeCall::Goods(Goods::fulfil { redemption }),
            &Action::Cancel { redemption } => RuntimeCall::Goods(Goods::cancel { redemption }),
            &Action::Refund { goods, units } => RuntimeCall::Goods(Goods::refund { goods, units }),
        };
        node.send(&key, call).await
    }
}

fn address(text: &str) -> Result<AccountId, Error> {
    AccountId::from_ss58check(text).map_err(|_| format!("{text} is not an address").into())
}

/// Windows PowerShell's `>` writes UTF-16, or UTF-8 with a mark in front.
fn text(bytes: Vec<u8>) -> Result<String, Error> {
    if let Some(wide) = bytes.strip_prefix(&[0xff, 0xfe]) {
        let units: Vec<u16> = wide
            .chunks_exact(2)
            .map(|pair| u16::from_le_bytes([pair[0], pair[1]]))
            .collect();
        return Ok(String::from_utf16(&units)?);
    }
    let text = String::from_utf8(bytes)?;
    Ok(text.trim_start_matches('\u{feff}').to_string())
}

/// Accepts the text `key generate` prints, or just the phrase.
fn read_key(text: &str) -> Result<sr25519::Pair, Error> {
    let labelled = text
        .lines()
        .find_map(|line| line.trim().strip_prefix("Secret phrase:"));
    sr25519::Pair::from_string(labelled.unwrap_or(text).trim(), None)
        .map_err(|_| "the key file has no secret phrase in it".into())
}

struct Node(HttpClient);

impl Node {
    async fn hash_at(&self, height: u64) -> Result<Option<Hash>, Error> {
        Ok(self
            .0
            .request("chain_getBlockHash", rpc_params![height])
            .await?)
    }

    async fn best(&self) -> Result<(u64, Hash), Error> {
        let hash: Hash = self.0.request("chain_getBlockHash", rpc_params![]).await?;
        let header: Value = self.0.request("chain_getHeader", rpc_params![hash]).await?;
        let number = header["number"].as_str().ok_or("odd header from node")?;
        Ok((
            u64::from_str_radix(number.trim_start_matches("0x"), 16)?,
            hash,
        ))
    }

    async fn read<T: Decode>(&self, key: Vec<u8>, at: Hash) -> Result<Option<T>, Error> {
        let key = sp_core::bytes::to_hex(&key, false);
        let found: Option<String> = self
            .0
            .request("state_getStorage", rpc_params![key, at])
            .await?;
        found
            .map(|hex| Ok(T::decode(&mut &sp_core::bytes::from_hex(&hex)?[..])?))
            .transpose()
    }

    async fn show(&self, who: &AccountId) -> Result<(), Error> {
        let (height, at) = self.best().await?;
        let account: frame_system::AccountInfo<u32, pallet_balances::AccountData<u128>> = self
            .read(frame_system::Account::<Runtime>::hashed_key_for(who), at)
            .await?
            .unwrap_or_default();
        println!("Block #{height} {at:?}");
        println!("{}: {}", who.to_ss58check(), Amount(account.data.free));

        let count: u64 = self
            .read(
                pallet_iani_goods::NextGoods::<Runtime>::hashed_key().to_vec(),
                at,
            )
            .await?
            .unwrap_or_default();
        for id in 0..count {
            let key = pallet_iani_goods::Goods::<Runtime>::hashed_key_for(id);
            let Some(g) = self.read::<goods::Goods<AccountId>>(key, at).await? else {
                continue;
            };
            let key = pallet_iani_goods::Holdings::<Runtime>::hashed_key_for(id, who);
            let held: u64 = self.read(key, at).await?.unwrap_or_default();
            println!(
                "Goods {id}: {} ({}), {} each. You hold {held}. Sold {} of {}, handed over {}, refunded {}, locked {}",
                String::from_utf8_lossy(&g.listing.symbol),
                String::from_utf8_lossy(&g.listing.redeems_for),
                Amount(g.listing.price),
                g.sold,
                g.listing.max_units,
                g.redeemed,
                g.refunded,
                Amount(g.escrow),
            );
        }
        Ok(())
    }

    async fn send(&self, key: &sr25519::Pair, call: RuntimeCall) -> Result<(), Error> {
        let version: Value = self
            .0
            .request("state_getRuntimeVersion", rpc_params![])
            .await?;
        let spec = version["specVersion"].as_u64().unwrap_or_default() as u32;
        if !SPECS.contains(&spec) || version["transactionVersion"] != VERSION.transaction_version {
            return Err("this wallet and the node run different versions of the rules".into());
        }
        let who: AccountId = key.public().into();
        let nonce: u32 = self
            .0
            .request("system_accountNextIndex", rpc_params![who.to_ss58check()])
            .await?;
        let genesis = self
            .hash_at(0)
            .await?
            .ok_or("the node has no first block")?;
        let (height, best) = self.best().await?;
        let era = Era::mortal(LIFETIME, height);
        let born = era.birth(height);
        let born = if born == height {
            best
        } else {
            self.hash_at(born).await?.ok_or("the node lost a block")?
        };

        let extension: TxExtension = (
            frame_system::AuthorizeCall::new(),
            frame_system::CheckNonZeroSender::new(),
            frame_system::CheckSpecVersion::new(),
            frame_system::CheckTxVersion::new(),
            frame_system::CheckGenesis::new(),
            frame_system::CheckEra::from(era),
            frame_system::CheckNonce::from(nonce),
            frame_system::CheckWeight::new(),
            pallet_transaction_payment::ChargeTransactionPayment::from(0),
        );
        let implied = (
            (),
            (),
            spec,
            VERSION.transaction_version,
            genesis,
            born,
            (),
            (),
            (),
        );
        let payload = SignedPayload::from_raw(call.clone(), extension.clone(), implied);
        let signature = MultiSignature::Sr25519(payload.using_encoded(|bytes| key.sign(bytes)));
        let signed =
            UncheckedExtrinsic::new_signed(call, MultiAddress::Id(who), signature, extension);
        let hex = sp_core::bytes::to_hex(&signed.encode(), false);
        let _: Hash = self
            .0
            .request("author_submitExtrinsic", rpc_params![&hex])
            .await?;
        println!("Sent. Waiting for a miner to include it.");
        self.follow(&hex, height + 1).await
    }

    /// Reports what happened once the transaction is in a block. A
    /// reorganisation can still move it, so this is one confirmation.
    async fn follow(&self, hex: &str, first: u64) -> Result<(), Error> {
        let mut height = first;
        while height <= first + LIFETIME {
            let Some(hash) = self.hash_at(height).await? else {
                tokio::time::sleep(Duration::from_millis(500)).await;
                continue;
            };
            let block: Value = self.0.request("chain_getBlock", rpc_params![hash]).await?;
            let found = block["block"]["extrinsics"]
                .as_array()
                .and_then(|all| all.iter().position(|tx| tx == hex));
            if let Some(index) = found {
                println!("In block #{height} {hash:?}");
                return self.report(index as u32, hash).await;
            }
            height += 1;
        }
        Err("no miner included it in time, and it has now expired".into())
    }

    async fn report(&self, index: u32, at: Hash) -> Result<(), Error> {
        let key = [&b"System"[..], b"Events"]
            .map(sp_io::hashing::twox_128)
            .concat();
        let events: Vec<EventRecord<RuntimeEvent, Hash>> =
            self.read(key, at).await?.unwrap_or_default();
        for record in events {
            if record.phase != Phase::ApplyExtrinsic(index) {
                continue;
            }
            match record.event {
                RuntimeEvent::System(frame_system::Event::ExtrinsicFailed {
                    dispatch_error,
                    ..
                }) => {
                    let why = match RuntimeError::from_dispatch_error(dispatch_error) {
                        Some(error) => format!("{error:?}"),
                        None => format!("{dispatch_error:?}"),
                    };
                    return Err(format!("refused, and only the fee was charged: {why}").into());
                }
                RuntimeEvent::TransactionPayment(
                    pallet_transaction_payment::Event::TransactionFeePaid { actual_fee, .. },
                ) => println!("Fee {}", Amount(actual_fee)),
                RuntimeEvent::Balances(pallet_balances::Event::Transfer { to, amount, .. }) => {
                    println!("{} went to {}", Amount(amount), to.to_ss58check())
                }
                RuntimeEvent::Goods(event) => println!("{}", describe(&event)),
                _ => {}
            }
        }
        Ok(())
    }
}

fn describe(event: &Event<Runtime>) -> String {
    match event {
        Event::Listed { goods, .. } => format!("Listed as goods {goods}"),
        Event::Bought {
            goods, units, cost, ..
        } => format!("Bought {units} of goods {goods} for {}", Amount(*cost)),
        Event::Sent {
            goods, units, to, ..
        } => format!("Sent {units} of goods {goods} to {}", to.to_ss58check()),
        Event::Presented {
            redemption,
            goods,
            units,
            ..
        } => format!("Presented {units} of goods {goods} as redemption {redemption}"),
        Event::Fulfilled { redemption, paid } => format!(
            "Redemption {redemption} handed over. The seller received {}",
            Amount(*paid)
        ),
        Event::Cancelled { redemption } => format!("Redemption {redemption} called off"),
        Event::Refunded { units, repaid, .. } => {
            format!("{units} expired units returned for {}", Amount(*repaid))
        }
        other => format!("{other:?}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn amounts_are_exact() {
        for (text, atomic) in [
            ("12", 12 * COIN),
            ("0.5", COIN / 2),
            ("1.00000001", COIN + 1),
            ("0", 0),
        ] {
            assert_eq!(text.parse(), Ok(Amount(atomic)));
        }
        for bad in [
            "",
            ".",
            ".5",
            "1.",
            "-1",
            "+1",
            "1.000000001",
            "1e3",
            "1,5",
            "1.+5",
        ] {
            assert!(bad.parse::<Amount>().is_err(), "{bad} was accepted");
        }
        assert!("999999999999999999999999999999999999999"
            .parse::<Amount>()
            .is_err());
        assert_eq!(Amount(COIN + 1).to_string(), "1.00000001 IANI");
    }

    #[test]
    fn keys_are_read_from_generated_files() {
        let (pair, phrase, _) = sr25519::Pair::generate_with_phrase(None);
        let printed = format!("Secret phrase:       {phrase}\n  Network ID:        substrate\n");
        assert_eq!(read_key(&printed).unwrap().public(), pair.public());
        assert_eq!(read_key(&phrase).unwrap().public(), pair.public());
        assert!(read_key("nothing here").is_err());

        let mut utf16 = vec![0xff, 0xfe];
        utf16.extend(printed.encode_utf16().flat_map(u16::to_le_bytes));
        assert_eq!(text(utf16).unwrap(), printed);
        assert_eq!(
            text(format!("\u{feff}{printed}").into_bytes()).unwrap(),
            printed
        );
    }
}
