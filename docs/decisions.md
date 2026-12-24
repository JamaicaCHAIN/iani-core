# Decisions

The reasons behind the [whitepaper](../WHITEPAPER.md), which is the source of truth for the design.

Each one can still change before a public network exists. After that, changing any consensus rule means a fork.

## Made

| # | Decision | Why |
|---|---|---|
| 1 | Goods tokens come first. Homes, vehicles and other titled property are out of scope. | They need courts and registries. A plate of food needs a cook. |
| 2 | Every unit of a goods token is backed by JMC in escrow, at least half its price. | This is what makes it more than a memecoin: a seller who vanishes cannot take everything. |
| 3 | A listing's price and terms never change. A new price is a new listing. | All units of one token stay worth the same, so they can trade freely. |
| 4 | Redeeming takes two steps: the holder presents, the seller confirms. | The seller sees the units locked before handing over food; the holder can withdraw if the seller goes silent. |
| 5 | Rules live in one pure crate with no clock, network or signature code. | The lab chain and the networked node can run the same transactions and must agree. |
| 6 | An invalid transaction makes its block invalid. | Nobody pays for failed transactions, and there are no half-applied states. |
| 7 | Exact ties in work go to the lower block id. | Nodes that saw the two blocks in a different order still agree. |
| 8 | No admin key, pause, or mint call exists. | The network has to outlive the people who started it. |
| 9 | JMC floats. It is not pegged to the Jamaican dollar. | A peg needs a reserve and someone in charge of it. |
| 10 | Goods tokens are built before the Midnight integration. | They are the reason people would come. |
| 11 | `WHITEPAPER.md` is the source of truth. Older designs are in `docs/history/`. | One place to look, for people and for coding agents. |

## Open

| # | Question | Needed by |
|---|---|---|
| A | Finite supply (current: 994.6M JMC, under a 1B ceiling) or a small permanent reward to pay for security? | Public testnet |
| B | Difficulty half-life. Candidate is 12 hours; compare 6, 24 and 48 under sudden loss of miners. | Public testnet |
| C | Signature type. The lab uses ed25519; the whitepaper suggests comparing sr25519 and secp256k1. | Networked node |
| D | Starting difficulty. The lab's is trivially easy. | Public testnet |
| E | JMC's price floats, so a listing priced in JMC can drift from what the food costs. Short expiry limits this. Is that enough for sellers? | Seller app |
| F | Final name for the "goods token" idea. | Seller app |
| G | Block size, execution limit and fee weights, from measurements. | Public testnet |
| H | How is a fee sponsor's approval limited, and what happens if it runs out? | JamWallet |
| I | Which verifier, credential and claim design to use with Midnight? | Midnight |
