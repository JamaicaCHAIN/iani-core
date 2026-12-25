# Decisions

The reasons behind the [whitepaper](../WHITEPAPER.md) and the [design](design.md).

Each one can still change before a public network exists. After that, changing any consensus rule means a fork.

## Made

| # | Decision | Why |
|---|---|---|
| 1 | Goods tokens come first. Homes, vehicles and other titled property are out of scope. | They need courts and registries. A plate of food needs a cook. |
| 2 | Every unit of a goods token is backed by IANI in escrow, at least half its price. | This is what makes it more than a memecoin: a seller who vanishes cannot take everything. |
| 3 | A listing's price and terms never change. A new price is a new listing. | All units of one token stay worth the same, so they can trade freely. |
| 4 | Redeeming takes two steps: the holder presents, the seller confirms. | The seller sees the units locked before handing over food; the holder can withdraw if the seller goes silent. |
| 5 | Rules live in one pure crate with no clock, network or signature code. | The lab chain and the networked node can run the same transactions and must agree. |
| 6 | An invalid transaction makes its block invalid. | Nobody pays for failed transactions, and there are no half-applied states. The networked node differs: it charges the fee for a failed call and undoes the rest, because the SDK has no other way to stop free spam. |
| 7 | Exact ties in work go to the lower block id. | Nodes that saw the two blocks in a different order still agree. The node compares the hash of the proof of work, which it knows sooner. |
| 8 | No admin key, pause, or mint call exists. | The network has to outlive the people who started it. |
| 9 | IANI floats. It is not pegged to the Jamaican dollar. | A peg needs a reserve and someone in charge of it. |
| 10 | Goods tokens are built before the Midnight integration. | They are the reason people would come. |
| 11 | `WHITEPAPER.md` is the source of truth. Older designs are in `docs/history/`. | One place to look, for people and for coding agents. |
| 12 | A block's time only has to be later than its parent's, and at most 10 minutes ahead of the checker's clock. | Simple, and home computers drift. |
| 13 | Difficulty is measured from block 1, not from a launch date in the genesis file. | A late launch does not make the first blocks free. |
| 14 | There is no finality vote. More blocks on top means safer. | A vote needs a fixed set of voters, which this network does not have. |
| 15 | Each network ships as a fixed file with its first block. | A Mac and a Windows PC compiled the same runtime to different bytes, which put them on separate chains. |
| 16 | THORChain is left out of the design for now. | It is a swap protocol more than a chain to learn from. |
| 17 | The network and its coin share one name, IANI, with nothing added. It replaces JamaicaCHAIN and JMC. | It is "I an' I", from the Rastafari "I and I", and it names a technology, not an organisation or a country. INI, the first idea, is already the ticker of another proof-of-work chain, InitVerse. |
| 18 | IANI is the only named unit, and it is never plural: 2 IANI, 0.5 IANI. | One word to learn. A second name for small amounts was tried on December 24, 2026 and dropped the same day. |
| 19 | The wallet is called LIGNUM. It replaces JamWallet. | Lignum vitae is a very hard, strong wood. |
| 20 | Lab 1 keeps its first block, id and protocol id from before the rename. | Test nodes stay on the same chain. The next test network takes the new identity. |
| 21 | The whitepaper follows the November 2024 original section by section, with today's design in each, and carries the founding declaration of December 1, 2024. JAM-DEX integration and parish-based validation are gone. Technical detail moved to `docs/design.md`. | A whitepaper says what the network is and why. Test results, the wallet and links to other documents made it too detailed. |
| 22 | Only the founding declaration speaks for Jamaica. The rest of the whitepaper is neutral. | The declaration is a dated historical statement and stays word for word. IANI itself is technology that belongs to no country. |
| 23 | Every IANI payment is private: sender, receiver and amount are hidden, with no public option. Public accounts are replaced by private coins before the public network. | The owner chose full privacy on December 24, 2026. Optional privacy exposes the few who use it, and changing this after launch would mean a fork. The cost is larger transactions, and a supply that rests on proofs instead of public balances. |
| 24 | A payment's sender is hidden among every private coin, not a small group. | A larger crowd is harder to see through. Zcash works this way, and Monero is moving to it. |
| 25 | Private payments are built on Zcash's Orchard protocol as corrected for Ironwood. | It is written in Rust, live since July 28, 2026, needs no trusted setup, and its supply rule is machine-checked. Monero's FCMP++ was still in testing. A trial of the library comes first and could still rule it out. |
| 26 | Blocks are limited by weight, as in Bitcoin: proofs and signatures count for a quarter of ledger data. | Most of a private payment is its proof, so about 2.6 times as many fit. The proof is needed only for checking. The limit itself stays open (G). |
| 27 | IANI's main languages are Rust and Haskell. Rust runs the node. Haskell is a second version of the rules, outside the node, and every change is tested by giving both the same random transactions. | A mistake in the money rules has to be made twice, in two very different languages, to go unnoticed. Joining both inside the node would make it slower and harder to build. |
| 28 | A holder can redeem a token with one scan: they sign the order, the seller sends it, and the fee comes out of the locked IANI. Presenting first stays for large orders. | Chosen by the owner on December 24, 2026. With private money, two steps would mean a payment of up to 30 seconds on a cheap phone and then a wait for a block, about two minutes on average. The risk is that a holder moves the token before the block lands, which is small for a plate of food. |
| 29 | Mining rewards, seller payouts, refunds and failed purchases are held on the chain under a key until their owner collects them as a private coin. | Chosen by the owner on December 24, 2026. The chain cannot make a private coin for someone who is offline or unknown, and a private coin cannot be made to wait 100 blocks. One rule covers every case. The cost is that the amount, but not the owner behind a one-time key, is visible until it is collected. |
| 30 | Nodes find each other the way Bitcoin's do: built-in seeds, DNS seeds, asking peers, and remembering peers between runs. A node can also ask the router to open its port, but only when told to. | The owner asked for Bitcoin's methods on December 24, 2026. Bitcoin opens the port by default. This node is not audited, so the person running it decides. |
| 31 | Solana is one of the networks IANI learns from, above all for memecoins, which the goods token came from. It is an inspiration only: IANI does not run on Solana or depend on it. | The owner said on December 24, 2026 (Eastern time) that Solana may be the most important influence, and that the idea of a jerk chicken token came from memecoins. |

## Open

| # | Question | Needed by |
|---|---|---|
| A | Finite supply (current: 994.6M IANI, under a 1B ceiling) or a small permanent reward to pay for security? | Public testnet |
| B | Difficulty half-life. Candidate is 12 hours; compare 6, 24 and 48 under sudden loss of miners. | Public testnet |
| C | Signature type. The lab uses ed25519. The node accepts ed25519, sr25519 and secp256k1 for now; the wallet has to pick one default. **Proposed:** Ed25519, which LIGNUM uses. The lab chain uses it too, audited JavaScript code exists for it, and hardware wallets support it. | LIGNUM |
| D | Starting difficulty. The lab's is trivially easy. | Public testnet |
| E | IANI's price floats, so a listing priced in IANI can drift from what the food costs. Short expiry limits this. Is that enough for sellers? | Seller app |
| F | Final name for the "goods token" idea. | Seller app |
| G | Block size, execution limit and fee weights, from measurements. | Public testnet |
| H | How is a fee sponsor's approval limited, and what happens if it runs out? | LIGNUM |
| I | Which verifier, credential and claim design to use with Midnight? | Midnight |
| J | On the node, an account emptied to exactly zero IANI is forgotten, including its transaction count. If it is funded again, an old transaction signed without an expiry could be replayed. Should wallets always sign with an expiry, or should the node remember such accounts? **Proposed:** both. LIGNUM already sets an expiry and never empties an account. The node should also remember, because other software may do neither. That changes consensus, so it needs its own pull request. | LIGNUM |
| K | `buy` names a listing only by its number, and `fulfil` an order by its number. A dishonest node could show one listing and sell another, and a reorganisation can renumber new ones. Should the calls carry more? **Proposed:** `buy` also carries the seller and the most the buyer will pay, and `fulfil` the holder. This changes consensus. | Public testnet |
| M | How do goods tokens move privately? **Proposed:** start with a one-time key for each unit, and move to private assets once a reviewed design is live. | Public testnet |
| N | How does someone pay in IANI inside an app built on Midnight? | Apps on Midnight |
| O | Who runs the first nodes that anyone on the internet can reach, and who runs a DNS seed? **Proposed:** home computers of the first testers, then several run by independent people before a public network. The owner decided against a rented server on December 24, 2026, as not decentralized. | Public testnet |
