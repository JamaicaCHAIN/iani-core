# IANI: A Decentralized Digital Infrastructure for Everyone's Economic Future

## Abstract

This white paper introduces IANI, said "I an' I", an independent blockchain infrastructure built on Bitcoin's principles and designed to give people everywhere an equal place in the digital economy. It includes:

- Proof of work that ordinary computers can mine
- Cultural heritage preservation
- Tokens that can be redeemed for real, everyday goods

IANI is the name of the network and of its coin. It comes from the Rastafari "I and I", which speaks of people as one.

## Table of Contents

- [Genesis Block](#genesis-block)
- [1. Introduction](#1-introduction)
- [2. Technical Architecture](#2-technical-architecture)
- [3. Key Features](#3-key-features)
- [4. Economic Model](#4-economic-model)
- [5. Implementation Timeline](#5-implementation-timeline)
- [6. Security Considerations](#6-security-considerations)
- [7. Governance](#7-governance)
- [8. Technical Specifications](#8-technical-specifications)
- [9. Future Development](#9-future-development)
- [10. Conclusion](#10-conclusion)
- [References](#references)
- [Appendix](#appendix)

## Genesis Block

This is the declaration IANI began from. It is kept exactly as it was written on December 1, 2024, when the network was called JamaicaChain.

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

**Genesis Block - December 1, 2024**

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

IANI has its own consensus, coin and rules. It adapts several key concepts from the networks that came before it. Those marked *planned* are not in the current design and come later.

**Bitcoin (2009)** proved that strangers can agree on one ledger without a company in the middle. IANI adapts:

- Mining open to anyone, with every node checking every rule
- A public issuance schedule with halvings
- A 100-block wait before mined coins can be spent
- Public improvement proposals that node operators are free to refuse

**Monero (2014)** kept mining within reach of ordinary computers. IANI adapts:

- RandomX, a mining algorithm designed for general-purpose processors
- A block about every two minutes
- Shared mining without a pool operator (*planned*)

IANI differs in that ordinary payments are public.

**Zcash (2016)** began with small rewards that grew over its first weeks. IANI adapts the slow start, so the first people to hear of it do not take an outsized share. It leaves out the founder reward.

**Bitcoin Cash (2017)** adopted ASERT, a formula that corrects difficulty at every block. IANI uses it so that blocks stay steady as miners come and go. Block size that adapts to demand is a subject for research.

**Ethereum (2015)** showed the value of common standards. IANI adapts:

- One common format for every goods token, so any wallet can show any seller's token
- Approval screens that say in plain words what is being signed
- Smart contracts and rollups remain possible later, if people need them

IANI differs in using proof of work and burning no fees.

**Polkadot (2020)** offers an open toolkit for building independent chains. IANI adapts its networking, storage and module system. It does not use Polkadot's shared security, coin or validators.

**Cardano (2017)** treats design as something to be written down and checked. IANI adapts the habit of recording its reasons, and of checking its money rules with two independent implementations.

**Stellar (2014)** made it simple to send money to someone who is not ready to receive it yet. IANI adapts gifts that wait to be claimed, and return to the sponsor if they are not (*planned*).

**XRP Ledger (2012)** uses its native coin as a bridge between other assets. IANI adapts the idea for goods: a jerk chicken token could be traded for an apple token through IANI when that is cheaper (*planned*).

**TRON (2018)** made sending tokens feel simple and familiar. IANI adapts the idea that a business can cover its customers' fees (*planned*), without elected block producers.

**Sui (2023)** made a person's first use of a blockchain easier. IANI adapts:

- Fees paid by a sponsor (*planned*)
- Several actions that succeed or fail together (*planned*)
- Tickets and collectibles as objects with an owner and a history (*planned*)

**Avalanche (2020)** lets a special purpose have its own network. IANI starts as one chain, because splitting a young mining community would weaken it. Separate networks remain an option if one is ever truly needed (*planned*).

**Polygon (2020)** works on limiting the damage when a connected chain fails. IANI adapts the idea for any future bridge (*planned*).

**Midnight (2026)** lets a person prove a fact without showing the document behind it. IANI adapts:

- Claiming a gift once without revealing who you are (*planned*)
- Private proofs for art, music and crafts made as NFTs (*planned*)

These are inspirations, not partnerships. IANI shares no coin, security or miners with any of these networks, and depends on none of them.

## 2. Technical Architecture

### 2.1 Core Implementation

IANI follows Bitcoin's proven architecture while introducing several key modifications:

- RandomX mining in place of SHA-256
- A new difficulty target for every block
- Accounts with balances
- Goods tokens built into the protocol
- A record of all balances and tokens committed to in every header

#### 2.1.1 Block Structure

```cpp
class CBlockHeader {
    // Kept from Bitcoin
    uint256  hashPrevBlock;      // the block before this one
    uint256  hashMerkleRoot;     // everything listed in this block
    uint64_t nNonce;             // the number a miner searches for

    // Added by IANI
    uint32_t nHeight;            // position in the chain
    uint256  hashStateRoot;      // every balance and token after this block
    uint256  minerAccount;       // earns the reward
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

The miner's account and the nonce are stored in the header's digest, a list of short records at its end. The nonce is added last, as the seal. The header says nothing about who or where the miner is.

A transaction carries:

```cpp
class CTransaction {
    Account   sender;
    Signature signature;         // Ed25519, sr25519 or secp256k1
    uint64_t  nExpiry;           // optional; the block after which it is void
    uint32_t  nNumber;           // counts up, so a payment cannot be repeated
    uint128_t nTip;              // optional extra fee for the miner
    Action    action;            // what to do, from the list in 8.3
};
```

A payment without an expiry could be repeated only if its account was emptied to exactly zero and funded again, so wallets should always set one.

The signature also covers the network's first block and the version of its rules, so a transaction signed for one network is worthless on another.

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

    // Every transaction is properly signed, numbered and paid for
    if (!ApplyTransactions(block)) return false;

    // The miner is owed exactly the reward and fees, and the results match
    PayMiner(block.header.minerAccount);
    return StateRoot() == block.header.hashStateRoot;
}
```

A transaction that is valid but cannot be completed, such as buying something sold out, changes nothing. Its fee is still paid, which keeps the network from being flooded for free.

## 3. Key Features

### 3.1 Identity Management System

Identity on IANI is cryptographic. It is a pair of keys that a person makes and holds, and nothing else. This provides:

- **Keys.** Anyone can make an identity on their own device, without asking, registering or being online. A person can have as many as they like.
- **Addresses.** An address comes from the public key and is safe to share. It carries no name.
- **Signatures.** Only the private key can sign for its address, and every node checks every signature. Ed25519, sr25519 and secp256k1 keys all work.
- **Self-custody.** Nobody can sign for someone else, freeze their account or recover a lost key.

Zero-knowledge proofs are planned. They would let a person prove one fact, such as "I have not claimed this yet", without showing which address or person is behind it.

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

The network cannot see whether food changed hands. It limits what a dishonest seller can take, and it keeps a public record of every sale and handover.

### 3.4 Payments and Financial Inclusion

- Direct payments from one person to another, with nobody in between
- No account to open and no minimum balance to keep
- Fees that a sponsor can pay, so a free meal token would cost its holder nothing to use (*planned*)

## 4. Economic Model

### 4.1 Token Economics

- **Native token:** IANI
- **Total supply:** about 994.6 million IANI, never more than 1 billion
- **Initial distribution:** none. Supply at genesis is zero
  - 100% - Mining
  - 0% - Public sale, team, advisors, founders or reserve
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

These amounts are proposed. One question stays open until a public network: whether supply should end, or a small permanent reward should keep paying miners for security.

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

## 5. Implementation Timeline

The order is set. Dates are not, because each phase ends when its work holds up.

### 5.1 Phase 1: Foundation

- **Core Protocol Development**
  - Proof of work and difficulty
  - Block structure and verification
  - Coin schedule
  - Goods token rules
- **Basic Infrastructure**
  - Network communication between nodes
  - Several computers mining one chain

### 5.2 Phase 2: Enhancement

- **Wallet Development**
  - Self-custody on a phone
  - Presenting and redeeming goods tokens at a counter
  - Fees paid by a sponsor
- **Market**
  - Trading one goods token for another
  - Finding sellers nearby

### 5.3 Phase 3: Testing

- **Public Test Network**
  - At least 60 days in public, the last 30 without a critical fault
  - Independent miners and nodes in many places
  - Network stress testing and simulated attacks
- **Security Audits**
  - Outside review of the consensus, node and wallet
  - A search for hidden privileged powers
- **Privacy**
  - Claiming a gift once without revealing who you are

### 5.4 Phase 4: Launch

- **Main Network Launch**
  - Rules, software and starting settings published well ahead
  - Mining opens to everyone at once, from zero supply
  - Test coins never convert
- **Community Expansion**
  - Developer documentation
  - Education programs and cultural partnerships

### 5.5 Post-Launch Support

- Cultural heritage integration: NFTs, tickets and cultural records
- Public monitoring of mining concentration and network health
- Community-driven improvements and protocol upgrades
- Documentation kept up to date

## 6. Security Considerations

### 6.1 Network Security

#### 6.1.1 Proof of Work Security Model

A block is as safe as the work piled on top of it. A young network with little mining can be attacked cheaply, so larger payments should wait for more blocks.

Even an attacker with most of the mining power cannot:

- Create coins outside the schedule
- Spend someone else's coins
- Change the rules other nodes check

#### 6.1.2 Resistance Through Distribution

- Many independent miners, so no one group decides what gets in a block
- Many independent nodes in many places, so there is no single thing to switch off
- Software and first-contact nodes from more than one source

Location is never checked by the protocol, because it cannot be proved.

### 6.2 Protocol Security

#### 6.2.1 Verification

- The coin schedule and difficulty rules are written twice, independently, and must agree
- An outside audit is required before any network with real value
- Releases can be rebuilt by anyone and compared
- There is no administrator key, emergency pause or forced upgrade

### 6.3 Cultural Asset Security

#### 6.3.1 Cultural Data Protection

Cultural records will follow these rules:

- Only a fingerprint of the work goes on the ledger
- The work itself is stored by its keepers, in more than one place
- The artist or community decides what is published
- A disputed claim can be marked as disputed, and the history stays

### 6.4 Incident Response

#### 6.4.1 Emergency Procedures

Nobody can pause the network or reverse a payment. When something goes wrong:

1. The fault is reported privately, then fixed.
2. The fix is published with an explanation.
3. Each person running a node decides whether to install it.

A failure in one application is repaired in that application. The ledger's history is not rewritten for it.

### 6.5 Auditing and Monitoring

#### 6.5.1 Continuous Monitoring

- Anyone can check every block, balance and coin ever issued
- Mining concentration is estimated and published, and a group near 25% is looked into
- Sellers' records of sales, handovers and refunds are public

### 6.6 Privacy Considerations

#### 6.6.1 Data Protection

- Balances and payments are public
- Private information stays off the ledger, because the ledger cannot forget
- Zero-knowledge proofs and selective disclosure are planned as a later addition

## 7. Governance

### 7.1 Network Governance

#### 7.1.1 Governance Structure

No company, council or founder governs IANI. Each person running a node chooses which rules to run. Coins give no vote.

### 7.2 Community Participation

Communities can form their own groups, choose their own representatives and vote on their own budgets, one member to one vote if they like. Those votes direct a group's own money and never the protocol.

### 7.3 Cultural Preservation Governance

Artists and cultural institutions decide how their work is recorded and described. An institution can publicly vouch for a record, and nobody's approval is required to make one.

### 7.4 Technical Governance

#### 7.4.1 Protocol Upgrades

1. A change is proposed in public, with its reasons, exact rules and risks.
2. It is discussed, reviewed and tested in the open.
3. Software that includes it is released with a starting block.
4. Node operators adopt it or do not.

People who disagree deeply enough are free to go separate ways. A change to the coin schedule needs its own proposal and its own independent review.

## 8. Technical Specifications

### 8.1 Network Parameters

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

    // Accounts
    uint64_t COIN             = 100000000;     // smallest parts in 1 IANI
    // Blocks, accounts and state are hashed with BLAKE2b-256
};
```

By size alone, this leaves room for about 26 transactions of 250 bytes a second. The limits grow only if household computers can keep up. These settings are proposed for the public network, and are fixed before it opens. Test networks may use shorter times.

### 8.2 Node Interface

Any node answers the same questions, with no account or permission needed:

```text
Transactions    submit, follow until included, estimate the fee
Blocks          by height, by hash, latest
Accounts        balance, next transaction number
Goods           listings, holdings, presented tokens
Network         current rules, connected nodes
```

### 8.3 Transaction Types

```cpp
enum TransactionType {
    TRANSFER,         // send IANI
    LIST_GOODS,       // offer an item
    BUY_GOODS,
    SEND_GOODS,       // give or send a token
    PRESENT,          // show a token at the counter
    FULFIL,           // seller confirms the handover
    CANCEL,           // seller declines, or holder takes the token back
    REFUND            // reclaim locked IANI after an offer ends
};
```

These are the only things an account can do. There is no action that mints, seizes, pauses or changes the rules. General-purpose smart contracts are not part of the first network.

## 9. Future Development

### 9.1 Planned Features

- **Layer 2 Scaling Solutions**
  - Payment channels for small, frequent payments
  - Rollups, if demand justifies them
- **Cross-Chain Integration**
  - Wallet access to other networks
  - Bridges with strict limits on what can be lost
- **Culture and Commerce**
  - Art, music and crafts as NFTs, with private proofs through a network such as Midnight
  - Common formats for tickets and collectibles
  - Agreements that release payment when work is accepted

### 9.2 Research Areas

- **Scaling:** adaptive block size, rollups, parallel processing
- **Privacy:** zero-knowledge proofs, private credentials
- **Contracts:** smart contracts, if people need them
- **Preservation:** keeping cultural works available for the long term

## 10. Conclusion

### 10.1 Summary of Innovation

IANI represents an approach to blockchain technology that combines:

- **Technical innovation** through accessible mining and redeemable goods
- **Economic empowerment** via self-custody and financial inclusion
- **Cultural heritage preservation** using blockchain technology
- **Sustainable development** through fair issuance and community participation

### 10.2 Vision for the Digital Future

As IANI evolves, it will serve as:

- A catalyst for digital transformation in communities everywhere
- A guardian of cultural heritage in the digital age
- An engine for economic growth and financial inclusion
- A model for blockchain innovation

### 10.3 Call to Action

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
              [ IANI: blocks, balances, goods ]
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
|     Miner Account            |
|     Seal (Nonce)             |
+------------------------------+
|          Block Body          |
|------------------------------|
| - Timestamp                  |
| - Transactions               |
|     Payments                 |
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
    Account   seller;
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

A proposed outline for the planned cultural features.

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
