# Roadmap

<!--
Milestones are in delivery order. Epics use the scholar-coordination roadmap
format; the size:kind:stack on each work item is its routing key.
-->

Order matters more than dates here, so there are none yet. Each milestone ends with something a person can use.

## M1 — Lab chain
Goal: The whole idea runs on one computer.
Exit: Mining, payments, goods tokens and reorganisations pass their tests; a second chain replays the demo and agrees.

### lab — Rules and reference chain
Coin schedule, ASERT difficulty, RandomX, signed transactions, fork choice, goods tokens. Done in the first pull request.

## M2 — Networked node
Goal: Several computers mine one chain together.
Exit: Three nodes and two miners on separate machines stay in agreement through a disconnect and a reorganisation.

### node — IANI node
A standalone Polkadot SDK node with proof of work in place of its default Aura, GRANDPA and Sudo.
- `M:spike:chain` Boot the pinned SDK release and list every privileged call that must go.
- `L:feature:chain` RandomX in `sc-consensus-pow`, with ASERT and most-work fork choice.
- `M:feature:money` Block rewards, maturity and fees from `iani-rules`.
- `M:feature:money` Goods tokens as a pallet that calls `iani-rules`.
- `M:test:chain` Feed the same random transactions to the node and the lab chain; balances must match.

### ops — Running it
Depends on: node
- `S:docs:docs` Guide: run a node on a Windows desktop.
- `M:feature:infra` Release builds for Windows, macOS and Linux with checksums.
- `S:test:infra` Measure memory, disk and hash rate on older desktops.

## M3 — LIGNUM and the counter
Goal: Someone who has never used crypto redeems a plate of food from a phone.
Exit: A buyer and a seller complete the full jerk chicken flow by QR code on the test network.

### wallet — LIGNUM
Depends on: node
- `L:feature:sec` Keys created and kept on the device, with backup and restore.
- `M:feature:web` Send, receive, and show goods tokens with their expiry and locked IANI.
- `M:feature:web` Present by QR code.
- `M:feature:money` Redeem with one scan: the holder signs, the seller sends, and the fee comes out of the locked IANI.

### seller — Seller page
Depends on: node
- `M:feature:web` List an item, see what is sold, confirm a handover.
- `S:feature:web` Public seller record: units sold, handed over, refunded.

### gasless — No IANI needed to eat
Depends on: node
- `M:feature:money` A seller or sponsor can pay the network fee for a customer.
- `M:feature:money` Airdrops: a sponsor locks IANI or goods tokens for people to claim; unclaimed ones go back.

### explorer — JamExplorer
Depends on: node
- `M:feature:web` Blocks, transactions and goods tokens, with reorganisations shown honestly.

## M4 — Market and Discover
Goal: Goods tokens trade, and people find them nearby.
Exit: Two strangers swap JERK for APPLE without trusting each other; a visitor finds a seller on a map.

### market — Trading
Depends on: wallet
- `M:feature:money` Swap offers that complete in full or not at all.
- `M:feature:web` Prices, volume and holders for each token.

### discover — LIGNUM Discover
Depends on: wallet
- `L:feature:web` Map of sellers who opted in. Searching never sends or stores an exact location.
- `M:feature:web` Quests: visit three sellers, unlock a sponsored meal.

## M5 — Public testnet
Goal: People across Jamaica run it without us.
Exit: 60 days of public operation, the last 30 without a critical fault; at least 20 independent miners in five parishes.

### private — Private payments
Depends on: node, wallet
- `L:spike:sec` Run Zcash's Orchard library alone: licence, proof time on a cheap phone, checking time on an old desktop.
- `L:feature:chain` A pool of private coins in place of public accounts, with mining rewards paid into it.
- `M:feature:money` Hold rewards, seller payouts, refunds and failed purchases until their owner collects them.
- `M:feature:chain` Count blocks and fees by weight, with a separate limit on proof checking time.
- `L:feature:sec` Wallet keys, scanning, proofs and viewing keys.
- `M:feature:money` Buying goods from the private pool without showing the buyer.
- `M:test:chain` Try to create coins, spend one twice, and link payments.

### testnet — Open network
Depends on: node, wallet, private
- `M:test:chain` Attack drills: rented hash power, bad clocks, network splits.
- `M:feature:sdk` JavaScript SDK and a checkout button for websites (JamPay).
- `S:docs:docs` Workshop kit for schools and community centres.

## M6 — Midnight
Goal: Prove you qualify without showing who you are.
Exit: A person claims a one-per-person airdrop on the test network using a Midnight proof, and cannot claim twice.

### midnight — Private claims
Depends on: gasless
- `M:spike:web3` Run Midnight's own example locally and record versions.
- `L:feature:sec` Compact contract: valid credential, one claim per campaign, nothing personal published.
- `M:feature:sec` Carry an approved claim to IANI with a limited budget.

## Not before outside review

A network with real value, buying or selling IANI for cash, a JMD reserve, and bridges to other chains. Each needs a security audit and advice from a Jamaican lawyer on the 2026 virtual asset rules first.
