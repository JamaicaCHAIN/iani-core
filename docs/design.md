# IANI design

The technical detail behind the [whitepaper](../WHITEPAPER.md): exact rules, what has been built and tested, what is still proposed, and sources. Updated December 24, 2026.

The whitepaper says what IANI is. This document says how it works. If the two disagree, the whitepaper wins and this document has a mistake. Where the code disagrees with either, one of them has a bug. No public network exists yet, and coins on any network built from this repository are worth nothing.

Each part of the design is in one of four states:

| Label | Meaning |
|---|---|
| **Built** | Implemented and tested in this repository |
| **Decided** | Chosen, and changed only by editing this document |
| **Proposed** | The current default, still to be tested or measured |
| **Later** | Worth studying, not on the path to a first network |

## Contents

1. [Mission and principles](#1-mission-and-principles)
2. [System overview](#2-system-overview)
3. [Consensus and mining](#3-consensus-and-mining)
4. [Monetary policy](#4-monetary-policy)
5. [Goods tokens](#5-goods-tokens)
6. [Accounts, transactions and fees](#6-accounts-transactions-and-fees)
7. [Implementation](#7-implementation)
8. [LIGNUM and applications](#8-lignum-and-applications)
9. [Getting and exchanging IANI](#9-getting-and-exchanging-iani)
10. [SDKs and other networks](#10-sdks-and-other-networks)
11. [Data sovereignty and Midnight](#11-data-sovereignty-and-midnight)
12. [Infrastructure sovereignty](#12-infrastructure-sovereignty)
13. [Community distribution](#13-community-distribution)
14. [Governance, upgrades and forks](#14-governance-upgrades-and-forks)
15. [Law and personal data](#15-law-and-personal-data)
16. [Security and launch gates](#16-security-and-launch-gates)
17. [Roadmap](#17-roadmap)
18. [Open questions](#18-open-questions)
19. [Appendix A. What we derive from other chains](#appendix-a-what-we-derive-from-other-chains)
21. [References](#references)

## Abstract

IANI, said "I an' I", is an independent Layer 1 blockchain secured by proof of work that favours ordinary CPUs. Its native coin has the same name and is created only by mining. There is no premine, founder share, presale or stake requirement, and the price floats.

On top of IANI, any seller can issue **goods tokens**: tradable claims on real everyday things, such as a plate of jerk chicken or a bag of apples. A goods token moves as freely as a memecoin, but every unit has IANI locked behind it. When the seller hands over the food, the token is burned and the seller is paid. If the listing expires first, the holder takes the locked IANI back.

People use the network through LIGNUM, a self-custodial wallet. A sponsor can pay the network fee, so someone with a free meal token needs no IANI to eat. Private eligibility proofs come later through Midnight, an external privacy network. IANI does not depend on it, or on any other chain, exchange, bank or company.

The project grows through access, education and local commerce, and is open to everyone. It should keep working after the people who started it are gone.

### Names

IANI is the name of the network, its coin and the coin's ticker (**Decided**). It is said "I an' I" and comes from the Rastafari "I and I", which speaks of people as one [[64]](#references). Where the difference matters, this document says "the network" or "the coin". Until December 24, 2026 the network was called JamaicaCHAIN, the coin JMC and the wallet JamWallet.

## 1. Mission and principles

The 2024 manifesto called for technological independence, protection of Jamaican culture, equal access to the digital economy and a voice for all fourteen parishes [[1]](#references). That mission stands. The means have changed: accessible mining replaces delegated stake, and voluntary distribution replaces fixed allocations to a team and a public sale.

1. **Founder independence.** Anyone can inspect, build and run the protocol. Founders have no special power to mint, seize, pause, upgrade or produce blocks.
2. **Open to everyone.** Local ownership comes from access, training and funding. Consensus never checks where someone is.
3. **No stake barrier.** Mining does not require buying or locking IANI.
4. **Self-custody.** People hold their own keys. No service in the middle can become mandatory.
5. **Fixed, public money rules.** Issuance is part of consensus, and only a public rule change that node operators choose to run can alter it.
6. **Use before speculation.** Wallets, meals, merchants and education matter whatever IANI trades at.
7. **Privacy by design.** Names, identity documents, home addresses, location history and private agreements never go on the public ledger.
8. **Explicit trust.** Anything that depends on a seller, a payment provider, another chain or a proof system says so, and says what happens when it fails.
9. **Decentralisation is not an exemption.** The protocol and the businesses built on it have different responsibilities, and businesses still follow the law.

### Three kinds of sovereignty

| Pillar | What a person gets | How |
|---|---|---|
| Economic | Hold and exchange value without asking permission | IANI, goods tokens, self-custody, open commerce |
| Data | Prove what is needed and disclose nothing else | Data kept on the user's device, selective disclosure, Midnight proofs |
| Infrastructure | Run the systems they rely on | Independent nodes, open SDKs, verifiable releases, community mirrors |

The network does not claim absolute anonymity, guaranteed uptime or independence from internet providers and electricity.

### Out of scope

Homes, land, vehicles, company shares and other titled property are out of scope (**Decided**). They need courts, registries and legal wrappers. A plate of food needs a cook. An earlier concept built on tokenized property has been set aside.

## 2. System overview

| Part | What it does | Who controls it |
|---|---|---|
| IANI | The coin, goods tokens, blocks, consensus | Independent miners and full nodes |
| LIGNUM | Keys, signing, payments, presenting tokens, discovery | The user; replaceable software |
| Seller page | Listing goods, confirming handovers | Each seller |
| JamExplorer | Blocks, transactions, tokens and seller records | Anyone who runs an indexer |
| JamPay | Checkout button and SDK for websites | Merchants and their customers |
| Sovereignty | The wider set of applications and chain-neutral SDKs built around the chain | Independent developers and users |
| JamExchange, JamAnchors | Optional conversion between IANI and other money | Separately operated and authorised businesses |
| Community Fund | Airdrops, education, equipment | Independent stewards, using money they hold |

JamPay, JamExchange and JamAnchors are working names. None of the parts below the first row has authority over consensus. If every one of them disappeared, a person with a node and a key could still send IANI and redeem a token.

```text
   Buyers, sellers, sponsors, developers
                    |
   LIGNUM   Seller page   JamExplorer   JamPay
                    |
        SDKs and public node interfaces
                    |
   +----------------+-----------------+
   |                                  |
 IANI                         Optional outside services
 RandomX proof of work        Midnight proofs
 IANI and goods tokens        Exchanges and cash services
 Independent nodes            Other chains
```

### What we derive from other chains

The main ideas are below. [Appendix A](#appendix-a-what-we-derive-from-other-chains) covers each chain in full.

| Network | What IANI takes | What it leaves |
|---|---|---|
| Bitcoin | Permissionless mining, independent verification, predictable issuance, public improvement proposals | Hardware-specialised mining |
| Monero | RandomX, a mining community built on ordinary computers [[2]](#references) [[3]](#references), and privacy that is on for everyone | Ring signatures |
| Bitcoin Cash | ASERT difficulty adjustment [[4]](#references) | Large blocks at launch |
| Zcash | Slow-start issuance [[5]](#references) and shielded payments (section 6) | Founder reward, public addresses |
| Ethereum | Token interfaces, readable signing, contract tooling as a later option [[6]](#references) | Proof of stake, fee burning |
| Polkadot | A Rust SDK for building a standalone chain [[7]](#references) | Relay chain, DOT staking, token voting |
| Cardano | Written design reasons, money rules checked against independent models [[8]](#references) | Stake pools |
| Avalanche | Special-purpose networks, if ever needed [[9]](#references) | Several chains at launch |
| TRON | Simple payments and one common token format [[10]](#references) | Elected block producers |
| Stellar | Claimable balances and cash-service interfaces [[11]](#references) [[12]](#references) | Pre-issued supply |
| Solana | Memecoins as the origin of goods tokens, one shared token program, low fees, people paid to run real equipment [[75]](#references) [[76]](#references) | Proof of stake, fee burning, data-centre hardware |
| XRP Ledger | Routing trades through a native coin when it is cheaper [[13]](#references) | Trusted validator lists |
| Sui | Sponsored fees, simple sign-in, assets as objects, several actions in one step [[14]](#references) [[15]](#references) | Stake-based consensus |
| Polygon and Agglayer | One payment flow over many providers; limiting bridge damage [[16]](#references) [[17]](#references) | POL, shared settlement |
| Midnight | Private inputs with public proofs [[18]](#references), and a platform for private apps (section 11.2) | Federated block production, NIGHT and DUST |

These networks' security and economics do not carry over, and naming them does not imply a partnership.

## 3. Consensus and mining

### 3.1 Parameters

| Parameter | Value | State |
|---|---|---|
| Consensus | Nakamoto-style proof of work | Decided |
| Hash function | RandomX, unmodified reference implementation | Decided |
| Chain choice | Most total valid work, never block count | Decided |
| Exact tie in work | The lower hash wins, so all nodes agree | Decided |
| Block interval | 120 seconds on average | Proposed |
| Difficulty | ASERT, adjusted every block, 12-hour half-life | Proposed |
| Timestamp floor | Later than the parent block | Proposed |
| Timestamp ceiling | At most 600 seconds ahead of the checking node's clock | Proposed |
| RandomX key | Id of an earlier block; changes every 2,048 blocks after a 64-block delay | Proposed |
| Mining reward maturity | 100 blocks, about 200 minutes | Proposed |
| Block limit | By weight, as in Bitcoin (section 3.5). Today's code uses a plain 1 MiB limit. The networked node also has a separate execution limit | Method decided, not built; numbers proposed |
| Empty blocks | Valid | Decided |
| Finality | Probabilistic; more confirmations lower the risk but never remove it | Decided |

The lab chain implements every row except the separate execution limit (**Built**). The networked node charges for execution using placeholder costs until they are measured. There is no finality vote, because a vote needs a fixed set of voters. Section 3.6 lists where the networked node differs.

On the networked node, a block header carries the parent hash, height, state root, transactions root and a digest. The digest holds the miner's account and then the seal, which is the nonce. The time is the first entry in the block body, and the target is not stored in the block, because every node calculates it. The lab chain's simpler header holds the version, parent id, height, time, target, both roots, the miner's account and the nonce. The RandomX hash of the header and nonce, read as a big-endian number, must not exceed the target. The node hashes the header without its seal. Every node recomputes the target, the work, the ledger and the reward for itself. A failed transaction never leaves a half-applied change behind.

### 3.2 Why RandomX

RandomX is designed around what general-purpose processors do well. Miners can use a fast mode needing about 2,080 MiB of shared memory, while nodes can verify in a light mode using 256 MiB. Both give the same result [[2]](#references). This keeps a household desktop useful. It does not make every CPU equal, make mining profitable or rule out specialised hardware forever.

### 3.3 Difficulty

ASERT sets each target from how far the chain is ahead of or behind schedule since block 1, using integer arithmetic only [[4]](#references). At the 12-hour candidate setting, falling 12 hours behind makes mining twice as easy. Before a public testnet, the 6, 12, 24 and 48-hour settings are compared under sudden changes from 0.1x to 10x hash power, dishonest clocks and network splits. No difficulty rule creates blocks if everybody stops mining.

### 3.4 Who does what

- **Miners** propose blocks and earn the block reward and fees.
- **Full nodes** check every rule and relay valid blocks. They earn nothing for this, and they are what stops a dishonest miner from printing coins.
- **Light clients** check headers and proofs, with their limits shown to the user.

Anyone in the world can do any of these without identity papers, membership or a stake. Someone mining in Florida follows the same rules as someone mining in Kingston. Independent pools and pool-free designs such as P2Pool are encouraged [[19]](#references), and no official pool should control the network. Published figures on parishes, nodes and mining concentration are estimates, never consensus facts.

### 3.5 Capacity

Blocks are to be limited by weight, following Bitcoin's BIP 141 [[40]](#references) (**Decided**, not built):

`weight = 4 × ledger bytes + 1 × proof and signature bytes`, with at most 4,194,304 units in a block (**Proposed**).

Ledger bytes are what every node keeps and searches: headers, new coins, spent markers, encrypted notes, fees and goods actions. Proofs and signatures are only needed to check a block. Fees follow weight at 25 atomic units per unit, so a ledger byte still costs 100 (**Proposed**).

| Private payment of about 9.2 kB | 1 MiB size limit | 4 MiB weight limit |
|---|---:|---:|
| Counts as | 9,163 bytes | about 14,280 units |
| Payments in a block, using 75% of it | about 85 | about 220 |
| Payments a second | 0.7 | 1.8 |
| Real bytes in such a block | 0.8 MB | 2.0 MB |

The gain has a cost. Blocks full of private payments would add about 530 GB a year, or about 100 GB for a node that drops old proofs after checking them. A block made almost only of proofs could approach 4 MiB. Checking time needs its own limit, because proofs are light in weight and slow to check. All of this has to be measured on household computers (open question G).

The rest of this section describes today's code. Full 1 MiB blocks at the target interval would add about 257 GiB of raw blocks a year. By size alone, 250-byte transactions fit about 35 a second on the lab chain, and about 26 on the networked node, which keeps a quarter of each block free of ordinary transactions. Neither number is a performance claim. Limits for a public network come from measuring sync time, disk, memory and bandwidth on ordinary Jamaican household computers. A change that shuts those computers out does not ship.

Adaptive block sizes, payment channels and rollups are **Later**, and only if sustained demand justifies them.

### 3.6 Lab chain and networked node

Both chains share the coin schedule, difficulty and goods-token rules. They differ in two places:

| Rule | Lab chain | Networked node |
|---|---|---|
| Exact tie in work | Lower block id | Lower hash of the proof-of-work seal, which the node knows sooner |
| Transaction that fails | Makes its block invalid; no fee is paid | Its changes are undone; the fee is still paid, which stops free spam |

Each network ships its first block as a fixed file (**Decided**). Different computers can compile the same rules to slightly different bytes, which would otherwise put them on separate chains.

### 3.7 How nodes find each other

A blockchain has no central server, so a new node has to be told about at least one other node. IANI follows Bitcoin Core, which uses five methods [[73]](#references) [[74]](#references).

| Method | In Bitcoin Core | In the IANI node |
|---|---|---|
| Built-in seeds | A list of nodes compiled into each release, used when DNS fails | `bootNodes` in the network's file. The list is empty until there is a node to put in it |
| DNS seeds | Domain names, run by volunteers, that answer with working nodes | `--dns-seed NAME` (**Built**). No name is set by default, because none exists yet |
| Asking peers | Nodes pass on the addresses they know | **Built**, through the SDK's Kademlia table |
| Remembered peers | `peers.dat`, saved every 15 minutes, with addresses forgotten after about 30 days | `peers.txt` in the node's data folder, with the same times (**Built**) |
| Opening the router's port | PCP and NAT-PMP, on by default | `--open-port`: PCP, NAT-PMP and UPnP, off by default (**Built**) |

It differs from Bitcoin in three ways:

- An IANI address includes the node's identity, so a node can tell that it reached the computer it meant to. DNS seeds therefore answer with `dnsaddr` text records at `_dnsaddr.NAME`, not plain IP addresses.
- Only peers that a node followed the chain with are saved. Bitcoin also keeps addresses it has only heard of.
- Opening a port exposes a home computer to the internet, and this node has not been audited. The person running it has to ask for that.

None of this removes the need for one node that anyone can reach. If every node is behind a home router, no newcomer can get in. Who runs the first of them is open question O. Whoever runs the first contacts can also choose what a newcomer sees first, so several independent ones are needed before a public network. Proof of work still protects a newcomer who reaches even one honest node.

## 4. Monetary policy

### 4.1 Supply

| Property | Value |
|---|---|
| Coin | IANI |
| Smallest unit | 1 IANI = 100,000,000 atomic units |
| Supply at genesis | 0 |
| Only source of new coins | Block rewards |
| Full block reward | 250 IANI |
| Slow start | Reward rises linearly over the first 43,200 blocks, about 60 days |
| Halving | Every 2,000,000 blocks, about 7.61 years |
| Total ever issued under this schedule | 994,600,124.69979200 IANI |
| Hard ceiling | 1,000,000,000 IANI |
| Founder, team or treasury share | None |
| Fees | 100% to the miner of the block |

Zero genesis supply, mining as the only source and no founder share are **Decided** and **Built**. The numbers are **Proposed** and also built. Whether supply should be finite at all is an open question (section 4.4).

IANI is the only named unit (**Decided**), and it is written the same for any amount: 2 IANI, 0.5 IANI.

The slow start limits the windfall for whoever hears about the network first. The gap between the schedule and the ceiling can never be minted by anyone.

### 4.2 Formula

For a block at height `h`, with genesis at height 0:

```text
U = 100,000,000                    atomic units per IANI
era(h)       = floor((h - 1) / 2,000,000)
scheduled(h) = floor(250 * U / 2^era(h))
subsidy(0)   = 0
subsidy(h)   = floor(scheduled(h) * h / 43,200)    when 1 <= h <= 43,200
subsidy(h)   = scheduled(h)                        when h > 43,200
```

Issuance follows block height, not the calendar. The dates below assume blocks arrive exactly on target.

| Milestone | Block | Reward in IANI | IANI in existence, rounded |
|---|---:|---:|---:|
| Genesis | 0 | 0 | 0 |
| End of day 1 | 720 | 4.17 | 1,502 |
| Slow start ends | 43,200 | 250 | 5,400,125 |
| Year 1 | 262,800 | 250 | 60,300,125 |
| Year 4 | 1,051,200 | 250 | 257,400,125 |
| Last block before the first halving | 2,000,000 | 250 | 494,600,125 |
| Last block before the second halving | 4,000,000 | 125 | 744,600,125 |
| End of schedule | | 0 | 994,600,125 |

Two independent implementations, `crates/rules` in Rust and `tools/reference.py` in Python, are compared on every pull request.

### 4.3 Price

IANI floats (**Decided**). It is not pegged to the Jamaican dollar or anything else. The protocol makes no promise of a price floor, a return, redemption from a reserve or a buyback. Airdrops and payments move coins that already exist and never create new ones.

### 4.4 Paying for security

Miners are paid by new coins plus fees. Once new coins run out, only fees pay for security, and nobody can promise that will be enough. The alternative is a small permanent reward. Ten IANI a block, for example, would add about 2.6 million IANI a year and end the hard ceiling. The two policies cannot both be true, so the choice is made in public before a testnet opens. It is open question A.

## 5. Goods tokens

"Goods token" is a working name. The mechanism in 5.1 to 5.3 is **Built** on the lab chain. The networked node's rules match the lab chain's in a test of random transactions. One full test sale, from listing to handover, has also gone through between separate home computers on a private test network.

### 5.1 What one is

A goods token is a claim on one real everyday thing from one named seller. It is not a share, a loan or a claim on the network, and only the seller owes the goods. It differs from a memecoin in one way: IANI is locked behind every unit.

### 5.2 Life of a token

1. **List.** A seller publishes what one unit redeems for, the price in IANI, the share taken at sale, how many units exist and when the listing expires.
2. **Buy.** The buyer pays the listed price. The seller receives the share taken at sale, never more than half. The rest is locked with the token.
3. **Send.** The holder can give, sell or trade the token to anyone.
4. **Present.** At the counter, the holder presents the token. The unit is locked so it cannot be spent elsewhere.
5. **Hand over.** The seller gives the goods and confirms. The unit is burned and its locked IANI goes to the seller.
6. **Or refund.** After the listing expires, whoever holds an unredeemed unit returns it for the locked IANI.

**One scan at the counter** (**Decided**, not built). Steps 4 and 5 can be one action, `redeem`:

- The holder's phone signs an order naming the network, the listing, the units, the seller and the last block at which it is valid. It shows this as a code. Nothing is sent yet.
- The seller's phone checks the signature and that the token is still held, then sends the order. The chain checks both again, burns the units and pays the seller the locked IANI less the network fee.
- The holder needs no IANI and makes no private payment. The seller's side needs no private proof either.
- An order works only once. It carries a number the chain remembers until the order expires, so a seller cannot send it again to burn other units under the same key. It lasts at most 10 blocks, about 20 minutes (**Proposed**). If the locked IANI is less than the fee, the order is refused.
- Until it is in a block, the holder could still move the token, and the seller would lose that sale. For a large order, the seller can ask for steps 4 and 5 as above, which lock the unit first. Each seller chooses that limit in their own wallet (**Proposed**).
- Once the seller has the order, they could send it without handing over the goods, as they can today with a presented token.

If a token is presented and the seller declines, the holder gets it back at once. If the seller says nothing, the holder can take it back after 30 blocks, about an hour, and refund it once the listing has expired.

**Example.** Miss P lists JERK: one quarter jerk chicken with festival, at 2 IANI, with 25% taken at sale. Ann buys one. Miss P gets 0.5 IANI towards ingredients and 1.5 IANI is locked. Ann presents the token at lunch, Miss P hands over the plate and confirms, the token is burned, and Miss P receives the 1.5 IANI. If Miss P never opened, Ann would get 1.5 IANI back after the listing expired and would be out 0.5 IANI.

### 5.3 Rules

| Rule | Why |
|---|---|
| At least half the price is locked | A seller who vanishes cannot take everything |
| A listing's price and terms never change; a new price is a new listing | Every unit of one token is worth the same, so they trade freely |
| The item is described in up to 96 bytes of plain text on the chain | The buyer has the promise in writing |
| Symbols are not unique; a token is identified by its id and its seller | Nobody can own the word JERK, and wallets must show who the seller is |
| No token can be called IANI | Goods tokens are never mistaken for the native coin |
| A listing lasts at most 525,600 blocks, about two years | Nobody's IANI is locked forever |
| Locked IANI always equals what the outstanding units are owed | Checked by the chain's own audit after tests |

### 5.4 What the chain cannot do

The chain cannot see whether food changed hands. It limits what a dishonest seller can take, and records how many units each seller sold, handed over and refunded. Buyers should know three things:

- The share taken at sale is not refundable by the protocol. A buyer's worst case is losing that share.
- A refund returns the locked IANI, not whatever the holder paid someone else for the token.
- A seller can confirm a handover that did not happen once a token has been presented, so holders present only at the counter.

Sellers carry a risk too. IANI floats, so if its price falls, they still owe food they already sold. Short expiry dates limit this. Whether that is enough for real sellers is open question E, and the biggest one in the design.

### 5.5 Trading

Trading goods tokens for IANI or for each other uses swap offers that complete in full or not at all (**Proposed**, milestone 4). Offers carry a price limit and a deadline, because a miner can see waiting transactions and choose their order [[20]](#references).

## 6. Accounts, transactions and fees

The list below describes what is built today, on test networks. Private payments replace it before the public network.

- **Accounts.** Each account is a public key with a balance and a counter. Whoever holds the key holds the account.
- **Signatures.** The lab chain uses Ed25519 (**Built**). The networked node accepts Ed25519, sr25519 and secp256k1 for now. LIGNUM uses Ed25519 (**Proposed**), and whether that stays the default is open question C. It affects hardware wallets, Ethereum tools and future swap services.
- **Replay protection.** Every transaction names the network's genesis hash, the account's counter and the last block at which it is valid. Signatures carry a fixed prefix, so a login or document signature can never be replayed as a payment. The genesis hash covers the network's rules, so lab, testnet and later networks never accept each other's transactions. The networked node also allows transactions with no expiry, and forgets an account's counter when its balance reaches exactly zero. If that account is funded again, an old transaction without an expiry could be replayed. LIGNUM always sets an expiry of about 64 blocks and will not empty an account (**Proposed**). That protects its users, not people using other software, so open question J stays open.
- **Fees.** The lab minimum is 100 atomic units per encoded byte, all paid to the miner (**Built**). The networked node charges the same per byte plus a placeholder for execution, to be set from measurements (**Proposed**). Nothing is burned.

### Private payments

Every IANI payment hides its sender, receiver and amount, with no public option (**Decided**, not built). Test networks use public accounts until this replaces them.

| Part | Design | State |
|---|---|---|
| Money | Separate private coins ("notes") in one pool that starts empty, instead of account balances | Decided |
| Who paid | Hidden among every coin in the pool. A one-time marker stops double spending | Decided |
| Base | Zcash's Orchard protocol as corrected for Ironwood: written in Rust, no trusted setup, live since July 28, 2026, supply rule machine-checked [[66]](#references) [[67]](#references) | Decided, subject to a trial of the library |
| Mining reward | Held under a one-time key, named in the header where the miner's account is today, and collected as a private coin after 100 blocks. The amount is public and checked against the schedule | Decided |
| Seller payouts, refunds, failed purchases | Held on the chain until the owner collects them (below) | Decided |
| Fee | Public, paid to the miner | Proposed |
| Viewing keys | The holder can let someone see their payments without being able to spend | Proposed |

What this changes and costs:

- **Supply.** Nobody can add up balances. Total supply rests on public rewards and on the proofs being sound. An outside audit of this part is required before any network with real value.
- **Size.** A payment in Zcash's format with two actions takes about 9.2 kB [[68]](#references). With block weight, about 1.8 fit in a second, against 26 for today's 250-byte transfers (section 3.5).
- **Keys and wallets.** Orchard uses its own key type, so Ed25519 accounts do not carry over. A wallet has to scan new coins to find its own, and make proofs on the phone.
- **The node.** The Polkadot SDK's account, nonce and fee modules no longer fit payments. Mining, difficulty and fork choice do not change.
- **What still leaks.** Internet addresses, timing, fees and public goods actions.

**Held until collected** (**Decided**, not built). A private coin needs a proof made for its receiver. The chain cannot make one for a seller who is offline or a holder it does not know, so it records an amount, a key and the first block in which it can be collected. The owner later sends `collect`, which moves the amount into the private pool as a coin of theirs.

| What | Held under | Can be collected |
|---|---|---|
| Mining reward and fees | A one-time key the miner puts in the header | After 100 blocks. A private spend does not show which coin it was, so the wait has to be enforced here |
| Seller's share at sale | The shop's key, added up per listing | At once |
| Locked IANI at handover, less the fee in a one-scan handover | The shop's key, added up per listing | At once |
| Refund after expiry | The unit's one-time key | At once |
| Purchase that fails | The buyer's one-time key. The price, less the fee | At once |

- The miner needs no private proof while mining, and none has to be remade when a block's fees change.
- The fee for collecting comes out of the amount, so nobody needs other IANI first (**Proposed**).
- A held amount never lapses (**Proposed**). It takes up space until it is collected.
- After every block, the private pool, the IANI locked in listings and everything held must add up to the coins issued. This shows if more left the pool than went in. It does not show fake coins still inside it.
- The amount is visible until it is collected, and so is the time. Collecting several at once shows that they belong together, so a wallet should collect rewards and refunds one at a time (**Proposed**).

**Goods tokens.** Listings stay public, because they are offers to everyone, and so do each seller's counts of units sold, handed over and refunded. The locked IANI is public per listing, so it can still be checked. Who bought is hidden (**Decided**). Hiding how a unit moves between holders is harder. Zcash's extension for other assets, ZIP 226, is specified but was not live in November 2026 [[69]](#references). A simpler start is a fresh one-time key for each unit, which hides the person but shows that the unit moved (open question M).

### Sponsored fees

A person holding a free meal token should not have to buy IANI to use it. A sponsor, usually the seller, can sign to pay the fee from IANI it already owns (**Proposed**, milestone 3). The holder still signs the action, and the sponsor signs for that exact action, a maximum fee and an expiry. A sponsor can limit its total spend and the actions it covers. It never gains control of the holder's tokens, and miners are paid as usual.

At the counter no sponsor is needed: in a one-scan handover (section 5.2) the fee comes out of the locked IANI. Sponsors remain for other actions, such as giving a token to someone else.

### Other assets and contracts

General-purpose smart contracts are **Later**. A coin and goods tokens do not need them, and they add most of the risk. If demand appears, Ethereum-compatible execution on the Polkadot SDK is the first candidate [[21]](#references), tested on a separate network. Collectibles, tickets and access passes can follow the goods-token pattern first.

The whitepaper keeps the 2024 paper's limits for contracts (10,000,000 gas, 24,576 bytes of code, 1,024 calls deep) and its audit, test and upgrade rules. They are **Proposed**: nothing enforces them, and they need measuring before contracts are added. Its cultural voting figures and monitoring settings are for groups and node operators, not rules of the chain. Cultural records are **Later**.

## 7. Implementation

| Piece | Choice | State |
|---|---|---|
| Consensus rules | One Rust crate of pure functions, with no clock, network or signature code | Built |
| Lab chain | One-machine reference chain: RandomX mining, signatures, fork choice | Built |
| Networked node | Standalone chain on the Polkadot SDK, using the rules crate | First version; a Windows PC, a MacBook and a Windows laptop have mined one chain together; not audited |
| Mining library | RandomX reference implementation through a thin Rust wrapper | Built |
| Client SDK | TypeScript first, for web and mobile | Proposed |

Using the Polkadot SDK does not make IANI part of Polkadot. It uses no relay chain, validator set, DOT or parachain slot. The SDK's standalone template ships with authority-based block production, a finality vote and an administrator key [[22]](#references). All three are removed and replaced with proof of work [[23]](#references). The audit covers what privileged calls can do, not just whether a module with that name is present.

Given the same successful transactions, the lab chain and the networked node must end with the same balances. A second version of the rules, written in Haskell in `model/`, must also agree with the Rust on the same random transactions, on every change. It covers today's public balances, fees, rewards and goods tokens. Tests cover these properties:

- New IANI equals the schedule exactly, and nothing else creates any.
- All balances, unspendable rewards and locked IANI add up to the coins issued.
- Each goods token is redeemed or refunded at most once.
- A failed transaction changes nothing except, on the networked node, the fee. A reorganisation undoes everything it should.
- Replayed, wrong-network and unauthorised transactions fail.

No new cryptography is invented here. Dependencies are pinned, and public releases are reproducible, with checksums.

## 8. LIGNUM and applications

### 8.1 LIGNUM

LIGNUM is a phone-first, self-custodial wallet. A first version is in `wallet/`. It is a web page that covers the list below except someone else paying the fee (**Built**, for test networks only and not audited). A phone app in `mobile/` does the same with the same key and signing code (**Built** for Android, same limits). App sign-in and fingerprint unlock are still **Proposed**.

- Keys are made and kept on the device, with backup and restore. No server receives them.
- It shows IANI and goods tokens, with each token's seller, expiry and locked IANI.
- The holder presents a token by QR code, and the seller confirms. The code carries a signature that is good for two minutes, so the seller can tell the person who placed the order from someone who only knows its number.
- Every approval shows the network, action, amount, recipient, fee and who pays it, in plain words.
- Payments show as pending, included or confirmed. An unconfirmed payment is never shown as final, though a seller may choose to accept the risk on a small sale.
- Users can switch to another node or run their own. The wallet believes what its node says about listings and balances, so the choice of node matters (open question K).

Signing in to an app with LIGNUM proves control of a key and nothing more. It gives no permission to spend, and it does not prove a name or nationality. Sign-in messages name the app and the network and expire. Fingerprint or face unlock protects the key; it is not itself the signature.

### 8.2 Discover

Discover is a map of sellers who chose to be listed, with quests such as "visit three sellers, unlock a sponsored meal" (**Proposed**, milestone 4). Searching never sends or stores an exact location. Location alone never proves that someone qualifies for something, so sellers can show a changing code at the counter instead. Nobody is asked to mine or spend on a phone they were given.

### 8.3 Applications around the chain

These can follow once the wallet and goods tokens work (**Later**):

- Event tickets, access passes and collectibles from Jamaican artists. A record proves that a file existed unchanged. It does not prove authorship or transfer copyright.
- A simple business directory, so buyers can recognise a seller. It is not company registration.
- Service agreements between people and AI agents, including through ScholarCal, with a scope, a budget and an expiry agreed before money is locked.

## 9. Getting and exchanging IANI

People can get IANI by mining, by selling something for it, as a gift or airdrop, or by buying it from someone who has it. No exchange account is needed to own, mine, send or verify IANI.

Buying and selling IANI for cash is a separate, regulated business. It does not start before a security audit and advice from a Jamaican lawyer (**Decided**). When it does, these rules apply:

- **JamExchange** is an optional business. It does not issue IANI and is not a central bank.
- **JamAnchors** are independent authorised providers that take deposits and pay out cash under their own terms. Stellar's anchor interfaces are a useful model [[12]](#references).
- Customers' money, the operator's own money and the operator's stock of IANI are accounted for separately. Customer deposits are not revenue.
- A reserve held by an operator belongs to that operator. It gives IANI holders no claim, and the chain cannot prove it exists.
- Every quote shows the total cost, the amount received, who provides it and when it expires.

For example, if a sponsor has J$50,000 and willing sellers ask J$10 for 1 IANI, it can buy up to 5,000 existing IANI before fees and give 100 people up to 50 IANI each. No coins are created.

Diaspora payments, stablecoin routes, Jamaica's JAM-DEX and card services all depend on providers agreeing and being licensed. None is assumed, and none is needed for the chain to work.

## 10. SDKs and other networks

### 10.1 SDKs

- The **IANI SDK** talks directly to a node: accounts, signing, blocks, balances and goods tokens. It needs no account or API key from anyone. JamPay's checkout button is built on it (**Proposed**, milestone 5).
- The **Sovereignty SDK** gives applications one interface across several networks while showing which network they are on (**Later**).

Assets are always identified by network and id, never by ticker alone. An unsupported route fails with an error instead of guessing.

### 10.2 Connecting to other chains

All of this is **Later**. Four different things are often called "interoperability":

| Kind | What happens | Main risk |
|---|---|---|
| External access | The wallet signs on another chain, with that chain's rules and fees | The other chain's own |
| Native swap | Real IANI is exchanged for another chain's real coin | Swap service, liquidity, both chains reorganising |
| Bridge | IANI is locked here and a stand-in is issued elsewhere | The bridge itself; bridges are frequent targets [[24]](#references) |
| Message | An event on one chain authorises a limited action on another | Whoever or whatever verifies the event |

**External access.** The wallet would hold a separate account on each network, always showing which one is in use. Ethereum's EIP-1193 and Sui's Wallet Standard are the interfaces to support [[25]](#references) [[26]](#references), with CAIP identifiers for networks and accounts [[27]](#references).

| Network | First use |
|---|---|
| Ethereum | Existing apps, and testing Ethereum-style signing |
| Polygon | Stablecoin payments and existing apps, with fees in POL |
| Sui | Sui accounts, apps and objects |
| Stellar | Cash services and payment routes |
| XRP Ledger | Assets and liquidity available there |
| Midnight | Private proofs (section 11) |

**Payment routes.** A route might let a visitor pay in a stablecoin while the seller receives IANI that already exists, or let someone abroad pay a Jamaican seller through a local cash service. Quotes show the full cost, the minimum received and the deadline. No provider is assumed to support IANI.

### 10.3 Bridges, messages and Agglayer

A typical bridge locks IANI here and issues a stand-in on another chain, then burns the stand-in to unlock the original. The stand-in is a different asset with different risks. Any bridge must:

- Prove that stand-ins never exceed locked IANI.
- Wait long enough for proof-of-work reorganisations, and use each deposit once.
- Cap the value at risk, and stop only its own funds when something fails.
- Publish who or what verifies events, and how people get out if it closes.

Agglayer is worth studying because it accounts for each connected chain separately [[17]](#references). A new proof-of-work chain is not accepted automatically: it would need suitable proofs, data and settlement rules. Polygon's CDK, a kit for launching dedicated chains, is a precedent only if one application ever outgrows the main chain [[28]](#references).

A bridge or swap failure must never stop mining or ordinary payments, and no connection adds a mint, seizure or pause power. A screenshot, web request or price feed is not proof that something happened on another chain.

## 11. Data sovereignty and Midnight

### 11.1 The idea

A person should be able to prove one fact without handing over the document behind it. Midnight is a network built for this. Private data stays with the user, and a zero-knowledge proof shows only that a stated rule was met [[18]](#references). Its contract language, Compact, makes a developer declare explicitly anything that becomes public [[29]](#references).

Midnight's mainnet has been live since March 2026. As of November 2026, its blocks were produced by permissioned operators, while anyone could deploy contracts [[30]](#references). Kingston-based Yaad Labs and the Midnight Jamaica community run developer education locally [[31]](#references). They are possible collaborators. No partnership exists.

IANI does not depend on Midnight and does not use its NIGHT or DUST tokens. Private payments are IANI's own (section 6). Midnight is for proving a fact about a person, which a private payment cannot do.

### 11.2 A place to build apps

Midnight is also where private apps around IANI can be built (**Later**, after the first claim below). Contracts are written in Compact, which is based on TypeScript, and the Midnight.js libraries deploy them and keep private state encrypted on the user's side [[70]](#references) [[71]](#references). This is the base for the creative layer: art, music and crafts as NFTs, tickets, private voting and community apps. IANI's own chain stays small and does not need general contracts for it.

What has to be solved or said plainly:

- An app on Midnight pays Midnight's fees in DUST, which comes from holding NIGHT. Someone has to cover that for users.
- Paying in IANI inside such an app needs a safe link between the two networks. None exists yet, and section 10's rules for bridges apply (open question N).
- Midnight runs an app's rules and proofs. Websites and large files still need hosting somewhere else.
- These apps depend on Midnight. IANI does not.

### 11.3 First use: one claim per person

The first integration is a one-per-person airdrop (**Proposed**, milestone 6):

1. An issuer the campaign trusts checks a fact, such as finishing a workshop, and gives the person a signed credential privately.
2. The person approves a request that states what will be proved, to whom and for which campaign.
3. Their device makes a proof, along with a one-time marker that works only for that campaign. The marker is never a hash of an ID number.
4. The proof is checked, the marker is recorded, and the IANI or goods token already set aside is released to the recipient named in the claim.
5. Unclaimed funds go back to the sponsor after the deadline.

A proof shows that a rule was met. It cannot show that the issuer told the truth, or stop an issuer giving one person two credentials. People without a capable phone need another route that is just as private.

### 11.4 How an approval reaches IANI

| Method | What is trusted | State |
|---|---|---|
| The app checks the proof, and the sponsor pays separately | The app | Proposed for prototypes |
| A named verifier signs an approval for one campaign with a limited budget | That verifier, up to that budget | Proposed for milestone 6 |
| The network checks the proof itself | The proof system and its audit | Later |

### 11.5 Rules for private data

- Prefer making proofs on the user's own device. A remote prover may see the private inputs [[32]](#references), so using one needs clear consent.
- Keep private data out of logs, web addresses, analytics and crash reports.
- Back up private data separately from the wallet key. Losing it can make a proof impossible.
- Use existing audited tools.
- Say plainly what still leaks. Timing, network addresses and repeated use of one account can link activity.

## 12. Infrastructure sovereignty

People should be able to run what they rely on. In practice:

- The node, wallet and explorer are open source and can be hosted by anyone.
- Releases are signed and reproducible, and downloadable from more than one place.
- Several independent operators run the first-contact nodes and public query servers.
- Learning materials, releases and static app pages can be mirrored by community centres, by ordinary websites or over IPFS [[33]](#references).

IPFS addresses content by its hash. It does not keep a file online unless someone hosts it, and it is not private. Personal records never go there. A matching hash proves the bytes are the ones expected, not that the software is safe.

Apps are published as signed packages (**Proposed**). A package names the app, its publisher's key, its content hash, its version, the networks it uses, the permissions it asks for, what it makes public, where copies are and when it expires. A wallet checks this before opening the app. How a publisher replaces a lost or stolen key is still to be designed.

Volunteers can mine, run a full node, host a mirror or teach. Only mining is paid by the protocol. Other work can be paid from grants or ordinary fees, never from newly created coins. Home addresses and exact device locations are not published.

## 13. Community distribution

Airdrops use IANI that has already been mined. A sponsor buys it, mines it or is given it, then locks it for a campaign. Each campaign publishes who can claim, how much, until when and what happens to the remainder. Unclaimed funds go back to the sponsor or to the use stated at the start, following the pattern of Stellar's claimable balances [[11]](#references).

Priorities:

- Refurbished computers and community mining and node operation.
- Donated phones, with no obligation to hold, trade or mine.
- Workshops across all fourteen parishes on programming, Linux, digital safety and wallet security.
- Sponsored meals and goods tokens from local sellers.
- Digitising cultural work, led by the artists.
- Youth technology education without speculation, and without exposing children's finances or location.

A community fund can control its own money through several signers. It has no power over the protocol or other people's coins. Later international users are not exit liquidity for early ones. Success means skills, working sellers and useful infrastructure, even if IANI never gains market value.

## 14. Governance, upgrades and forks

### 14.1 No administrator

There is no administrator key, pause, seizure, forced upgrade or mint call (**Decided**, **Built** in the lab). The networked node must pass an audit showing the same before any public network opens.

### 14.2 How rules change

Before a public network exists, a change to the design is a pull request that edits this document, with the reason recorded in [decisions.md](decisions.md).

After that, changing a consensus rule means a fork, so it goes through an IANI Improvement Proposal (IIP), modelled on Bitcoin's process [[34]](#references). An IIP states the problem, alternatives, exact specification, security effects, test vectors and activation point. Editors keep the process tidy and have no power to approve rules. Each node operator chooses which rules to run. Token holdings give no vote.

A change to coin issuance needs its own IIP and independent economic and security review.

### 14.3 Forks

People can disagree and split a network, as Bitcoin and Bitcoin Cash did in 2017. That right is part of being permissionless. A contentious fork needs a new network identity and protection against replaying transactions on the other side. A shared genesis hash alone cannot separate two forks. If an application fails, it is repaired within that application. The base layer does not reverse history for it.

Community groups can vote on their own budgets, one verified member to one vote if they like. Those votes never reach the protocol.

## 15. Law and personal data

This section is not legal advice.

Jamaica's Parliament passed a Virtual Asset Service Providers law in October 2026, and the Senate affirmed its licensing regulations on October 30, 2026 [[35]](#references). The Financial Services Commission's June consultation proposed licence classes that included exchanges, cash conversion and wallet services [[36]](#references). A Jamaican lawyer needs to confirm which rules are in force and how they apply to LIGNUM, goods tokens, airdrops and any exchange. The Bank of Jamaica also runs a regulatory sandbox for financial technology [[37]](#references). Services aimed at people in the United States or elsewhere need separate advice.

Proof of work and open-source code do not remove a business's legal duties. A business that must verify identities does so off the chain and keeps those records itself. Running a node, mining or holding a key requires no registration with any project business.

Personal data follows Jamaica's data protection standards [[38]](#references): collect little, protect it and delete it when it is no longer needed. The public ledger cannot delete anything. Identity numbers, hashes of them, home addresses, exact locations and private records therefore never go on it.

## 16. Security and launch gates

### 16.1 Main risks

| Risk | What it means | Response |
|---|---|---|
| Rented hash power | A young chain with little mining can be attacked cheaply, reversing recent payments | Measure attack cost, scale the value at risk to it, wait for more confirmations |
| Hidden mining concentration | One party may control more than it appears to | Watch and publish estimates; treat 25% of observed work as a trigger to investigate |
| Dishonest seller | Takes the share paid at sale and disappears | Half-price limit, public seller record, short expiry |
| IANI price swings | Sellers owe goods worth more than they were paid | Short expiry; open question E |
| Transaction ordering | Miners can profit by reordering trades | Price limits and deadlines on swaps |
| Lost or stolen keys | Nobody can reverse it | Tested backup and restore, clear signing screens |
| Compromised software | A bad release reaches many users | Reproducible builds, signatures, more than one publisher |

Many nodes in many parishes make the network harder to shut down, but they do not raise the cost of a mining attack. Only honest hash power does. Even a majority miner cannot create extra coins or spend someone else's, because full nodes reject those blocks.

### 16.2 Before a public testnet

- Two implementations agree on issuance and difficulty, and both chains agree on balances.
- Three nodes and two miners on separate machines stay in agreement through a disconnect and a reorganisation.
- Open questions A to D are settled.
- Memory, disk, sync time and hash rate are measured on older desktops.

### 16.3 Before any network with real value

- At least 60 days of public testnet, the last 30 without a critical fault.
- At least 20 independent miners in at least five parishes, plus some abroad.
- An external security audit of consensus, node and wallet, including a search for hidden privileged powers.
- Attack drills covering rented hash power, bad clocks and network splits.
- At least two independently built clients or verifiers, and several independent first-contact nodes.
- Legal review of the wallet, goods tokens and airdrops.

### 16.4 Fair launch

The formula, genesis settings, test vectors and software are published well before the announced start. Testnet coins never convert. Starting difficulty is set from public testnet measurements. Mining starts for everyone at once, from zero supply, with no private mining beforehand and no price or profit claims.

## 17. Roadmap

The order is **Decided**. Dates are deliberately absent. Tasks for each milestone are in [roadmap.md](roadmap.md).

| Milestone | What a person can do at the end |
|---|---|
| 1. Lab chain | Run mining, payments and the jerk chicken flow on one computer |
| 2. Networked node | Mine one chain together from several computers |
| 3. LIGNUM and the counter | Redeem a plate of food from a phone, without owning IANI for fees |
| 4. Market and Discover | Trade JERK for APPLE, and find sellers nearby |
| 5. Public testnet | Join from any parish |
| 6. Midnight | Claim a one-per-person airdrop without revealing who they are |

Goods tokens come before Midnight because they are the reason people would come. A network with real value, cash exchange, a Jamaican dollar reserve and bridges all wait for the gates in section 16 and outside review.

## 18. Open questions

| # | Question | Needed by |
|---|---|---|
| A | Finite supply, or a small permanent reward to pay for security? | Public testnet |
| B | Difficulty half-life: 6, 12, 24 or 48 hours? | Public testnet |
| C | Default signature type for the wallet: Ed25519, sr25519 or secp256k1? | LIGNUM |
| D | Starting difficulty | Public testnet |
| E | IANI floats, so a listing's price can drift from what the food costs. Is a short expiry enough for sellers? | Seller app |
| F | The final name for goods tokens | Seller app |
| G | Block size, execution limit and fee weights, from measurements | Public testnet |
| H | How a sponsor's approval is limited, and what happens if it runs out | LIGNUM |
| I | Which verifier, credential and claim design to use with Midnight | Midnight |
| J | Replay after an account is emptied: should wallets always set an expiry, or should the node remember such accounts? | LIGNUM |
| K | Buying names a listing only by its number. Should it also carry the most the buyer will pay, so a false node or a reorganisation cannot swap the listing? | Public testnet |
| M | Do goods tokens start with one-time keys, or wait for private assets? **Proposed:** start with one-time keys | Public testnet |
| N | How does someone pay in IANI inside an app built on Midnight? | Apps on Midnight |
| O | Who runs the first nodes that anyone on the internet can reach, and who runs a DNS seed? **Proposed:** home computers of the first testers, then several run by independent people | Public testnet |

Answers are recorded in [decisions.md](decisions.md) and then written into this document.

## Appendix A. What we derive from other chains

IANI has its own consensus, coin and rules, and it builds on what earlier networks proved. This appendix lists each one, what is taken from it, and what is deliberately different. The section 1 labels apply here too. An idea without a label is **Later**.

### Bitcoin

- **Mining open to anyone, and every node checks every rule** (**Built**). Sections 3 and 6.
- **A public, fixed issuance schedule with halvings** (**Built**). IANI halves every 2,000,000 blocks, against Bitcoin's 210,000, because blocks come every two minutes.
- **Rewards that cannot be spent until buried** (**Built**). IANI uses the same 100-block wait [[39]](#references).
- **A public improvement process** (**Decided**). IIPs follow the BIPs [[34]](#references). Editors organise; node operators decide.
- **Block weight** (**Decided**, not built). SegWit counts signature data at a quarter of other data [[40]](#references). IANI does the same for proofs and signatures (section 3.5).
- **Different here:** RandomX in place of SHA-256, so ordinary computers can take part.

### Bitcoin Cash

- **ASERT difficulty** (**Built**), including its integer-only design and published test vectors [[4]](#references).
- **Adaptive block size** as the main precedent if demand ever justifies bigger blocks [[41]](#references). Any version here needs hard upper and lower limits, a slow rate of change, resistance to miners filling their own blocks, and proof that household computers keep up.
- **A lesson about splits.** Bitcoin and Bitcoin Cash shared one history until August 1, 2017, then divided over scaling [[42]](#references). Lasting technical disagreement can become a permanent fork, which is why section 14 covers forks.
- **Different here:** the block limit is fixed at launch, and counted by weight.

### Monero

- **RandomX mining** (**Built**) and the idea that a network belongs to people with ordinary computers [[2]](#references).
- **The two-minute block interval** (**Proposed**) [[3]](#references).
- **P2Pool**, which lets small miners share rewards without a pool operator [[19]](#references).
- **Tail emission**, the small permanent reward in open question A [[3]](#references).
- **Privacy for everyone, always on** (**Decided**, not built). Optional privacy makes the few who use it stand out.
- **Different here:** no ring signatures, which hide a sender among 16 possible coins. Monero is testing a replacement, FCMP++, that covers every coin on the chain. It had no mainnet date in November 2026 [[65]](#references).

### Zcash

- **Slow-start issuance** (**Built**), where the reward rises gradually at launch [[5]](#references).
- **Shielded payments** that hide sender, receiver and amount (**Decided** as the base for section 6).
- **A lesson about hidden supply.** A flaw in Zcash's Orchard pool from 2022 to 2026 could have created coins unseen. Its replacement, Ironwood, went live on July 28, 2026 with machine-checked proofs [[66]](#references).
- **Different here:** no founder reward and no public addresses.

### Ethereum

- **Standard token interfaces.** ERC-20, ERC-721 and ERC-1155 show why wallets, markets and explorers should treat every token the same way [[43]](#references) [[44]](#references) [[45]](#references). Goods tokens follow one common format from the start.
- **Readable signing** (**Proposed**). EIP-712 is the model for approvals that show the app, network and exact action [[46]](#references). Signing alone does not prevent replay, so counters and expiries are still needed.
- **Sponsored fees** (**Proposed**). ERC-4337's paymasters show how someone else can pay a user's fee [[47]](#references). IANI builds this in more simply (section 6).
- **Contracts and their tools.** If contracts are added, Solidity code could run here with its own addresses, state and liquidity, paying fees in IANI. It would not be connected to the copy on Ethereum [[6]](#references).
- **Predictable fees.** EIP-1559 separates a base fee from a tip, which makes quotes clearer [[48]](#references). A similar quote could be used here, but the whole fee would still go to miners.
- **Scaling by layers.** Rollups settle many payments in one transaction [[49]](#references). They need fraud or validity proofs, available data and a safe exit, and a separate chain that posts occasional records is not one.
- **A lesson about rescues.** After a contract failed in 2016, the DAO fork changed Ethereum's history and left two networks [[50]](#references). Here, failed applications are repaired within the application.
- **A lesson about ordering.** Miners can profit by choosing the order of trades [[20]](#references), so swaps carry price limits and deadlines.
- **Different here:** proof of work, no staking and no fee burning.

### Polkadot

- **The Polkadot SDK** (**Decided**). Its networking, storage, transaction pool and module system are the base of the networked node [[7]](#references).
- **Runtime modules that can be tested alone** (**Built**). Mining rewards and goods tokens are separate modules.
- **Versioned upgrades with migration checks.** The tools are useful, but an upgrade is still a rule change that node operators must choose.
- **XCM**, a shared format for messages between chains [[51]](#references). A format does not deliver a message or prove where it came from.
- **Different here:** no relay chain, shared security, DOT staking or token-weighted voting.

### Cardano

- **Written design reasons** (**Built**, in [decisions.md](decisions.md)) [[8]](#references).
- **Checking money rules against independent models** (**Built**). The coin schedule exists twice, and the node and lab chain are compared on random transactions.
- **Rehearsed upgrades.** Its hard-fork combinator is a precedent for planned transitions [[52]](#references).
- **Different here:** no stake pools.

### Avalanche

- **Separate networks for special purposes**, once an application truly needs one [[9]](#references).
- **Different here:** one chain first. Dividing a small mining community across several chains would make each easier to attack.

### TRON

- **Cheap, familiar payments and one common token format** [[10]](#references).
- **Fees a business can cover for its customers** (**Proposed**), without its stake-based resource system.
- **Different here:** open mining instead of a small set of elected block producers.

### Stellar

- **Claimable balances** (**Proposed**). A sponsor locks funds, the recipient claims them, and unclaimed funds return [[11]](#references). This is the model for airdrops in section 13.
- **Anchors** (**Proposed**). Independent businesses connect cash to the network through common interfaces for discovery, sign-in, identity checks, cross-border payment and quotes [[12]](#references). JamAnchors would follow this pattern.
- **Payments between regions.** Stellar is used to move money across borders, including into Africa [[72]](#references). An IANI payment has no notion of a border. Turning it into local money at either end still needs someone there who will trade (section 9).
- **Path payments.** A customer pays in one asset and a seller receives another, using offers along the way [[53]](#references).
- **Controls limited to one issuer's own asset** [[54]](#references). A regulated issuer might need them for its own token. They never apply to IANI, and a wallet must show them.
- **Different here:** no supply created at launch, and no trusted validator lists.

### Solana

- **Memecoins** (**Built**, as goods tokens). The idea of a token for jerk chicken came from them. Goods tokens keep the ease and add something to redeem, with IANI locked behind each unit (section 5).
- **One shared token program.** A new token on Solana needs no new code [[75]](#references). Goods tokens work the same way: a seller fills in a listing (**Built**).
- **Low fees.** Solana charges 5,000 lamports, or 0.000005 SOL, per signature, plus an optional priority fee [[77]](#references). IANI's fee is set by weight (section 3.5).
- **Local fee markets and parallel execution.** Transactions name the accounts they touch, so a rush on one does not raise fees for the rest [[75]](#references). With private coins there is less to name, so this needs study.
- **DeFi, NFTs and games.** Swaps come first (section 5.5). Collectibles can follow the goods-token pattern (section 6).
- **DePIN.** People earn by running real equipment, such as Helium's hotspots and Hivemapper's cameras [[76]](#references). Here only mining is paid by the protocol. Other services charge fees or use grants (section 12).
- **Different here:** proof of work, no fee burning, and two-minute blocks. Solana's blocks took about 0.21 seconds in December 2026 [[78]](#references), but a validator needs 256 GB of memory and a 2 Gbit/s connection [[79]](#references). Payment channels are the likely route to instant small payments here.
- This is inspiration only. IANI does not run on Solana, and no bridge to it is designed.

### XRP Ledger

- **Order books and pools working together**, with routes chosen by total cost [[55]](#references).
- **A native coin as a bridge between other assets** [[13]](#references). Trading JERK for APPLE could route through IANI when that is cheaper, but would never be forced to.
- **Different here:** open mining in place of trusted validator lists.

### Sui

- **Assets as objects** with an id, a type, an owner and a history [[15]](#references). This suits goods tokens, tickets and collectibles.
- **Several actions in one step** [[56]](#references). Pay, receive a token and get a receipt, all or nothing. This covers actions on the chain, never the physical handover.
- **Sponsored fees and easy sign-in** [[14]](#references). A person's first use should not require buying a coin. Optional sign-in with a familiar account needs study first [[57]](#references), and no single company's login can become required.
- **Paying for what stays stored** [[58]](#references). Long-lived data has a cost, so expired listings and campaigns should be cleaned up.
- **Running unrelated transactions in parallel** [[59]](#references), only once the one-at-a-time version is proven, and with identical results.
- **Different here:** proof of work, and no Move contracts unless demand justifies a second system.

### Polygon and Agglayer

- **One payment flow over many providers.** Polygon's Open Money Stack brings cash access, wallets, stablecoins and settlement together [[16]](#references). JamPay and JamAnchors could offer merchants the same simplicity, with each provider named.
- **Existing stablecoin and Ethereum-style apps** through a wallet connection to Polygon Chain [[60]](#references).
- **Containing damage.** Agglayer's pessimistic proof aims to stop a broken chain from withdrawing more than it deposited [[17]](#references). Any bridge here needs a limit like that.
- **A lesson about endings.** Polygon shut down its zkEVM Mainnet Beta in July 2026 [[61]](#references). Every outside connection needs an exit plan.
- **Different here:** POL is not needed for anything on IANI.

### Midnight

- **Proving a fact without showing the document** (**Proposed**, section 11) [[18]](#references).
- **A platform for a decentralized web** (section 11.2). Apps whose rules run on a shared network and whose private data stays with the user [[70]](#references).
- **Explicit disclosure.** A developer must say what becomes public [[29]](#references).
- **Fees separated from the coin people hold.** Holding NIGHT generates DUST, which pays fees and cannot be transferred [[62]](#references). IANI reaches a similar goal with sponsored fees, without a second token.
- **Familiar products on new rails.** Monument Bank's tokenized savings, announced in November 2026, mirror ordinary deposits, and the bank's own records stay official [[63]](#references). People should not need to understand the chain to use it.
- **Different here:** open mining instead of permissioned block producers.

### What none of this means

These are precedents, not partnerships. Copying an idea does not copy a network's security, liquidity or users, and no project named here has endorsed IANI.

## References

Links were consulted in December 2026. Cited projects are precedents, not endorsements.

1. [JamaicaCHAIN, original 2024 manifesto and whitepaper](history/original-manifesto/genesis-block.md)
2. [RandomX reference implementation and design](https://github.com/tevador/RandomX)
3. [Monero technical specifications](https://docs.getmonero.org/technical-specs/)
4. [ASERT difficulty algorithm specification and test vectors](https://reference.cash/protocol/forks/2020-11-15-asert)
5. [Zcash protocol specification, slow start](https://zips.z.cash/protocol/protocol.pdf)
6. [Ethereum Virtual Machine](https://ethereum.org/developers/docs/evm/)
7. [Polkadot SDK](https://github.com/paritytech/polkadot-sdk)
8. [Cardano design rationale](https://docs.cardano.org/about-cardano/evolution/cardano-design-rationale)
9. [Avalanche multi-chain architecture](https://build.avax.network/academy/avalanche-l1/avalanche-fundamentals/03-multi-chain-architecture-intro/03-L1)
10. [TRON TRC-20 and resource model](https://developers.tron.network/docs/resource-model)
11. [Stellar claimable balances](https://developers.stellar.org/docs/build/guides/transactions/claimable-balances)
12. [Stellar anchors](https://developers.stellar.org/docs/learn/fundamentals/anchors)
13. [XRP Ledger auto-bridging](https://xrpl.org/docs/concepts/tokens/decentralized-exchange/autobridging)
14. [Sui sponsored transactions](https://docs.sui.io/develop/transaction-payment/sponsor-txn)
15. [Sui object model](https://docs.sui.io/develop/objects)
16. [Polygon Open Money Stack](https://docs.polygon.technology/oms/overview)
17. [Agglayer pessimistic proof](https://docs.polygon.technology/interoperability/agglayer/core-concepts/pessimistic-proof/architecture)
18. [Midnight, what it is and how private state works](https://docs.midnight.network/what-is-midnight)
19. [Monero mining approaches, including P2Pool](https://docs.getmonero.org/interacting/mining/)
20. [Maximal extractable value](https://ethereum.org/developers/docs/mev/)
21. [Smart contracts on the Polkadot SDK](https://docs.parity.io/polkadot-sdk/customize-runtime/add-smart-contract-functionality/)
22. [Polkadot SDK standalone chain template](https://github.com/paritytech/polkadot-sdk-solochain-template)
23. [Substrate proof-of-work consensus crate](https://docs.rs/sc-consensus-pow/latest/sc_consensus_pow/)
24. [Blockchain bridges and their risks](https://ethereum.org/developers/docs/bridges/)
25. [EIP-1193 wallet provider interface](https://eips.ethereum.org/EIPS/eip-1193)
26. [Sui Wallet Standard](https://docs.sui.io/onchain-finance/asset-custody/wallets/wallet-standard)
27. [CAIP-2 chain identifiers](https://standards.chainagnostic.org/CAIPs/caip-2)
28. [Polygon Chain Development Kit](https://docs.polygon.technology/chain-development/cdk/index)
29. [Compact, explicit disclosure](https://docs.midnight.network/compact/reference/explicit-disclosure)
30. [Midnight consensus architecture](https://docs.midnight.network/concepts/network-architecture/consensus)
31. [Midnight and Yaad Labs in Jamaica](https://made-in.dev/blog/midnight-network-and-yaad-labs-bring-blockchain-privacy-innovation-to-jamaica)
32. [Midnight proof server and sensitive inputs](https://docs.midnight.network/guides/run-proof-server)
33. [IPFS persistence and pinning](https://docs.ipfs.tech/concepts/persistence/)
34. [Bitcoin improvement proposal process](https://github.com/bitcoin/bips/blob/master/bip-0003.md)
35. [Jamaica Information Service, virtual assets regulations approved in the Senate](https://jis.gov.jm/features/virtual-assets-regulations-approved-in-the-senate/)
36. [Financial Services Commission of Jamaica, licensing consultation paper, June 2026](https://www.fscjamaica.org/wp-content/uploads/2026/06/2.-Public-Consultation-Paper-Proposed-Licensing-Regime-and-Regulatory-Measures-for-VASPs.pdf)
37. [Bank of Jamaica regulatory sandbox](https://boj.org.jm/core-functions/financial-system/payment-systems/sandbox/)
38. [Jamaica Office of the Information Commissioner, data protection standards](https://www.oic.gov.jm/page/data-protection-standards)
39. [Bitcoin developer guide, block chain](https://developer.bitcoin.org/devguide/block_chain.html)
40. [BIP 141, Segregated Witness](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki)
41. [Bitcoin Cash 2024 upgrade, adaptive block size limit](https://upgradespecs.bitcoincashnode.org/2024-05-15-upgrade/)
42. [Bitcoin Cash upgrade history](https://bitcoincash.org/en/upgrade-history/)
43. [ERC-20 token standard](https://ethereum.org/developers/docs/standards/tokens/erc-20/)
44. [ERC-721 unique token standard](https://ethereum.org/developers/docs/standards/tokens/erc-721/)
45. [ERC-1155 multi-token standard](https://ethereum.org/developers/docs/standards/tokens/erc-1155/)
46. [EIP-712 typed data signing](https://eips.ethereum.org/EIPS/eip-712)
47. [ERC-4337 account abstraction and paymasters](https://eips.ethereum.org/EIPS/eip-4337)
48. [EIP-1559 fee market](https://eips.ethereum.org/EIPS/eip-1559)
49. [Zero-knowledge rollups](https://ethereum.org/developers/docs/scaling/zk-rollups/)
50. [EIP-779, the DAO fork](https://eips.ethereum.org/EIPS/eip-779)
51. [Cross-consensus message format](https://paritytech.github.io/xcm-docs/overview/format.html)
52. [Cardano hard forks](https://docs.cardano.org/about-cardano/evolution/about-hard-forks)
53. [Stellar path payments](https://developers.stellar.org/docs/build/guides/transactions/path-payments)
54. [Stellar asset issuer controls](https://developers.stellar.org/docs/tokens/control-asset-access)
55. [XRP Ledger automated market makers](https://xrpl.org/docs/concepts/tokens/decentralized-exchange/automated-market-makers)
56. [Sui programmable transaction blocks](https://docs.sui.io/develop/transactions/ptbs/prog-txn-blocks)
57. [Sui zkLogin](https://docs.sui.io/sui-stack/zklogin-integration/)
58. [Sui storage](https://docs.sui.io/develop/sui-architecture/sui-storage)
59. [Sui consensus and parallel execution](https://docs.sui.io/develop/sui-architecture/consensus)
60. [Polygon Chain overview](https://docs.polygon.technology/pos/overview)
61. [Polygon zkEVM Mainnet Beta sunset notice](https://polygon.technology/polygon-zkevm)
62. [Midnight DUST architecture](https://docs.midnight.network/concepts/dust-architecture)
63. [Monument Bank, tokenized savings announcement](https://www.monument.co/blog/monument-launches-tokenised-savings)
64. [Iyaric, on the meaning of "I and I"](https://en.wikipedia.org/wiki/Iyaric)
65. [FCMP++ status](https://blog.monerica.com/articles/what-is-fcmp-plus-plus)
66. [Formal verification of Zcash Ironwood](https://tachyon.z.cash/blog/ironwood-verification-complete/)
67. [Ironwood is live on Zcash](https://zodl.com/ironwood-is-live-on-zcash/)
68. [ZIP 225, transaction format and sizes](https://zips.z.cash/zip-0225)
69. [Zcash Shielded Assets, status](https://zechub.wiki/zcash-tech/zcash-shielded-assets)
70. [Building on Midnight with Compact](https://midnight.network/blog/Developer-Experience)
71. [Midnight.js](https://docs.midnight.network/sdks/official/midnight-js)
72. [Flutterwave, Europe to Africa payments on Stellar](https://stellar.org/press/flutterwave-enables-new-europe-africa-payment-corridors-via-stellar)
73. [Bitcoin Core 31.1, `net.cpp`: DNS seeds, fixed seeds, saved peers and port mapping](https://github.com/bitcoin/bitcoin/blob/v31.1/src/net.cpp)
74. [Bitcoin Core, how the built-in seeds are made](https://github.com/bitcoin/bitcoin/blob/master/contrib/seeds/README.md)
75. [Solana for Ethereum developers](https://solana.com/developers/evm-to-svm/complete-guide)
76. [DePIN on Solana](https://solana.com/solutions/depin)
77. [Solana fee structure](https://solana.com/docs/core/fees/fee-structure)
78. [Solana after Alpenglow, measurements](https://blog.stake.fish/solana-after-alpenglow-data/)
79. [Solana validator requirements](https://docs.anza.xyz/operations/requirements)
