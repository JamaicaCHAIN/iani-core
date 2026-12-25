# IANI: A Decentralized Digital Infrastructure for Everyone's Economic Future

## Abstract

This white paper introduces IANI, said "I an' I", a modified Bitcoin-based blockchain infrastructure designed to accelerate digital transformation and give people everywhere an equal place in the digital economy. It includes:

- Proof of work that ordinary computers can mine
- Payments that are private for everyone
- A base for a decentralized web
- Cultural heritage preservation
- Tokens that can be redeemed for real, everyday goods

IANI is the name of the network and of its coin. It comes from the Rastafari "I and I", which speaks of people as one.

## Table of Contents

- [Founding Declaration](#founding-declaration)
- [1. Introduction](#1-introduction)
- [2. Technical Architecture](#2-technical-architecture)
- [3. Key Features](#3-key-features)
- [4. Economic Model](#4-economic-model)
- [5. Security Considerations](#5-security-considerations)
- [6. Governance](#6-governance)
- [7. Technical Specifications](#7-technical-specifications)
- [8. Future Development](#8-future-development)
- [9. Conclusion](#9-conclusion)
- [References](#references)
- [Appendix](#appendix)

## Founding Declaration

This is the declaration IANI began from, written on December 1, 2024, when the project was called JamaicaChain. Its words are kept exactly as they were.

The declaration speaks of a genesis block and a launch, but neither has happened yet. IANI has no genesis block today. It will be created when the public network starts.

```text
██████████████████████████
  ██                          ██
██      ████████    ████████    ██
██      ██ ○○ ██    ██ ○○ ██    ██
██      ████████    ████████    ██
██          ████████████        ██
██            ██████            ██
██          ██▀▀▀▀██           ██
  ██      ████████████       ██
    ██     ▄▄▄▄▄▄▄▄     ██
      ██              ██
        ████████████████
```

**December 1, 2024**

> In the digital dawn of our nation's future, we establish JamaicaChain not merely as a blockchain, but as a declaration of Jamaica's technological independence. For too long have our artists lost their rightful claims to their creations, our people paid excessive fees to move their own money, and our cultural heritage remained vulnerable to the tides of time.
>
> We hold these truths to be self-evident: that all Jamaicans deserve equal access to the digital economy, that our culture is our strength, and that technology should serve the people, not control them.
>
> Through this genesis block, we lay the foundation for:
> - A future where every parish has a voice
> - A system where artists truly own their creations
> - An economy where value flows freely within our shores
> - A platform where our culture is preserved eternally
> - A network built by Jamaicans, for Jamaicans
>
> Let it be known that on this day, we did not simply launch a blockchain - we ignited a digital revolution. From Port Royal to Portland, from Kingston to Montego Bay, this network shall stand as testament to Jamaica's innovation, preservation of our cultural sovereignty, and our unwavering march toward a digital future of our own design.
>
> For our artists, for our people, for our future.
>
> Out of many blocks, one chain.  
> One people, one chain, one destiny.
>
> Created by Ethan  
> In the spirit of Marcus Garvey's vision of self-reliance  
> And Bob Marley's dream of unity  
> We move forward, unstoppable  
> 🇯🇲

## 1. Introduction

### 1.1 Vision

IANI aims to create a robust digital infrastructure that powers the transition into a blockchain economy while preserving unique cultural identities and fostering financial inclusion.

It rests on three kinds of sovereignty:

- **Economic sovereignty.** Independently control and exchange value.
- **Data sovereignty.** Prove rights and eligibility without unnecessary disclosure.
- **Infrastructure sovereignty.** Participate in operating the systems people rely on.

### 1.2 Background

The evolution of digital currency and blockchain technology represents a four-decade journey of innovation, from which IANI draws key foundational principles:

#### 1.2.1 Historical Foundations

**Digital Privacy and Authentication (1983)**

David Chaum's groundbreaking work on blind signatures established the foundational cryptographic techniques that enable modern blockchain privacy. IANI's identity management system builds upon these principles: a person can prove what is needed without revealing who they are.

**Digital Currency Pioneers (1996)**

E-gold demonstrated the first successful implementation of digital currency backed by physical assets, processing billions in transactions during its peak. While E-gold ultimately faced regulatory challenges, and could be stopped because one company ran it, it provided valuable lessons that inform IANI's approach to:

- Secure asset backing mechanisms, with IANI locked behind every goods token
- Having no company in charge and no central reserve to seize
- Rules that anyone can check, instead of an operator's books

**Decentralized Consensus Innovation (1998)**

Nick Szabo's Bit Gold proposed the first decentralized digital currency system using proof-of-work, predating Bitcoin. IANI adapts several key concepts from Bit Gold:

- The importance of unforgeable costliness
- Secure property titles (applied to goods and cultural assets)
- Decentralized consensus mechanisms (modified for household computers)

#### 1.2.2 Modern Context

As blockchain technology reshapes the global financial landscape, communities everywhere stand at a crucial junction. By building on these historical foundations while introducing accessible mining, redeemable goods and cultural preservation mechanisms, IANI creates a bridge between:

- Traditional blockchain principles
- Modern financial requirements
- Unique cultural heritage
- Community structures

#### 1.2.3 Concepts Adapted from Other Networks

IANI has its own consensus, coin and rules, but it did not begin from nothing. The objective is to adopt proven design patterns without reproducing an entire existing blockchain.

Three convictions decide what is taken:

- **Work over wealth.** Power over the network is earned by doing work that anyone can do. It is not bought by holding coins.
- **Rules over rulers.** What can be written as a rule and checked by everyone should not depend on trusting someone.
- **Use over speculation.** A coin is worth having when it can get a person something real, such as a plate of food.

They stand on these principles:

- **No stake barrier.** Mining does not require purchasing or immobilizing IANI.
- **Founder independence.** Anyone may independently implement, inspect, verify and run the protocol. Founders have no exclusive minting, seizure, upgrade or block-production privilege.
- **Real utility before speculation.** Wallets, redeemable goods, merchant services and independently useful education are priorities regardless of IANI's market price.

| Network | Lesson |
|---|---|
| Bitcoin | Permissionless work, independent rule verification, predictable issuance and public improvement proposals |
| Monero | General-purpose CPU-oriented RandomX mining and community-operated miners |
| Zcash | Shielded payments, viewing keys and a slow start to mining rewards |
| Bitcoin Cash | Scaling disagreements can produce permanent forks; adaptive capacity and ASERT are researched precedents |
| Ethereum | General-purpose execution, composable asset standards, wallet authentication, gas accounting and Layer 2 settlement |
| Cardano | Explicit design rationale, rigorous engineering, documented governance and coordinated upgrades |
| Polkadot | Rust SDK, FRAME runtime modules, pluggable consensus, interoperability standards |
| Solana | Fast, low-cost transactions, one shared token program, memecoins, DeFi, NFTs, gaming and DePIN |
| XRP Ledger | Order books, AMMs and routing through intermediary liquidity assets |
| Stellar | Anchors, payment-provider standards, cross-asset paths, claimable balances and asset-issuer controls |
| TRON | Standard token interfaces, resource accounting and accessible payment UX |
| Sui | Typed objects, programmable transaction blocks, isolated execution, sponsored fees, modern wallet UX and state economics |
| Avalanche | Application-specific L1s and modular infrastructure |
| Polygon | EVM-compatible payment network, integrated payment orchestration, modular chain architectures and bridge risk isolation |
| Midnight | Programmable privacy, private/public state separation, selective disclosure, privacy-oriented dApp development |

The rest of this section says what each network does, and what IANI adapts from it.

**The foundation: who may write the ledger, and how money is made**

##### Bitcoin (2009)

Bitcoin is digital money with no company behind it. Miners compete to solve a puzzle about every ten minutes. The winner adds a block of payments to a public ledger and is paid in new bitcoin. Every node checks every block for itself and follows the chain with the most work. The reward halves every 210,000 blocks, so there will never be more than 21 million. Since 2017 it has measured blocks by weight: signatures, which are only needed to check a payment, count for a quarter of what other data does. It proved that strangers can keep one honest ledger if writing to it costs real work and checking it costs almost nothing.

**The idea:** trust can come from proof instead of permission. Strangers can keep one honest ledger if writing to it costs real work and checking it costs almost nothing.

IANI adapts:

- Open mining, where the chain with the most total work wins
- Full nodes that check every rule and are free to refuse a change
- A public issuance schedule that halves, every 2,000,000 blocks
- A 100-block wait before mined coins can be spent
- Block weight, where the proofs and signatures count for a quarter of other data
- Changes proposed and argued in public
- Restraint about upgrades, and capacity counted by cost instead of bytes alone

**Why:** nobody can print, freeze or confiscate money when nobody is in charge of it.

Bitcoin's own puzzle now needs specialised machines, so IANI uses a different one.

##### Monero (2014)

Monero is private digital cash. Every payment hides three things. One-time addresses hide who received it. Ring signatures mix the real sender with 15 decoys. The amount is encrypted, with a proof that nothing was created. Privacy is on for everyone, so using it makes nobody stand out. Its mining algorithm, RandomX, runs small random programs that suit an ordinary processor, and a block arrives about every two minutes.

**The idea:** a network belongs to the people who can afford to run it. If only factories can mine, only factories decide.

IANI adapts:

- RandomX, so that a laptop can mine
- The two-minute block
- Privacy for every payment, with no public option
- Shared mining without a pool operator
- A RandomX key that changes every 2,048 blocks
- The small permanent reward, as one possible answer to how miners are paid in the far future

**On privacy:** privacy belongs to everyone or it protects no one. If there were a public option, the few people who chose the private one would stand out.

**Why:** a laptop should be able to earn IANI, so that the first way to get the coin is to take part.

Instead of ring signatures, IANI hides the sender among every private coin on the network, not a group of 16.

##### Zcash (2016)

Zcash brought zero-knowledge proofs to money. Its shielded payments are encrypted, and a short proof shows that the sender had the coins, had not spent them before and created none. Nodes can check the proof without seeing who paid, who was paid or how much. Zcash also offers public addresses, so privacy there is a choice. Its mining rewards started near zero and grew over the first weeks, and part of the early rewards went to its founders.

**The idea:** a fair launch is about time as well as rules. The first days of a network are when it is easiest to mine and fewest people have heard of it.

IANI adapts:

- Shielded coins and proofs as the way every payment works
- Viewing keys, which let someone show their own payments to a person they choose
- The slow start: the reward climbs evenly to 250 IANI over the first 43,200 blocks, about 60 days

**Why:** hearing about IANI a week late should not cost someone their chance. For privacy, Zcash's proofs hide the sender, receiver and amount together, need no secret setup, and have been checked by machine for flaws that would let someone create coins.

IANI has no public addresses, and no founders' share.

##### Bitcoin Cash (2017)

Bitcoin Cash split from Bitcoin on August 1, 2017, after a long argument about how to handle more payments. It chose larger blocks, to keep everyday payments cheap on the main chain. In 2020 it adopted ASERT, a formula that sets each block's difficulty from how far the chain is ahead of or behind its schedule. In 2024 it let its block limit adjust to demand.

**The idea:** a network should stay steady even when its miners do not.

IANI adapts:

- ASERT, with a 12-hour half-life, so blocks stay steady when miners come and go
- The lesson of the split: people must be free to disagree and leave
- Block size that follows demand, as a research subject
- Whole-number arithmetic, so every computer gets the same answer

**Why:** a young network can lose half its miners overnight. Blocks should recover quickly, without anyone stepping in.

IANI limits its blocks by weight, so that household computers can keep up.

**The spark: a token for anything**

##### Solana (2020)

Solana is built for fast, low-cost transactions and decentralized applications. A new block arrives several times a second, and a payment costs a fraction of a cent. It powers DeFi platforms, where people trade and lend without a bank, as well as NFT marketplaces and games. It is also home to memecoins: anyone can make a token in minutes, without writing code, and a community can form around it the same day. Every token uses one shared program, so any wallet can hold any of them. Each transaction names what it will touch, so unrelated ones run at the same time, and a rush on one app does not have to raise the price of everyone else's payments. In DePIN, short for decentralized physical infrastructure networks, people earn by running real equipment, such as wireless hotspots, mapping cameras and graphics processors.

**The idea:** when making and moving a token costs almost nothing, people will make one for anything.

This is where the goods token comes from. Memecoins showed that a token can be simple, fun and shared by a whole community. They also left a question open: what is it for? IANI answers it with a plate of jerk chicken. A goods token is made and passed around as easily as a memecoin, but it can be redeemed for something real, and mined coins are locked behind every unit.

IANI adapts:

- The memecoin, turned into a token that somebody will honour at a counter
- Tokens anyone can make, with no code to write and nobody's approval
- One shared set of rules for every goods token, built into the protocol
- Payments cheap enough for a snack
- Art, music and game items as tokens that people own and can trade
- Open markets, where goods tokens are swapped directly between people
- DePIN's principle that ordinary people can run the infrastructure and be paid for it. On IANI, miners earn new coins and fees, and hosts and other services earn their own fees
- Fees that rise only where the rush is, and unrelated transactions run side by side, as research subjects

**Why:** people came to memecoins because they were easy and fun. The same ease can sell a meal, fill a small shop or support an artist, and leave the buyer holding something of use.

**What it leaves out:** agreement by stake, burning part of the fee, and tokens with nothing behind them. Solana reaches its speed with powerful machines in data centres. IANI's blocks take about two minutes, so that a laptop can mine and a household computer can check everything. Payment channels are its route to instant small payments.

**The craft: how the network is built and checked**

##### Ethereum (2015)

Ethereum is a shared computer. Anyone can put a program on it, called a smart contract, and every node runs it the same way. Common standards came out of it: ERC-20 for tokens that are all alike, and ERC-721 for one-of-a-kind items, or NFTs. Because of them, any wallet or market can handle any token. Rollups settle many payments on it at once. Ethereum used proof of work until September 2022, when it moved to proof of stake, and it burns part of every fee.

**The idea:** a ledger can hold agreements as well as money, and common standards let strangers' software work together.

IANI adapts:

- One common format for every goods token, so any wallet can show any seller's token
- Approval screens that say in plain words what is being signed
- A clear quote of the fee before anyone signs, though the whole fee goes to the miner and none is burned
- Fees that someone else can pay for a user
- Price limits and deadlines on trades, because whoever builds a block can choose the order of the trades in it
- Standard wallet connections, so one wallet can use apps on several networks while each account stays separate
- Smart contracts that developers can write with Ethereum's familiar tools, and rollups, if people need them
- Counters and expiry dates on approvals, so an old one cannot be used again

**Why:** a shared format lets a small seller appear everywhere without asking each app.

When a contract failed in 2016, Ethereum changed its history to repair it, and the network split. IANI does not rewrite its history to rescue an application.

**What it leaves out:** proof of stake, and burning fees.

##### Cardano (2017)

Cardano is a proof-of-stake network built from published, peer-reviewed research. Its core is written in Haskell, a language suited to checking that a program does what its mathematics says. It records money as separate unspent pieces instead of account balances, and it moves from one set of rules to the next through planned, rehearsed transitions.

**The idea:** software that holds people's money should be argued for in writing and checked like a proof.

IANI adapts:

- Reasons written down next to every decision
- Money rules written twice, independently, and required to agree exactly
- Upgrades that are rehearsed before they are used
- Money rules checked against independent models

**Why:** a mistake in money rules cannot be quietly undone once people rely on them.

IANI has no stake pools.

##### Polkadot (2020)

Polkadot connects many blockchains. A central relay chain, secured by staked coins, protects the chains attached to it and lets them exchange messages. To make building those chains easier, it offers an open toolkit in Rust, with networking, storage, a transaction queue and modules that fit together. The toolkit can also build a chain that stands alone.

**The idea:** a new chain should be free to make its own rules without rebuilding everything beneath them.

IANI adapts:

- The toolkit, for its networking, storage and module system
- Separate modules for mining rewards and goods tokens, each tested by itself
- A common format for messages between chains
- Versioned upgrades with checks, which node operators still choose for themselves

**Why:** proven parts leave more care for the parts that are new.

IANI stands alone. It does not use Polkadot's shared security, coin, validators or voting by coins held.

**The experience: what it feels like to use**

##### XRP Ledger (2012)

The XRP Ledger settles payments in seconds and has an exchange built into it. People can trade any asset issued there through order books and shared pools. When two assets rarely trade with each other, the ledger can route the trade through its own coin, XRP, if that is cheaper. Agreement comes from lists of validators that each participant trusts, not from mining, and all XRP was created at the start.

**The idea:** one coin in the middle can connect many things that would never trade directly.

IANI adapts:

- The coin as a bridge between goods: a jerk chicken token swapped for an apple token through IANI, when that route is cheaper
- Order books and shared pools working together, with the full cost shown before anyone agrees to a trade
- Routes that are never forced through IANI

**Why:** it gives the coin a job, and small goods a market.

IANI has open mining, and no coins existed before it.

##### Stellar (2014)

Stellar was made to move money across borders. Independent businesses called anchors connect it to local money. For example, someone in Europe can pay in euros, and the person in Nigeria or Kenya can receive naira or shillings, with Stellar carrying the value between them in seconds for a tiny fee. Its path payments let the sender pay in one currency while the receiver gets another. Its claimable balances let money wait for someone who has not opened an account yet. Payment companies use it to reach regions such as Africa, where sending small amounts has long been slow and expensive.

**The idea:** money should be able to reach someone before they are ready for it.

IANI adapts:

- Payments that ignore borders. A payment from the Caribbean to West Africa works like one across the street, with no added charge for the distance
- Paying with one thing while the other side receives another
- Anchors: independent local businesses that trade IANI for local money at each end, with no power over the network
- One common way for anchors to quote a price, so the sender sees the full cost and what arrives before agreeing
- Gifts that wait to be claimed, and return to the sponsor if they are not
- Controls that an issuer can place only on its own asset, never on IANI, and that a wallet must show

**Why:** a meal can be given to someone who has never held a coin, and a promise can be kept without a company holding the money.

Stellar created its whole supply at the start and relies on validators that participants choose to trust. IANI does neither.

##### TRON (2018)

TRON carries a very large share of the world's everyday stablecoin payments. Its TRC-20 tokens follow one familiar format. Instead of a plain fee, each action uses bandwidth and energy, which people get by locking up coins, and an app can cover them for its users. Twenty-seven elected representatives produce its blocks.

**The idea:** most people want to send something and be done. The chain should stay out of the way.

IANI adapts:

- Plain, familiar token payments
- Businesses that can cover their customers' fees
- Predictable costs

**Why:** a customer at a counter should not have to think about fees.

IANI has no elected block producers, and nobody locks up coins to earn cheaper use.

##### Sui (2023)

Sui treats everything on the ledger as an object with its own identity, owner and history, much like a thing in the real world. One transaction can string many steps together, and either all of them happen or none do. An app can pay a user's fees, and a person can sign in with an account they already have. Transactions that do not touch the same objects run side by side.

**The idea:** digital things should behave like things. Each has an owner and a history, and can be handed over.

IANI adapts:

- Tickets and collectibles as objects of their own
- Several actions that succeed or fail together
- Fees paid by a sponsor
- Easy sign-in, without making any one company's login necessary
- Clearing away offers that have ended, so the ledger does not grow forever
- Running unrelated transactions side by side, as a research subject
- Paying for what stays stored

**Why:** paying and receiving should be one step, with no moment when one side has everything.

Sui agrees by stake. IANI agrees by work.

**What it leaves out:** consensus by stake, and its contract language.

**The edges: growing, connecting and keeping private**

##### Avalanche (2020)

Avalanche is a network of networks. A game, a company or an institution can run its own chain on it, with its own rules and validators, and still connect to the others. Its validators agree quickly by repeatedly asking small random groups of each other what they have seen.

**The idea:** one chain does not have to do every job.

IANI adapts:

- A separate network for a special purpose, when one is truly needed

Proof of work is only as strong as the miners behind it. Splitting a young community would make every part easier to attack, so IANI starts as one chain.

##### Polygon (2020)

Polygon runs a low-cost network that works with Ethereum's apps and tools, and is widely used for payments. It also builds Agglayer, which links separate chains together. Agglayer keeps an account for each chain, so one that fails cannot take out more than was put into it.

**The idea:** connect to other chains, but assume that one of them will fail.

IANI adapts:

- A hard limit on any bridge, so a failure somewhere else does not become a loss here
- One simple payment flow for a shop, whatever happens behind it
- Wallet access to the apps and stablecoins already there
- A way out of every connection, because networks do close. Polygon shut down one of its own in July 2026
- Payment providers that are each named, so people know who they are relying on

**Why:** a failure somewhere else should not become a loss here.

IANI does not need Polygon's coin, and does not settle on another chain.

##### Midnight (2026)

Midnight is a platform for private apps, and a base for a decentralized web. On most of the internet, an app's owner holds everyone's data and can shut anyone out. On Midnight, an app's rules run on a shared network, while private data stays on each person's own device. The app receives a proof that a rule was met, not the data behind it. Developers write these apps in Compact, a language based on TypeScript, which many web developers already know. Compact makes them declare anything that becomes public.

**The idea:** the internet can be rebuilt so that people own their part of it.

IANI adapts:

- Midnight's infrastructure as a place to build private apps with IANI as the money, such as a marketplace for art, music and crafts made as NFTs, private community votes, and tickets that do not name their holder
- Proof of a single fact, such as claiming a gift once without revealing who you are
- Credentials that a trusted issuer signs and the person keeps, such as proof of finishing a workshop
- Private agreements, where payment is released when agreed terms are met and the terms stay between the two sides
- The rule that an app must say openly what it makes public
- Apps that feel familiar, so nobody has to understand the chain to use it
- Privacy as choosing what to show
- Fees kept apart from the coin people hold, which IANI does with sponsors instead of a second token

**Why:** money is only one part of a free internet. IANI keeps its own chain small and simple, so that it stays easy to mine and check, and apps can grow beside it on a network made for them.

This keeps IANI's own chain small and easy to mine, while apps grow beside it on a network made for them. Midnight has its own fees and approved block producers. IANI uses neither, and keeps working without it.

Taken together, Bitcoin gives IANI its principle. Monero gives it its doorway and its belief in privacy for all, and Zcash the means to keep that promise. Zcash and Bitcoin Cash also give it a fair and steady start. Ethereum, Cardano and Polkadot shape how it is built. The rest shape how it should feel, reach across borders, grow and connect. Solana gave it the spark: a token that anyone can make for anything. What IANI adds is the goods token: a claim on an everyday thing, with real mined coins locked behind it.

These are inspirations, not partnerships. IANI shares no coin, security or miners with any of these networks, and depends on none of them.

## 2. Technical Architecture

### 2.1 Core Implementation

IANI builds upon Bitcoin's proven architecture while introducing several key modifications:

- RandomX mining in place of SHA-256
- A new difficulty target for every block
- Private coins in place of public balances
- Goods tokens built into the protocol
- A fingerprint of the whole ledger in every header

#### 2.1.1 Block Structure

```cpp
class CBlockHeader {
    // Kept from Bitcoin
    uint256  hashPrevBlock;      // the block before this one
    uint256  hashMerkleRoot;     // everything listed in this block
    uint64_t nNonce;             // the number a miner searches for

    // Added by IANI
    uint32_t nHeight;            // position in the chain
    uint256  hashStateRoot;      // fingerprint of the ledger after this block
    uint256  minerReward;        // the one-time key that can collect the reward
};

class CBlock {
    CBlockHeader header;
    uint64_t     nTime;          // the first entry in every block, in milliseconds
    vector<CTransaction> transactions;
};
```

Three fields of Bitcoin's header are kept elsewhere:

| Bitcoin's field | Where IANI keeps it |
|---|---|
| `nVersion` | In the network's rules. Every transaction is signed for one version of them |
| `nTime` | The first entry inside the block, so `hashMerkleRoot` covers it |
| `nBits` | Not written in the block. Every node works the target out for itself |

The miner's reward and the nonce are stored in the header's digest, a list of short records at its end. The nonce is added last, as the seal. The header says nothing about who or where the miner is. The amount of the reward stays public, so anyone can check it against the schedule.

#### 2.1.2 Private Transactions

IANI is private by design. A payment shows the network that it is valid, and nothing about who paid, who was paid or how much.

There are no public account balances. Money is held as separate private coins, much like cash in a pocket:

- **A coin** is recorded only as a sealed commitment. Its owner and amount are encrypted, and only the receiver can open them.
- **Spending** publishes a one-time marker. It stops the coin from being spent twice, and does not say which coin it was.
- **A proof** shows that the coins spent exist, that the sender may spend them, and that no more comes out than went in.

```cpp
class CTransaction {
    uint32_t nVersion;           // which rules it follows
    uint32_t nExpiry;            // the block after which it is void
    uint256  hashAnchor;         // the ledger the proof was made against
    vector<uint256> markers;     // one for each coin spent, never repeated
    vector<SealedCoin> outputs;  // new coins, encrypted to their receivers
    uint64_t nFee;               // public, paid to the miner
    Action   action;             // optional goods action, from the list in 7.3
    Proof    proof;              // shows all of the above is honest
    vector<Signature> signatures;
};
```

The proofs are built on Zcash's Orchard protocol, in the corrected form that went live in 2026. IANI does not invent its own cryptography.

#### 2.1.3 Held Until Collected

A private coin needs a proof made for its receiver, who may be offline or unknown to the network. So whatever the network itself pays out is first held on the ledger, and its owner turns it into a private coin later:

```cpp
struct Held {
    uint256  key;                // who can collect it
    uint64_t amount;             // public until it is collected
    uint64_t opensAt;            // first block in which it can be collected
};
```

This is how four things are paid:

- **Mining rewards and fees**, held under a one-time key in the header. They open after 100 blocks.
- **A seller's share and the locked IANI**, held under the shop's public key.
- **Refunds**, held under the token's one-time key.
- **Purchases that could not be completed**, such as something sold out. The price, less the fee, is held under the buyer's one-time key.

The amount can be seen until it is collected. A one-time key says nothing about whose it is, and only its owner can collect. The fee for collecting comes out of the amount.

### 2.2 Consensus Mechanism

IANI implements a Proof of Work (PoW) consensus mechanism with open participation. Miners compete to find a valid block, every node checks it, and the chain with the most total work is the one everybody follows.

#### 2.2.1 Proof of Work Implementation

- **Miners:** anyone, with no limit on number and no approval
- **Algorithm:** RandomX, designed for general-purpose processors
- **Block time:** 120 seconds on average
- **Difficulty:** adjusted every block by the ASERT formula, with a 12-hour half-life
- **Stake requirement:** none
- **What is hashed:** the header without its seal, together with the nonce. The result must not exceed the target
- **RandomX key:** the hash of an earlier block, changed every 2,048 blocks
- **Choosing between chains:** most total work, never the number of blocks. An exact tie goes to the block whose nonce hashes lower

#### 2.2.2 Open Participation

- **Miners** propose blocks and earn the reward and fees.
- **Full nodes** check every rule for themselves. They are what stops a dishonest miner from printing coins.
- **Users** hold their own keys and sign their own transactions.

Nobody needs permission, membership or coins to take part, and the rules are the same wherever someone is.

#### 2.2.3 Mining Rewards

```cpp
struct MiningParameters {
    uint64_t blockReward     = 250 * COIN;   // full reward
    uint32_t slowStart       = 43200;        // blocks to reach it, about 60 days
    uint32_t halvingInterval = 2000000;      // blocks, about 7.6 years
    uint32_t maturity        = 100;          // blocks before a reward can be spent
    uint64_t minStake        = 0;            // mining needs no stake
};
```

#### 2.2.4 Validation Process

```cpp
bool ValidateBlock(const CBlock& block) {
    // It extends a block we already know, at the next height
    if (!ExtendsKnownBlock(block)) return false;

    // At least a second after its parent, and at most 10 minutes ahead of our clock
    if (!CheckTime(block)) return false;

    // The work meets the target we calculate ourselves
    uint256 target = NextTarget(block.header.hashPrevBlock);
    uint256 key    = RandomXKey(block.header.hashPrevBlock);
    if (RandomX(key, HashWithoutSeal(block.header), block.header.nNonce) > target)
        return false;

    // Every proof is valid, no marker is repeated, and every fee is paid
    if (!ApplyTransactions(block)) return false;

    // The miner is owed exactly the reward and fees, and the results match
    PayMiner(block.header.minerReward);
    return StateRoot() == block.header.hashStateRoot;
}
```

A transaction that is valid but cannot be completed, such as buying something sold out, changes nothing. Its fee is still paid, which keeps the network from being flooded for free.

## 3. Key Features

### 3.1 Identity Management System

A built-in identity management system facilitates:

- Secure digital identity verification
- Privacy-preserving transaction validation

It is cryptographic. An identity is a pair of keys that a person makes and holds, and nothing else:

- **Keys.** Anyone can make an identity on their own device, without asking, registering or being online. A person can have as many as they like.
- **Addresses.** An address can be shared safely. It carries no name, and nobody can use it to look up a balance or a payment.
- **Viewing keys.** A person can let someone they choose, such as an accountant, see their payments without being able to spend.
- **Signatures.** Only the private key can sign for its address, and every node checks every signature.
- **Self-custody.** Nobody can sign for someone else, freeze their account or recover a lost key.

Private payments rest on zero-knowledge proofs. The same kind of proof lets a person show one fact, such as "I have not claimed this yet", without showing who is asking.

### 3.2 Cultural Heritage Integration

Cultural records on the ledger enable:

- Digital preservation of cultural assets
- NFT creation for art, music and crafts
- Cultural token economics, where creators sell their own work
- Heritage-based smart contracts
- Tickets and passes sold by the artist
- A public, dated record that a work existed, unchanged
- Support for the communities a work comes from

A record proves that a file existed. It does not prove who made it or transfer copyright.

### 3.3 Goods Tokens

A goods token is a claim on one real thing from one seller: a plate of jerk chicken, a bag of apples. It moves as freely as a memecoin, with one difference. IANI is locked behind every unit.

1. A seller lists an item, its price, how many there are and when the offer ends.
2. A buyer pays. The seller receives part of the price now, never more than half. The rest is locked with the token.
3. The holder keeps it, gives it away or trades it.
4. At the counter, the holder presents the token and the seller hands over the goods.
5. The token is burned and the locked IANI goes to the seller.
6. If the offer ends first, the holder takes the locked IANI back.

Steps 4 and 5 can happen in one scan. The holder's phone signs an order that names the token, the seller and a last block. The seller scans it and sends it, the token is burned, and the network fee comes out of the locked IANI. The holder needs no IANI and does not wait for a block. For a large order, a seller can ask for the token to be presented first.

The network cannot see whether food changed hands. It limits what a dishonest seller can take, and it keeps a public count of what each seller has sold, handed over and refunded. The listing is public because it is an offer to everyone. Who bought is not.

### 3.4 Payments and Financial Inclusion

- Direct payments from one person to another, with nobody in between
- The same payment within a town or between continents, with no added charge for crossing a border
- Private payments by default, for everyone
- No account to open and no minimum balance to keep
- Reduced transaction costs and enhanced financial inclusion
- Fees that a sponsor can pay, so a free meal token costs its holder nothing to use

### 3.5 Infrastructure Sovereignty and the Decentralized Web

People should be able to participate in operating the systems they rely on. Users can run or choose independent clients and application infrastructure, instead of depending on one web host or identity provider.

#### 3.5.1 Layered Architecture

A decentralized web is not a blockchain-only internet. Distributed ledgers provide shared verifiable state and settlement; content-addressed storage can distribute application files; peer networking, independent service operators and conventional connectivity remain necessary. A user can benefit from one layer without adopting every other layer.

| Layer | Role | Mechanisms |
|---|---|---|
| Physical connectivity | Get online and communicate | Existing ISPs, lawful community connectivity and local networks |
| Peer networking | Discover peers, relay blocks or retrieve content | Native node networking, independent service peers and existing Internet transport |
| Shared ledger and settlement | Record native transactions, commitments and asset state | IANI's proof of work and native coin |
| Data sovereignty | Prove facts, consent and contract conditions without unnecessary disclosure | Verified credentials, scoped proofs, user private state; optional Midnight workflows |
| Content and application distribution | Retrieve public app bundles and other intentionally publishable content | Signed manifests, mirrors, content identifiers and IPFS or ordinary HTTPS |
| Developer and service infrastructure | Discover and use compatible clients, APIs, proofs and payment rails | Open developer kits and optional independent providers |

A resident may use an independently hosted website, installed client or local node to interact with IANI. They do not need to own a mining computer, maintain a public content server or run a complete full node on a phone.

Each layer works without the ones above it. If an app or a host disappears, IANI payments continue.

#### 3.5.2 Application Manifests

Applications are published with signed, versioned public manifests hosted at more than one endpoint. A manifest describes:

- App identity, content hash and publisher key
- Supported networks and contracts
- Required permissions and data policy
- Distribution endpoints, issue date and expiry

A person signs in with a key they hold, and can move to another host or app and take that key with them. The wallet independently checks manifest authenticity before use. A matching hash proves that bytes match a known digest, not that software is secure or authorized. Public content and app binaries live off-chain, and a single node's content gateway never becomes consensus-critical.

#### 3.5.3 Public Content and Confidential Records

A content identifier identifies content, not a server. Documentation, release files, open learning materials, cultural content deliberately licensed for sharing, and static app frontends can be mirrored through multiple independent nodes and gateways. Availability is contingent on actual replication.

A publicly accessible distributed content network is not a confidential database. Raw credentials, medical records, personal documents, private agreement content and user location histories are never published to public peer networks.

#### 3.5.4 Community Computing

| Voluntary role | Contribution | Economic treatment |
|---|---|---|
| Mining participant | Computes PoW and proposes blocks | Block reward and native transaction fees |
| Full node operator | Independently verifies and relays native ledger data | No automatic block reward merely for validation |
| Independent RPC/indexer operator | Serves query and transaction interfaces | Separately funded operations or service agreements |
| Public content mirror | Hosts licensed educational materials, app releases or other approved public files | Grants or voluntary separately funded service fees |
| Developer or educator | Maintains clients, documentation and workshops | Grants, sponsorship or ordinary contracted payments |
| Privacy-capable user device | Constructs private proofs or stores user credentials securely | User-controlled operation; no native reward for supplying private information |

Community centres, schools and businesses may choose suitable roles based on power, broadband, disk, maintenance and consent. No IANI is minted to pay a website, and home IP addresses and exact device locations are not exposed.

## 4. Economic Model

### 4.1 Token Economics

- **Native token:** IANI
- **Total supply:** about 994.6 million IANI, never more than 1 billion
- **Initial distribution:** none. Supply starts at zero
  - 100% - Mining
  - 0% - Public sale, team, advisors, founders or reserve
- **Launch:** mining opens to everyone at once
- **Price:** floating, with no peg and no promised return

### 4.2 Network Economics

#### 4.2.1 Transaction Fees

- **Base transaction fee:** 0.00000025 IANI per unit of weight, which is 0.000001 per byte of ledger data
- **Smart contract execution:** dynamic pricing based on computational resources, as for any transaction that needs computing
- **Tip:** optional
- **Fee distribution:** 100% to the miner of the block

#### 4.2.2 Issuance Model

```text
scheduled(h) = 250 IANI, halved once for every 2,000,000 blocks completed before block h
reward(0)    = 0
reward(h)    = scheduled(h) * h / 43,200      for the first 43,200 blocks
reward(h)    = scheduled(h)                   after that
```

| Milestone | IANI in existence, rounded |
|---|---:|
| Genesis | 0 |
| End of the slow start | 5.4 million |
| Year 1 | 60.3 million |
| Year 4 | 257.4 million |
| First halving | 494.6 million |
| End of schedule | 994.6 million |

One question is left for the community to settle: whether supply should end, or a small permanent reward should keep paying miners for security.

### 4.3 Community Fund

The protocol takes no share for a fund. A community fund holds only IANI that people give it, and has no power over the network.

#### 4.3.1 Fund Allocation

A suggested split:

- **Infrastructure:** 40%
- **Technical training and education:** 25%
- **Community projects:** 20%
- **Emergency reserve:** 15%

#### 4.3.2 Distribution Mechanism

Gifts from a fund use claims that the network enforces:

```cpp
struct Campaign {
    Account  sponsor;        // who gave the IANI
    uint64_t budget;         // already mined, locked at the start
    uint64_t amountPerClaim;
    Rule     whoCanClaim;    // published before it opens
    uint64_t deadline;       // what is left goes back to the sponsor
};
```

### 4.4 Cultural Preservation Incentives

#### 4.4.1 Cultural Asset Registration

Registering a work creates no new coins. Artists earn by selling their own NFTs, tickets and passes, and sponsors can reward preservation work from IANI they already hold.

#### 4.4.2 Cultural Fund Distribution

A suggested split for a voluntary cultural fund:

- **Preservation projects:** 35%
- **Digitising physical works:** 25%
- **Cultural education:** 20%
- **New preservation technology:** 15%
- **Emergency preservation:** 5%

### 4.5 Economic Sustainability

#### 4.5.1 Long-term Viability

- Sustainable issuance model, on a public schedule that nobody can change alone
- Balanced incentive structure for all stakeholders
- Demand that comes from goods people want
- Community development funded by gifts and ordinary trade, never by new coins
- Economic alignment with community development goals

#### 4.5.2 Economic Security

```cpp
struct SecurityParameters {
    uint32_t rewardMaturity   = 100;      // blocks before mined coins can be spent
    uint8_t  minLockedShare   = 50;       // percent of a goods token's price
    uint32_t silentSeller     = 30;       // blocks, about an hour, to take a token back
    uint32_t maxOfferLifetime = 525600;   // blocks, about two years
};
```

## 5. Security Considerations

### 5.1 Network Security

#### 5.1.1 Proof of Work Security Model

A block is as safe as the work piled on top of it. A young network with little mining can be attacked cheaply, so larger payments should wait for more blocks.

Even an attacker with most of the mining power cannot:

- Create coins outside the schedule
- Spend someone else's coins
- Change the rules other nodes check

#### 5.1.2 Resistance Through Distribution

- Many independent miners, so no one group decides what gets in a block
- Many independent nodes in many places, so there is no single thing to switch off
- Software and first-contact nodes from more than one source

Location is never checked by the protocol, because it cannot be proved.

### 5.2 Protocol Security

#### 5.2.1 Verification

- The coin schedule and difficulty rules are written twice, independently, and must agree
- An outside audit is required before any network with real value
- Releases can be rebuilt by anyone and compared
- There is no administrator key, emergency pause or forced upgrade

#### 5.2.2 Smart Contract Security

Smart contracts, where they are used, are held to these requirements. The upgrade controls belong to a single contract, and reach nothing else on the network.

```cpp
struct ContractSecurity {
    // Verification requirements
    bool     formalProof;              // mathematical proof required
    bool     auditComplete;            // professional audit required
    bool     testCoverage;             // 100% test coverage required
    uint16_t minTestCases  = 50;       // minimum test scenarios

    // Upgrade controls
    uint32_t timelock      = 604800;   // seconds, 7 days
    uint8_t  minApprovals  = 66;       // percent
    bool     emergencyPause;           // this contract only
};
```

### 5.3 Cultural Asset Security

#### 5.3.1 Cultural Data Protection

Cultural records follow these rules:

- Only a fingerprint of the work goes on the ledger
- The work itself is stored by its keepers, in more than one place
- The artist or community decides what is published
- A disputed claim can be marked as disputed, and the history stays
- Metadata can be encrypted, with a list of who may view it. The key stays with the keeper, never on the ledger

A record can also carry a verified mark. It is optional, and shows that cultural authorities stand behind the record:

```cpp
struct VerificationProcess {
    uint8_t  minCulturalAuthorities = 3;    // to verify a record
    uint32_t verificationPeriod     = 180;  // days until it is checked again
};
```

### 5.4 Incident Response

#### 5.4.1 Emergency Procedures

Nobody can pause the network or reverse a payment. When something goes wrong:

1. The fault is reported privately, then fixed.
2. The fix is published with an explanation.
3. Each person running a node decides whether to install it.

Faults are ranked, so the most serious are answered first:

```cpp
enum EmergencyLevel {
    LOW,        // minor issues
    MEDIUM,     // significant problems
    HIGH,       // critical situations
    CRITICAL    // network threatening
};
```

A failure in one application is repaired in that application. The ledger's history is not rewritten for it.

### 5.5 Auditing and Monitoring

#### 5.5.1 Continuous Monitoring

- Anyone can check every block, every proof and every reward ever issued
- Mining concentration is estimated and published, and a group near 25% is looked into
- Node operators can watch their own machines with the settings below
- Sellers' counts of sales, handovers and refunds are public, and buyers are not

```cpp
struct MonitoringConfig {
    uint16_t alertThreshold     = 90;    // percent of resources used
    uint16_t warningThreshold   = 75;    // percent
    uint32_t monitoringInterval = 60;    // seconds
    uint16_t maxResponseTime    = 300;   // seconds, 5 minutes
};
```

### 5.6 Privacy Considerations

#### 5.6.1 Data Protection

- Zero-knowledge proofs for identity verification
- Encrypted cultural asset metadata
- Private transactions, which hide the sender, receiver and amount
- Selective disclosure mechanisms: people choose who may see their own payments, with viewing keys
- Rewards, fees, listings, and the number of units each seller has sold are public
- Personal details stay off the ledger even in private form, because the ledger cannot forget

#### 5.6.2 The Cost of Privacy

Private money asks for a different kind of trust. On a public ledger, anyone can add up every balance. On a private one, the proofs stand in for that sum, so a flaw in them could let someone create coins without being seen. Zcash found and repaired such a flaw in 2026. IANI answers this in three ways:

- It uses a proof system that others have already reviewed and checked by machine.
- Rewards are public, so the coins that should exist are always known.
- An outside audit of the private payments is required before any network with real value.

Privacy on the ledger is not complete anonymity. Internet addresses, timing, and what people tell each other can still give someone away.

Private transactions are also larger, and need more work to check.

## 6. Governance

### 6.1 Network Governance

#### 6.1.1 Governance Structure

No company, council or founder governs IANI. Each person running a node chooses which rules to run. Coins give no vote.

### 6.2 Community Participation

Communities can form their own groups, choose their own representatives and vote on their own budgets, one member to one vote if they like. Those votes direct a group's own money and never the protocol.

A community that wants a council can use this form:

- A dedicated council of 7 representatives
- Rotating leadership structure
- Quarterly performance reviews

Its proposals follow a set course:

```cpp
struct CommunityVoting {
    uint32_t discussionPeriod   = 7;    // days, before voting
    uint32_t votingPeriod       = 14;   // days
    uint8_t  quorumRequirement  = 66;   // percent
    uint8_t  approvalThreshold  = 66;   // percent
    uint16_t maxActiveProposals = 10;   // at one time
};
```

### 6.3 Cultural Preservation Governance

Artists and cultural institutions decide how their work is recorded and described. An institution can publicly vouch for a record, and nobody's approval is required to make one.

When a cultural group votes on verifying a work or funding its preservation:

```cpp
struct CulturalGovernance {
    uint8_t  minValidators      = 5;    // cultural validators
    uint32_t validationPeriod   = 14;   // days
    uint8_t  approvalThreshold  = 80;   // percent
    uint8_t  emergencyThreshold = 75;   // percent, to use emergency funds
};
```

### 6.4 Technical Governance

#### 6.4.1 Protocol Upgrades

1. A change is proposed in public, with its reasons, exact rules and risks.
2. It is discussed, reviewed and tested in the open.
3. Software that includes it is released with a starting block.
4. Node operators adopt it or do not.

People who disagree deeply enough are free to go separate ways. A change to the coin schedule needs its own proposal and its own independent review.

## 7. Technical Specifications

### 7.1 Network Parameters

```cpp
struct NetworkParameters {
    // Blocks
    uint32_t blockTime        = 120;           // seconds, on average
    uint32_t maxBlockWeight   = 4 * 1024 * 1024; // units of weight
    uint8_t  ledgerWeight     = 4;             // units for each byte of ledger data
    uint8_t  proofWeight      = 1;             // units for each byte of proofs and signatures
    uint8_t  transactionShare = 75;            // percent of a block open to transactions
    uint32_t maxExecution     = 2;             // seconds of computing per block
    uint32_t maxClockDrift    = 600;           // seconds ahead of a node's clock

    // Mining
    uint32_t difficultyHalfLife = 43200;       // seconds, 12 hours
    uint32_t randomxKeyInterval = 2048;        // blocks between key changes
    uint32_t randomxKeyDelay    = 64;          // blocks before a new key is used
    uint32_t randomxMemoryMB    = 256;         // to check blocks, and for each mining thread

    // Coins
    uint64_t COIN             = 100000000;     // smallest parts in 1 IANI
    // Blocks and state are hashed with BLAKE2b-256
};
```

Following Bitcoin, a block is limited by weight instead of plain size:

```text
weight = 4 * ledger bytes + 1 * proof and signature bytes
```

Ledger data, such as new coins and spent markers, has to be kept and searched by every node. Proofs and signatures are checked once and matter less after that, so they count for a quarter. This suits a private network, because most of a private payment is its proof. A block of ledger data alone can reach 1 MiB, and no block can pass 4 MiB.

The limits grow only if household computers can keep up.

### 7.2 Node Interface

Any node answers the same questions, with no account or permission needed:

```text
Transactions    submit, follow until included, estimate the fee
Blocks          by height, by hash, latest
Sealed coins    new ones, for wallets to find their own
Goods           listings, holdings, presented tokens
Cultural        register a work, look one up
Network         current rules, connected nodes
```

### 7.3 Transaction Types

```cpp
enum TransactionType {
    TRANSFER,         // send IANI privately
    LIST_GOODS,       // offer an item
    BUY_GOODS,
    SEND_GOODS,       // give or send a token
    PRESENT,          // show a token at the counter
    FULFIL,           // seller confirms the handover
    REDEEM,           // both in one scan: the holder signs, the seller sends
    CANCEL,           // seller declines, or holder takes the token back
    COLLECT,          // turn a held amount into a private coin
    REFUND            // reclaim locked IANI after an offer ends
};
```

These are the core actions. There is no action that mints, seizes, pauses or changes the rules.

### 7.4 Smart Contract Specifications

Smart contracts, where they are used, stay within these limits:

```cpp
struct ContractSpecifications {
    uint32_t maxGasLimit  = 10000000;   // maximum gas per contract
    uint16_t maxCodeSize  = 24576;      // bytes
    uint16_t maxCallDepth = 1024;       // call stack depth

    enum ContractTypes {
        STANDARD,
        CULTURAL_ASSET,
        COMMUNITY_GOVERNANCE,
        IDENTITY_MANAGEMENT             // cryptographic, as in 3.1
    };
};
```

## 8. Future Development

### 8.1 Features

- **Layer 2 Scaling Solutions**
  - State channels for high-frequency trading and small, frequent payments
  - Cultural asset channels
  - Rollups, if demand justifies them
- **Cross-Chain Integration**
  - Wallet access to other networks
  - Bridges with strict limits on what can be lost
  - Cross-chain cultural asset trading
  - International CBDC integration
- **Decentralized Web**
  - Private apps built on Midnight's infrastructure, with IANI as the money
  - Apps and public files kept by many independent hosts
  - Sign-in with a key the person holds, in place of an account a company holds
- **Culture and Commerce**
  - Art, music and crafts as NFTs, with private proofs through a network such as Midnight
  - Common formats for tickets and collectibles
  - Agreements that release payment when work is accepted

### 8.2 Research Areas

- **Scaling solutions:** optimistic rollups, zero-knowledge proofs, adaptive block size, parallel processing
- **Privacy enhancements:** ring signatures, confidential transactions, zero-knowledge identity, private smart contracts, hiding how goods tokens move, smaller and faster proofs
- **Contracts:** smart contracts, if people need them
- **Preservation:** keeping cultural works available for the long term

## 9. Conclusion

### 9.1 Summary of Innovation

IANI represents a groundbreaking approach to blockchain technology that uniquely combines:

- Technical innovation through accessible mining, private payments, redeemable goods and cultural preservation mechanisms
- Economic empowerment via self-custody and financial inclusion features
- Cultural heritage preservation using blockchain technology
- Sustainable development through balanced incentives and community participation

### 9.2 Vision for the Digital Future

As IANI evolves, it will serve as:

- A catalyst for digital transformation in communities everywhere
- A guardian of cultural heritage in the digital age
- An engine for economic growth and financial inclusion
- A model for blockchain innovation

### 9.3 Call to Action

The success of IANI depends on active participation from:

- Developers and technologists to build and enhance the platform
- Cultural institutions to preserve and digitize heritage
- Miners and node operators to maintain network integrity
- Community members to engage with and govern the platform
- Businesses to build innovative applications and services

Together, we can build a blockchain infrastructure that not only serves the needs of the people who use it but also leads in blockchain innovation while preserving their rich cultural heritage for future generations.

The test of sovereignty is not whether the network can make its founders wealthy. It is whether people can use it, verify it, build on it and continue operating it when its creators are no longer present.

**Accessible to the world. Governed by no single owner.**

## References

**Technical Foundations**

- Chaum, D. (1983). "Blind Signatures for Untraceable Payments." Advances in Cryptology
- Nakamoto, S. (2008). "Bitcoin: A Peer-to-Peer Electronic Cash System"
- Szabo, N. (1998). "Bit Gold." Personal Blog
- E-gold, Ltd. (1996). "Electronic Currency System"

**Technical Standards**

- Bitcoin Core Development Team. "Bitcoin Core GitHub Repository"
- Ethereum Foundation. "Ethereum Yellow Paper: A Formal Specification of Ethereum"
- RandomX. https://github.com/tevador/RandomX
- ASERT difficulty algorithm. https://reference.cash/protocol/forks/2020-11-15-asert
- Zcash Protocol Specification. https://zips.z.cash/protocol/protocol.pdf

**Cultural Preservation**

- UNESCO (2003). "Convention for the Safeguarding of the Intangible Cultural Heritage"

## Appendix

### A. Technical Diagrams

#### A.1 Network Architecture

```text
     [Miner]              [Miner]              [Miner]
        |                    |                    |
   [Full Node] <------> [Full Node] <------> [Full Node]
        |                    |                    |
        +--------------------+--------------------+
                             |
            [ IANI: blocks, private coins, goods ]
                             |
        +--------------------+--------------------+
        |                    |                    |
     [Wallet]       [Seller's Counter]     [Cultural Records]
```

#### A.2 Block Structure Diagram

```text
+------------------------------+
|         Block Header         |
|------------------------------|
| - Previous Block Hash        |
| - Height                     |
| - State Root                 |
| - Merkle Root                |
| - Digest                     |
|     Miner Reward             |
|     Seal (Nonce)             |
+------------------------------+
|          Block Body          |
|------------------------------|
| - Timestamp                  |
| - Transactions               |
|     Private Payments         |
|     Goods Token Actions      |
|     Cultural Records         |
+------------------------------+
```

### B. Goods Token Protocol

#### B.1 Listing

```cpp
struct Listing {
    string    symbol;            // 1 to 12 letters or digits, never "IANI"
    string    redeemsFor;        // what one unit gets you, up to 96 bytes
    uint128_t price;             // per unit
    uint16_t  upfrontShare;      // paid to the seller at sale, 50% at most
    uint64_t  maxUnits;
    uint64_t  expiresAt;         // last block to buy or present a unit
};

struct Goods {
    Account   seller;            // a public key for the shop
    Listing   listing;           // never changes
    uint64_t  sold;
    uint64_t  redeemed;          // handed over and burned
    uint64_t  refunded;          // expired, repaid and burned
    uint128_t locked;            // IANI held for every unit still out
};
```

Symbols are not unique. A token is identified by its number and its seller.

#### B.2 Life of a Token

```text
LIST ----> BUY ----> PRESENT ----> FULFIL
                 |        |           token burned, locked IANI to the seller
                 |        |
                 |        +------> CANCEL
                 |                    token returns to the holder
                 |
                 +---------------> REFUND, after the offer ends
                                      token burned, locked IANI to the holder
                 |
                 +---------------> REDEEM, in one scan
                                      token burned, locked IANI to the seller, less the fee
```

### C. Cultural Records

How a cultural work is recorded and checked.

#### C.1 Cultural Data Structure

```cpp
struct CulturalRecord {
    string   workType;       // music, art, dance and so on
    string   description;
    string   origin;         // optional, in the community's own words
    uint256  fingerprint;    // hash of the work itself
    Account  registeredBy;
    uint64_t height;         // the block that dates it
};
```

#### C.2 Verification

```cpp
bool VerifyRecord(const Bytes& work, const CulturalRecord& record) {
    // The same file always gives the same fingerprint
    return Hash(work) == record.fingerprint;
}
```

This shows that the work is unchanged since that block. Who made it is a separate question, answered by the people and institutions who vouch for it.
