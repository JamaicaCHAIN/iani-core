# IANI: Sovereignty for the People

**White paper**

## Abstract

This white paper introduces IANI, said "I an' I", an independent blockchain secured by the computers people already own. It includes:

- Proof of work that ordinary processors can mine
- A native coin that comes only from mining, with no premine, founder share or public sale
- Tokens that can be redeemed for real, everyday goods
- Cultural heritage preservation
- No administrator, and no owner

IANI is the name of both the network and its coin. It comes from the Rastafari "I and I", which speaks of people as one.

## Table of Contents

1. [Introduction](#1-introduction)
2. [Genesis Block](#2-genesis-block)
3. [Technical Architecture](#3-technical-architecture)
4. [Key Features](#4-key-features)
5. [Economic Model](#5-economic-model)
6. [Implementation Timeline](#6-implementation-timeline)
7. [Security Considerations](#7-security-considerations)
8. [Governance](#8-governance)
9. [Future Development](#9-future-development)
10. [Conclusion](#10-conclusion)

[References](#references)

## 1. Introduction

### 1.1 Vision

IANI aims to create a robust digital infrastructure that powers Jamaica's transition into a leading blockchain economy while preserving its unique cultural identity and fostering financial inclusion.

It is open to everyone. Someone mining in Florida follows the same rules as someone mining in Kingston.

### 1.2 Background

The evolution of digital currency and blockchain technology represents a four-decade journey of innovation, from which IANI draws key foundational principles.

**Digital privacy (1983).** David Chaum's work on blind signatures showed that a payment can be valid without revealing who made it [1]. IANI holds to the same idea: prove what is needed, and disclose nothing else.

**Digital currency pioneers (1996).** E-gold showed that people wanted digital money, and that money run by one company can be stopped by stopping the company [2]. IANI has no company behind it and no reserve to seize.

**Unforgeable costliness (1998).** Nick Szabo's Bit Gold proposed a currency whose units are costly to make and easy to check [3].

**Bitcoin (2008).** Satoshi Nakamoto joined these ideas into a network where anyone can mine, anyone can verify, and nobody is in charge [4].

IANI builds on these foundations and adds two things: mining that stays within reach of a household computer, and tokens tied to things people eat, use and enjoy.

### 1.3 Principles

1. **No owner.** Founders have no special power to mint, seize, pause or change anything.
2. **No entry fee.** Nobody has to buy or lock coins to mine.
3. **Self-custody.** People hold their own keys.
4. **Fixed, public money rules.** Every coin is created by the same formula, in the open.
5. **Use before speculation.** Meals, merchants, music and education matter whatever the coin trades at.
6. **Privacy by design.** Names, identity documents and home addresses never go on the public ledger.

## 2. Genesis Block

Every chain begins with a block that has no parent. This is the declaration IANI begins from, as it was written on December 1, 2024, when the network was called JamaicaChain.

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

The genesis block creates no coins. The first IANI belongs to whoever mines the first block after it.

## 3. Technical Architecture

### 3.1 Consensus

IANI uses proof of work. Miners compete to find a valid block, every node checks it, and the chain with the most total work is the one everybody follows.

| Parameter | Value |
|---|---|
| Mining algorithm | RandomX, designed for ordinary processors [5] |
| Block time | 120 seconds on average |
| Difficulty | Adjusted every block (ASERT) [6] |
| Block size | Up to 1 MiB |
| Finality | More blocks on top means safer |
| Mining reward maturity | 100 blocks |

These settings are proposed, and are fixed before a public network opens.

### 3.2 Block Structure

```text
BlockHeader {
    version
    parent          id of the block before it
    height
    time
    target          how hard this block was to mine
    transactions    root over the block's transactions
    ledger          root over the resulting balances
    miner           account that earns the reward
    nonce
}
```

### 3.3 Who Takes Part

- **Miners** propose blocks and earn the reward and the fees.
- **Full nodes** check every rule for themselves. They are what stops a dishonest miner from printing coins.
- **Everyone else** holds a key and signs their own transactions.

No one needs identity papers, membership or a stake to do any of these.

### 3.4 What We Draw from Other Chains

| Network | What IANI takes from it |
|---|---|
| Bitcoin | Open mining, independent verification, predictable issuance |
| Monero | RandomX, and a mining community built on ordinary computers |
| Bitcoin Cash | Difficulty that adjusts with every block |
| Zcash | A slow start to issuance, without the founder reward |
| Ethereum | Common token formats and readable signing |
| Polkadot | A toolkit for building an independent chain |
| Cardano | Written design reasons and independent checking of the money rules |
| Avalanche | Separate networks for special purposes, if ever needed |
| TRON | Simple, familiar payments |
| Stellar | Claimable gifts, and cash services run by independent providers |
| XRP Ledger | A native coin as a bridge between other assets |
| Sui | Fees paid by a sponsor, and assets as objects |
| Polygon | One payment flow over many providers |
| Midnight | Proving a fact without showing the document |

IANI shares no security, coin or validators with any of them, and naming them implies no partnership.

## 4. Key Features

### 4.1 Goods Tokens

A goods token is a claim on one real thing from one seller: a plate of jerk chicken, a bag of apples. It moves as freely as a memecoin, with one difference. IANI is locked behind every unit.

1. A seller lists an item, its price, how many there are and when the offer ends.
2. A buyer pays. The seller receives part of the price now, never more than half. The rest is locked with the token.
3. The holder keeps it, gives it away or trades it.
4. At the counter, the holder presents the token and the seller hands over the goods.
5. The token is burned and the locked IANI goes to the seller.
6. If the offer ends first, the holder takes the locked IANI back.

The network cannot see whether food changed hands. It limits what a dishonest seller can take, and it keeps a public record of every sale and handover.

### 4.2 Cultural Heritage

Artists and communities can use the network for:

- Tickets, passes and collectibles sold directly by the artist
- Public records showing that a work existed, unchanged, on a given date
- Digital preservation of music, art and stories, led by the people who made them

A record proves that a file existed. It does not prove who made it or transfer copyright.

### 4.3 Fees Paid by a Sponsor

Someone holding a free meal token should not have to buy coins to use it. A sponsor can pay the network fee, without gaining any control over the holder's tokens.

### 4.4 Financial Inclusion

Holding, sending and mining IANI needs no bank account and nobody's approval. Exchanging it for cash is a separate business, run by independent providers who follow the law where they operate.

## 5. Economic Model

### 5.1 The Coin

| Property | Value |
|---|---|
| Name | IANI |
| Small amounts | iyah: 1 IANI = 1,000 iyah |
| Supply at genesis | 0 |
| Source of new coins | Mining only |
| Full block reward | 250 IANI |
| Slow start | The reward rises over the first 43,200 blocks, about 60 days |
| Halving | Every 2,000,000 blocks, about 7.6 years |
| Total supply | About 994.6 million IANI, never more than 1 billion |
| Team, founder or treasury share | None |
| Fees | All to the miner |

Zero supply at genesis, mining as the only source and no founder share are settled. The amounts are proposed. One question stays open until before a public network: whether supply should end, or a small permanent reward should keep paying miners for security.

### 5.2 Issuance

For a block at height `h`:

```text
scheduled(h) = 250 IANI, halved once for every 2,000,000 blocks completed before h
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

### 5.3 Price

IANI floats. It is not pegged to the Jamaican dollar or anything else, and nobody promises a price, a return or a buyback. Its value is whatever people freely give for it.

### 5.4 Community Distribution

Gifts and airdrops use coins that have already been mined. They support:

- Computers and training for community miners
- Workshops across all fourteen parishes
- Sponsored meals from local sellers
- Digitising cultural work

## 6. Implementation Timeline

| Phase | What people can do |
|---|---|
| 1. Foundation | Mine, pay and redeem a goods token on one computer |
| 2. Network | Mine one chain together from several computers |
| 3. Counter | Redeem a plate of food from a phone |
| 4. Market | Trade one goods token for another, and find sellers nearby |
| 5. Public test network | Join from anywhere |
| 6. Privacy | Claim a gift without revealing who they are |

A network with real value opens only after a public test period, an outside security audit and legal review. Mining then starts for everyone at once, from zero.

## 7. Security Considerations

- **Mining attacks.** A young network with little mining can be attacked cheaply. Larger payments should wait for more blocks. Even an attacker with most of the mining power cannot create extra coins or spend someone else's.
- **Dishonest sellers.** At least half of every sale stays locked until the goods are handed over or the offer ends.
- **Price swings.** A seller may owe goods worth more than they were paid. Short offers limit this.
- **Lost keys.** Nobody can recover them or reverse a payment. People need backups they have tried restoring.
- **Public records.** Balances and payments are visible to all, and the ledger cannot forget. Private information stays off it.

## 8. Governance

There is no administrator key, no pause, no seizure and no way to mint outside the schedule.

A change to the rules is proposed in public, with its reasons and effects. Each person running a node chooses which rules to run. Coins give no vote. If people disagree deeply enough, they are free to go separate ways.

No company runs IANI. Businesses built on it are responsible for themselves, and for following the law.

## 9. Future Development

- Privacy proofs that confirm one fact and keep the rest private
- Connections to other networks, with their risks shown plainly
- Payment channels and other ways to grow, without shutting out household computers
- Smart contracts, if people need them

## 10. Conclusion

### 10.1 Summary

IANI combines:

- **Technical innovation** through mining that ordinary computers can do
- **Economic empowerment** through a coin nobody controls and tokens worth a real meal
- **Cultural heritage preservation** led by the people whose culture it is
- **Sustainable development** through local sellers, skills and shared infrastructure

### 10.2 Vision for Jamaica's Digital Future

As IANI evolves, it will serve as:

- A catalyst for digital transformation across Jamaica's parishes
- A guardian of Jamaican cultural heritage in the digital age
- An engine for economic growth and financial inclusion
- A model for blockchain innovation in the Caribbean region

### 10.3 Call to Action

The success of IANI depends on active participation from:

- Developers and technologists to build and enhance the platform
- Cultural institutions to preserve and digitize heritage
- Parish councils to maintain network integrity
- Community members to engage with and govern the platform
- Businesses to build innovative applications and services

Together, we can build a blockchain infrastructure that not only serves Jamaica's unique needs but also positions the nation as a leader in blockchain innovation while preserving its rich cultural heritage for future generations.

The test of sovereignty is not whether the network can make its founders wealthy. It is whether people can use it, verify it, build on it and continue operating it when its creators are no longer present.

**Built by Jamaicans. Accessible to the world. Governed by no single owner.**

## References

1. Chaum, D. (1983). "Blind Signatures for Untraceable Payments." Advances in Cryptology.
2. E-gold, Ltd. (1996). "Electronic Currency System."
3. Szabo, N. (1998). "Bit Gold."
4. Nakamoto, S. (2008). "Bitcoin: A Peer-to-Peer Electronic Cash System."
5. RandomX. https://github.com/tevador/RandomX
6. ASERT difficulty algorithm. https://reference.cash/protocol/forks/2020-11-15-asert
