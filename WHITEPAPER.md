# IANI: A Decentralized Digital Infrastructure for Everyone's Economic Future

## Abstract

This white paper introduces IANI, said "I an' I", an independent blockchain infrastructure built on Bitcoin's principles and designed to give people everywhere an equal place in the digital economy. It includes:

- Proof of work that ordinary computers can mine
- Payments that are private for everyone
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

IANI aims to create a robust digital infrastructure that lets people everywhere take part in the blockchain economy while preserving their unique cultural identities and fostering financial inclusion.

### 1.2 Background

The evolution of digital currency and blockchain technology represents a four-decade journey of innovation, from which IANI draws key foundational principles.

#### 1.2.1 Historical Foundations

**Digital Privacy and Authentication (1983)**

David Chaum's groundbreaking work on blind signatures established the foundational cryptographic techniques behind digital privacy. IANI builds on the principle: a person should be able to prove what is needed without revealing who they are.

**Digital Currency Pioneers (1996)**

E-gold demonstrated an early digital currency backed by physical assets, processing billions in transactions during its peak. It could be stopped because one company ran it. It provided valuable lessons that inform IANI's approach to:

- Having no company in charge and no central reserve to seize
- Letting anyone check every coin, instead of trusting an operator's books
- Locking real value behind every goods token

**Decentralized Consensus Innovation (1998)**

Nick Szabo's Bit Gold proposed a decentralized digital currency using proof of work, predating Bitcoin. IANI adapts several key concepts from Bit Gold:

- The importance of unforgeable costliness
- Secure records of ownership, applied to goods and cultural works
- Decentralized consensus, kept within reach of household computers

#### 1.2.2 Modern Context

Blockchain technology is reshaping the global financial landscape, but mining has moved to specialised machines and most tokens can be used for nothing. By building on these historical foundations while adding accessible mining and redeemable goods, IANI creates a bridge between:

- Traditional blockchain principles
- Modern financial needs
- Cultural heritage
- Local communities and sellers

#### 1.2.3 Concepts Adapted from Other Networks

IANI has its own consensus, coin and rules, but it did not begin from nothing. Each network below answered a hard question well. This section says what the question was, what IANI takes from the answer, and what it leaves behind. Anything marked *planned* comes later.

Three convictions decide what is taken:

- **Work over wealth.** Power over the network is earned by doing work that anyone can do. It is not bought by holding coins.
- **Rules over rulers.** What can be written as a rule and checked by everyone should not depend on trusting someone.
- **Use over speculation.** A coin is worth having when it can get a person something real, such as a plate of food.

**The foundation: who may write the ledger, and how money is made**

##### Bitcoin (2009)

- **The idea:** trust can come from proof instead of permission. Strangers can keep one honest ledger if writing to it costs real work and checking it costs almost nothing.
- **What IANI takes:** open mining, where the chain with the most total work wins. Every node checks every rule for itself. Issuance is written into the rules and halves on a schedule, every 2,000,000 blocks. Mined coins wait 100 blocks before they can be spent. Changes are proposed in public, and node operators are free to refuse them.
- **Why:** nobody can print, freeze or confiscate money when nobody is in charge of it.
- **What it leaves out:** SHA-256 mining, which now needs specialised machines.

##### Monero (2014)

- **The idea:** a network belongs to the people who can afford to run it. If only factories can mine, only factories decide.
- **What IANI takes:** RandomX, which runs small random programs that suit an ordinary processor. Its key changes every 2,048 blocks. IANI also uses Monero's two-minute block time. Shared mining without a pool operator is *planned*.
- **Why:** a laptop should be able to earn IANI, so that the first way to get the coin is to take part.
- **What IANI takes for privacy:** the principle that privacy belongs to everyone or it protects no one. Every payment on IANI hides who sent it, who received it and how much it was. There is no public option, because the few people who chose the private one would stand out.
- **What it leaves out:** ring signatures, which hide a sender among 16 possible coins. IANI hides the sender among every private coin on the network.

##### Zcash (2016)

- **The idea:** a fair launch is about time as well as rules. The first days of a network are when it is easiest to mine and fewest people have heard of it.
- **What IANI takes:** the slow start, and private coins. The reward climbs evenly from almost nothing to 250 IANI over the first 43,200 blocks, about 60 days.
- **Why:** hearing about IANI a week late should not cost someone their chance. For privacy, Zcash's proofs hide the sender, receiver and amount together, need no secret setup, and have been checked by machine for flaws that would let someone create coins.
- **What it leaves out:** the founders' share of the reward, and public addresses. All IANI goes to miners, and all payments are private.

##### Bitcoin Cash (2017)

- **The idea:** a network should stay steady even when its miners do not.
- **What IANI takes:** ASERT, a formula that sets each block's difficulty from how far the chain is ahead of or behind its schedule. It uses whole numbers only, so every computer gets the same answer. IANI's half-life is 12 hours: running 12 hours behind makes the next block half as hard.
- **Why:** a young network can lose half its miners overnight. Blocks should recover quickly, without anyone stepping in.
- **What it leaves out:** large blocks. IANI keeps to 1 MiB so that household computers can keep up. Block size that adapts to demand is a research subject. The 2017 split with Bitcoin also taught that people must be free to disagree and leave.

**The craft: how the network is built and checked**

##### Polkadot (2020)

- **The idea:** a new chain should be free to make its own rules without rebuilding everything beneath them.
- **What IANI takes:** its open Rust toolkit. The networking, storage, transaction queue and module system come from there. Proof of work, mining rewards and goods tokens are IANI's own modules on top.
- **Why:** proven parts leave more care for the parts that are new.
- **What it leaves out:** Polkadot's shared security, coin, validators and voting by coins held. IANI is not part of Polkadot.

##### Cardano (2017)

- **The idea:** software that holds people's money should be argued for in writing and checked like a proof.
- **What IANI takes:** the discipline. Reasons are recorded next to decisions. The coin schedule and difficulty are written twice, independently and in different languages, and the two must agree exactly.
- **Why:** a mistake in money rules cannot be quietly undone once people rely on them.
- **What it leaves out:** stake pools.

##### Ethereum (2015)

- **The idea:** a ledger can hold agreements as well as money, and common standards let strangers' software work together.
- **What IANI takes:** one common format for every goods token, so any wallet can show any seller's token. Approval screens say in plain words what is being signed. Smart contracts and rollups remain possible later (*planned*, if people need them).
- **Why:** a shared format lets a small seller appear everywhere without asking each app.
- **What it leaves out:** proof of stake, and burning fees. When a contract failed in 2016, Ethereum's history was changed to repair it, and the network split. IANI does not rewrite its history to rescue an application.

**The experience: what it feels like to use**

##### XRP Ledger (2012)

- **The idea:** one coin in the middle can connect many things that would never trade directly.
- **What IANI takes:** the coin as a bridge, applied to goods. Someone could swap a jerk chicken token for an apple token through IANI, when that route is cheaper (*planned*).
- **Why:** it gives the coin a job, and small goods a market.
- **What it leaves out:** lists of trusted validators, and a supply created at the start.

##### Stellar (2014)

- **The idea:** sending money to another part of the world should be as easy as sending a message. Regions such as Africa have often paid the most and waited the longest to move small amounts across a border. Stellar was made to connect them, and payment companies there use it today.
- **What IANI takes:** a payment that ignores borders. The network does not know or ask which country either person is in, so a payment from the Caribbean to West Africa works like one across the street, with the same rules and the same way of working out the fee. A person could also pay with one thing and have the other side receive another, with the network finding the route (*planned*).
- **Also from Stellar:** gifts locked on the network until they are claimed. The sponsor sets who may claim and by when, and whatever is left returns to them (*planned*).
- **Why:** families, artists and small traders are spread across the world. Their money should reach each other directly, even when the receiver has never held a coin before.
- **What it leaves out:** a supply created at the start, and choosing which validators to trust.

##### TRON (2018)

- **The idea:** most people want to send something and be done. The chain should stay out of the way.
- **What IANI takes:** plain, familiar token payments, and businesses that can cover their customers' fees (*planned*).
- **Why:** a customer at a counter should not have to think about fees.
- **What it leaves out:** a small elected group of block producers, and locking up coins to earn cheaper use.

##### Sui (2023)

- **The idea:** digital things should behave like things. Each has an owner and a history, and can be handed over.
- **What IANI takes:** tickets and collectibles as objects of their own (*planned*), several actions that succeed or fail together (*planned*), and fees paid by a sponsor (*planned*). Goods tokens already have a clear life: bought, sent, presented, then fulfilled or refunded.
- **Why:** paying and receiving should be one step, with no moment when one side has everything.
- **What it leaves out:** consensus by stake, and its contract language.

**The edges: growing, connecting and keeping private**

##### Avalanche (2020)

- **The idea:** one chain does not have to do every job.
- **What IANI takes:** the option of a separate network for a special purpose, if one is ever truly needed (*planned*).
- **Why it waits:** proof of work is only as strong as the miners behind it. Splitting a young community would make every part easier to attack, so IANI starts as one chain.
- **What it leaves out:** several chains at launch, and security by stake.

##### Polygon (2020)

- **The idea:** connect to other chains, but assume that one of them will fail.
- **What IANI takes:** a hard limit for any future bridge, so that a broken chain can never take out more than was put in through it (*planned*).
- **Why:** a failure somewhere else should not become a loss here.
- **What it leaves out:** its coin, and settling on another chain.

##### Midnight (2026)

- **The idea:** the internet can be rebuilt so that people own their part of it. Today an app's owner holds everyone's data and can shut anyone out. On Midnight, an app's rules run on a shared network, and private data stays on each person's own device. The app sees proof that a rule was met, not the data behind it.
- **What IANI takes, as a place to build:** Midnight's infrastructure for a decentralized web (*planned*). Developers write private apps with its open tools, in a language close to one that web developers already know. People could use them with IANI as the money: a marketplace for art, music and crafts made as NFTs, a community that votes in private, a ticket that proves it is real without naming its holder.
- **What IANI takes, as an idea:** privacy is choosing what to show. A person could claim a gift once without revealing who they are (*planned*). Whatever becomes public must be stated openly.
- **Why:** money is only one part of a free internet. IANI keeps its own chain small and simple, so that it stays easy to mine and check, and apps can grow beside it on a network made for them.
- **What it leaves out:** permissioned block producers and a second token for fees. Apps built on Midnight follow its rules and pay its fees, but IANI itself keeps working without it.

Taken together, Bitcoin gives IANI its principle. Monero gives it its doorway and its belief in privacy for all, and Zcash the means to keep that promise. Zcash and Bitcoin Cash also give it a fair and steady start. Polkadot, Cardano and Ethereum shape how it is built. Midnight offers a place to build a private web around it, and the rest shape how it should feel, grow and protect people. What IANI adds is the goods token: a claim on an everyday thing, with real mined coins locked behind it.

These are inspirations, not partnerships. IANI shares no coin, security or miners with any of these networks, and depends on none of them.

## 2. Technical Architecture

### 2.1 Core Implementation

IANI follows Bitcoin's proven architecture while introducing several key modifications:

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
    uint256  minerReward;        // the reward, sealed as a private coin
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

There are no public balances. Money is held as separate private coins, much like cash in a pocket:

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

### 2.2 Consensus Mechanism

IANI implements proof of work. Miners compete to find a valid block, every node checks it, and the chain with the most total work is the one everybody follows.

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

Identity on IANI is cryptographic. It is a pair of keys that a person makes and holds, and nothing else. This provides:

- **Keys.** Anyone can make an identity on their own device, without asking, registering or being online. A person can have as many as they like.
- **Addresses.** An address can be shared safely. It carries no name, and nobody can use it to look up a balance or a payment.
- **Viewing keys.** A person can let someone they choose, such as an accountant, see their payments without being able to spend.
- **Signatures.** Only the private key can sign for its address, and every node checks every signature.
- **Self-custody.** Nobody can sign for someone else, freeze their account or recover a lost key.

Private payments already rest on zero-knowledge proofs. Proofs about a person are planned as a later addition, such as "I have not claimed this yet", without showing who is asking.

### 3.2 Cultural Heritage Integration

This is planned to follow goods tokens. It will enable:

- Digital preservation of cultural assets
- NFTs for art, music and crafts, made and sold by the people who create them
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

The network cannot see whether food changed hands. It limits what a dishonest seller can take, and it keeps a public count of what each seller has sold, handed over and refunded. The listing is public because it is an offer to everyone. Who bought is not.

### 3.4 Payments and Financial Inclusion

- Direct payments from one person to another, with nobody in between
- The same payment within a town or between continents, with no added charge for crossing a border
- Private payments by default, for everyone
- No account to open and no minimum balance to keep
- Fees that a sponsor can pay, so a free meal token would cost its holder nothing to use (*planned*)

## 4. Economic Model

### 4.1 Token Economics

- **Native token:** IANI
- **Total supply:** about 994.6 million IANI, never more than 1 billion
- **Initial distribution:** none. Supply will start at zero
  - 100% - Mining
  - 0% - Public sale, team, advisors, founders or reserve
- **Launch:** mining opens to everyone at once
- **Price:** floating, with no peg and no promised return

### 4.2 Network Economics

#### 4.2.1 Transaction Fees

- **Base transaction fee:** 0.000001 IANI per byte
- **Execution:** a further charge for the computing a transaction needs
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

Gifts from a fund will use claims that the network enforces (*planned*):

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

Registering a work creates no new coins. Artists will earn by selling their own NFTs, tickets and passes, and sponsors can reward preservation work from IANI they already hold.

#### 4.4.2 Cultural Fund Distribution

A suggested split for a voluntary cultural fund:

- **Preservation projects:** 35%
- **Digitising physical works:** 25%
- **Cultural education:** 20%
- **New preservation technology:** 15%
- **Emergency preservation:** 5%

### 4.5 Economic Sustainability

#### 4.5.1 Long-term Viability

- A public schedule that nobody can change alone
- Miners paid by new coins and fees
- Demand that comes from goods people want
- Community work paid for by gifts and ordinary trade, never by new coins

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

### 5.3 Cultural Asset Security

#### 5.3.1 Cultural Data Protection

Cultural records will follow these rules:

- Only a fingerprint of the work goes on the ledger
- The work itself is stored by its keepers, in more than one place
- The artist or community decides what is published
- A disputed claim can be marked as disputed, and the history stays

### 5.4 Incident Response

#### 5.4.1 Emergency Procedures

Nobody can pause the network or reverse a payment. When something goes wrong:

1. The fault is reported privately, then fixed.
2. The fix is published with an explanation.
3. Each person running a node decides whether to install it.

A failure in one application is repaired in that application. The ledger's history is not rewritten for it.

### 5.5 Auditing and Monitoring

#### 5.5.1 Continuous Monitoring

- Anyone can check every block, every proof and every reward ever issued
- Mining concentration is estimated and published, and a group near 25% is looked into
- Sellers' counts of sales, handovers and refunds are public, and buyers are not

### 5.6 Privacy Considerations

#### 5.6.1 Data Protection

- Every payment hides its sender, receiver and amount
- Rewards, fees, listings, and the number of units each seller has sold are public
- People choose who may see their own payments, with viewing keys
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

### 6.3 Cultural Preservation Governance

Artists and cultural institutions decide how their work is recorded and described. An institution can publicly vouch for a record, and nobody's approval is required to make one.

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
    uint32_t maxBlockSize     = 1024 * 1024;   // bytes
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

Private payments take more room than public ones, because each carries its own proof. The limits grow only if household computers can keep up.

### 7.2 Node Interface

Any node answers the same questions, with no account or permission needed:

```text
Transactions    submit, follow until included, estimate the fee
Blocks          by height, by hash, latest
Sealed coins    new ones, for wallets to find their own
Goods           listings, holdings, presented tokens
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
    CANCEL,           // seller declines, or holder takes the token back
    REFUND            // reclaim locked IANI after an offer ends
};
```

These are the only things a person can do on the network. There is no action that mints, seizes, pauses or changes the rules. General-purpose smart contracts are not part of the first network.

## 8. Future Development

### 8.1 Planned Features

- **Layer 2 Scaling Solutions**
  - Payment channels for small, frequent payments
  - Rollups, if demand justifies them
- **Cross-Chain Integration**
  - Wallet access to other networks
  - Bridges with strict limits on what can be lost
- **Decentralized Web**
  - Private apps built on Midnight's infrastructure, with IANI as the money
  - Sign-in with a key the person holds, in place of an account a company holds
- **Culture and Commerce**
  - Art, music and crafts as NFTs, with private proofs through a network such as Midnight
  - Common formats for tickets and collectibles
  - Agreements that release payment when work is accepted

### 8.2 Research Areas

- **Scaling:** adaptive block size, rollups, parallel processing
- **Privacy:** hiding how goods tokens move, smaller and faster proofs, private credentials
- **Contracts:** smart contracts, if people need them
- **Preservation:** keeping cultural works available for the long term

## 9. Conclusion

### 9.1 Summary of Innovation

IANI represents an approach to blockchain technology that combines:

- **Technical innovation** through accessible mining, private payments and redeemable goods
- **Economic empowerment** via self-custody and financial inclusion
- **Cultural heritage preservation** using blockchain technology
- **Sustainable development** through fair issuance and community participation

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

Together, we can build a blockchain infrastructure that serves the needs of the people who use it while preserving their rich cultural heritage for future generations.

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
     [Wallet]       [Seller's Counter]   [Cultural Records, later]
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
|     Cultural Records, later  |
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
```

### C. Cultural Records

An outline for the planned cultural features.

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
