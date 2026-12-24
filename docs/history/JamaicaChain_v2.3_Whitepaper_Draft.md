# JamaicaChain v2.3
## Sovereignty for the People
### A Jamaica-first, globally accessible digital economic protocol

**Working whitepaper draft 0.2.3 | December 24, 2026**

**Status:** Proposed architecture for contributor review. This document supersedes neither the historical manifesto nor the existing production specification until formally adopted. No mainnet launch, licence, market price, security guarantee, or reserve backing is represented as established. Numerical parameters are proposed defaults for simulation and public testnet, not final monetary commitments.

---

**Revision 2.3:** Preserves v2.2's independent Proof of Work (PoW), fair-launch and JMC issuance rules, and its multichain developer infrastructure. Adds data sovereignty, a proposed Sovereignty Privacy SDK, Midnight-inspired local private-state computation and selective disclosure, and resilient community-operated web infrastructure. Includes Polygon Chain as an external EVM/payment network candidate, Polygon's Open Money Stack as a payment-provider precedent, and Agglayer as conditional interoperability research distinct from THORChain's native swaps. Neither Midnight nor Polygon, Agglayer, a privacy provider, a file host, nor any external network becomes a base-layer dependency. All integrations are prospective unless explicitly described as existing capabilities of the external systems.

**Reading guide:** Sections 1-5 describe the independent protocol and implementation. Sections 6-8 describe commerce, payments and multichain developer infrastructure. Section 9 introduces programmable privacy and data sovereignty; Section 10 covers decentralized web infrastructure. Sections 11-15 address community distribution, legal boundaries, security, roadmap and conclusion. This is a proposal for public review, not an approved mainnet specification.

## Abstract

JamaicaChain proposes independent digital infrastructure through which people can hold assets, exchange value, make verifiable commercial agreements, exercise control over their data and participate in securing the network without requiring permission from its original creators. Its native currency, Jamaica Coin (JMC), is a floating-price asset distributed through CPU-oriented Proof of Work. There is no premine, founder allocation, private token sale or stake requirement for mining.

The project prioritizes Jamaican participation through community computing initiatives, digital education, self-custodial wallets, merchant adoption and voluntary distribution of already-issued JMC. Participation in mining, full-node operation and ordinary network access is open internationally. The protocol's resilience must not depend on geographic restrictions, a central website, a privileged developer account or any single payment provider.

Sovereignty is the multichain developer and application ecosystem, with JamaicaChain as its primary native settlement network. It provides asset registration, commercial agreements, verified community governance and, subject to applicable legal frameworks, real-world asset applications. JamWallet provides independent self-custody, multichain account access, payments, redeemable merchant tokens, sponsored airdrops and local discovery. JamExchange and independent financial anchors may provide fiat conversion, reserves, custody or other regulated services when authorized. Separate adapters and audited integration mechanisms can connect external blockchains and liquidity without importing their consensus rules or requiring all funds to transit JMC. JMC is not a stablecoin, legal tender, an equity interest in a reserve fund or a promise of financial returns.

V2.3 extends the original vision into three interconnected objectives: economic sovereignty (assets and voluntary exchange), data sovereignty (controlled disclosure and verifiable rights), and infrastructure sovereignty (independently operable clients, applications, nodes and content delivery). Midnight's privacy architecture and Polygon's financial connectivity offer complementary external precedents. Data confidentiality does not require all JMC transfers to become shielded, and decentralized applications do not require every file or transaction to be executed on JamaicaChain.

## 1. Mission and design principles

The 2024 JamaicaChain manifesto envisioned technological independence, cultural preservation, equal access to the digital economy and participation across all fourteen parishes. V2.3 preserves that mission while replacing wealth-weighted consensus and predetermined allocations with accessible mining and voluntary community distribution.

1. **Founder independence.** Anyone may independently implement, inspect, verify and run the protocol. Founders have no exclusive minting, seizure, upgrade or block-production privilege.
2. **Jamaica-first, not Jamaica-only.** Local ownership and infrastructure are encouraged through access, education and funding rather than consensus-level location restrictions.
3. **No stake barrier.** Mining does not require purchasing or immobilizing JMC.
4. **Self-custody.** Users control their signing keys; optional commercial intermediaries cannot become mandatory.
5. **Transparent monetary policy.** Issuance is an invariant of consensus. Changes require open protocol review and voluntary adoption, not a hidden administrator.
6. **Real utility before speculation.** Wallets, redeemable goods, merchant services and independently useful education are priorities regardless of JMC's market price.
7. **Regulatory separation, not evasion.** A public protocol and its commercial services have distinct responsibilities. Decentralization does not cancel applicable legal duties.
8. **Privacy by design.** Do not put identification documents, legal names, home addresses, exact location histories or confidential agreements on a public immutable ledger.
9. **Open interoperability.** Participants may use native JamaicaChain applications, external networks or multiple wallets. No commercial router, external blockchain, bridge or payment partner is required to access consensus.
10. **Explicit trust.** An external asset, payment provider, contract or proof system has its own failure modes. Wallets and applications must distinguish native settlement from dependent or off-chain services.
11. **Data sovereignty.** Prove only necessary facts, separate private data from public settlement, support recovery and revocation, and never imply that a blockchain can erase public history.
12. **Infrastructure sovereignty.** Users must be able to run or choose independent clients and application infrastructure. Design for resilient access, open interfaces, verifiable releases and realistic local hardware rather than dependence on one web host or identity provider.

### 1.1 Three pillars of sovereignty

| Pillar | Objective | Proposed implementation | Guardrail |
|---|---|---|---|
| Economic sovereignty | Independently control and exchange value | Native monetary constitution, self-custody, open commerce, optional payment and swap services | No privileged minting, forced exchange or price guarantee |
| Data sovereignty | Prove rights and eligibility without unnecessary disclosure | Private-state architecture, verifiable credentials, selective disclosure, scoped authorization and audited proofs | No mandatory permanent on-chain personal data or universal surveillance identifier |
| Infrastructure sovereignty | Participate in operating the systems people rely on | Independent nodes, open SDKs, reproducible releases, independently hosted frontends, content-addressed archives and community training | No requirement to purchase tokens, host private data publicly or use one vendor |

Sovereignty is broader than monetary ownership. It also means a person can use independently verifiable applications, choose who receives sensitive information and participate in maintaining the underlying infrastructure. Absolute anonymity, universal access, uninterrupted connectivity or complete independence from physical service providers are not claimed.

## 2. System architecture

| Layer | Function | Authority |
|---|---|---|
| JamaicaChain | Native asset, consensus, transaction execution, data commitments | Independent miners and fully validating nodes |
| Sovereignty | Multichain developer ecosystem; registry, commercial agreements, verified membership, assets and governance applications | Applicable users, organization policies and legally responsible entities |
| JamaicaChain SDK | Native protocol client, signing, RPC, asset and transaction APIs (not the node framework) | Independent developers and users |
| Sovereignty SDK | Chain-neutral wallet, application, quote and orchestration interfaces with pluggable adapters | User-selected providers and signing authority |
| Sovereignty Privacy SDK | Optional credential, proof, consent and selective-disclosure interfaces | User-held private state, authorized issuers and explicit verification policies |
| Sovereignty Web | Independently hostable dApps, application manifests and distributed public content | Users, community hosts and multiple independent operators |
| JamWallet | Self-custodial multichain accounts, signing, payments, discovery | User-held keys; replaceable software |
| JamExplorer | Independently reconstructable blocks, transaction hashes, asset issuance and histories | Any independent indexer |
| JamPay / Token Studio | Merchant checkout, tokens, NFTs and redemption APIs | Merchants, users and contracts |
| JamExchange | Optional fiat conversion, exchange inventory, quote aggregation and settlement | Separately operated, regulated where required |
| JamAnchors | Independent fiat on/off-ramp and remittance service providers | Each authorized operator controls only its service and liabilities |
| Financial interoperability | Optional adapters, third-party liquidity, swaps and later authenticated messages or bridges | Explicitly identified external providers and verification systems |
| Community Fund | Voluntary distribution campaigns, education, infrastructure grants | Transparent independent stewardship |

JamPay, Token Studio and JamExchange are working names. Sovereignty is not a privileged consensus authority. Exchange balances, bank relationships and identity services remain outside base consensus.

The L1 uses its own block production, validation and fork selection. Use of the Polkadot SDK does not imply use of Polkadot's relay chain, validator set, DOT, shared security or a parachain slot. External EVM prototypes may remain useful while the standalone chain is developed; migrations and bridges require separate security and legal review.

### 2.1 Lessons from independent blockchain ecosystems

The objective is to adopt proven design patterns without reproducing an entire existing blockchain. These precedents inform JamaicaChain's architecture; their security, economics and performance do not automatically transfer.

| Network | Lesson | JamaicaChain v2.3 decision |
|---|---|---|
| Bitcoin | Permissionless work, independent rule verification, predictable issuance and public improvement proposals | Preserve PoW and fair-launch principles; establish JIPs and explicit adoption procedures |
| Monero | General-purpose CPU-oriented RandomX mining and community-operated miners | Evaluate RandomX with fair launch and independently verified work; no claim all CPUs are equally competitive |
| Bitcoin Cash | Scaling disagreements can produce permanent forks; adaptive capacity and ASERT are researched precedents | Retain ASERT candidate; study adaptive capacity without sacrificing accessible full nodes |
| Ethereum | General-purpose execution, composable asset standards, wallet authentication, gas accounting and Layer 2 settlement | Target EVM interoperability on devnet; adopt standardized interfaces, typed signing and bounded sponsored fees; evaluate rollups later |
| Avalanche | Application-specific L1s and modular infrastructure | One independent L1 first; evaluate specialized networks only after independent security and demand justify them |
| TRON | Standard token interfaces, resource accounting and accessible payment UX | Standardize assets; make costs predictable and allow existing JMC to sponsor fees; no stake-based delegation |
| Cardano | Explicit design rationale, rigorous engineering, documented governance and coordinated upgrades | Adopt invariant-based testing and versioned upgrade rehearsals; retain the account model |
| Polkadot | Rust SDK, FRAME runtime modules, pluggable consensus, interoperability standards | Standalone L1 with its own consensus; adopt SDK patterns, not relay-chain shared security, DOT staking or token voting |
| Stellar | Anchors, payment-provider standards, cross-asset paths, claimable balances and asset-issuer controls | Propose JamAnchors, privacy-preserving onboarding, sponsored claims and optional issuer-specific assets |
| XRP Ledger | Order books, AMMs and routing through intermediary liquidity assets | Research quote aggregation and JMC-mediated local asset conversion; no obligation to route through JMC |
| THORChain | Native-to-native swaps across independent chains, chain clients and shared liquidity | Design for future compatibility; pursue native integration only after security, demand, liquidity and external approval |
| Sui | Typed objects, programmable transaction blocks, isolated execution, sponsored fees, modern wallet UX and state economics | Object-inspired assets and atomic local operations; benchmark parallel execution later; external Sui access via adapters |
| Midnight | Programmable privacy, private/public state separation, selective disclosure, privacy-oriented dApp development | Add independent privacy adapters and credential/proof workflows; research audited local verification; no import of federated consensus or NIGHT/DUST economics |
| Polygon | EVM-compatible payment network, integrated payment orchestration, modular chain architectures and bridge risk isolation | Add external Polygon adapter candidate and optional payment routes; study Agglayer interoperability and safeguarded exit models; no dependence on Polygon consensus |

Ethereum's execution layer ran with PoW before its September 2022 transition to PoS. JamaicaChain can support Ethereum-compatible execution while retaining its own PoW consensus, native JMC, genesis, networking and economic rules. EVM compatibility neither requires ETH staking nor makes the new chain an Ethereum rollup. [19–33]

Avalanche's independent L1 approach demonstrates that applications can eventually use specialized networks, but independent networks require their own security and operational assumptions. JamaicaChain will not divide a small initial mining community across multiple chains. Avalanche's consensus and finality assumptions are not JamaicaChain's. [30–31]

Stellar and XRP Ledger are payment-network precedents rather than consensus or token-distribution models for JamaicaChain. Stellar created 100 billion XLM at genesis, subsequently ended its inflation mechanism and reduced total supply to about 50 billion XLM in 2019. The Stellar native asset requires neither an issuer nor a trustline, while issued assets can have distinct authorization and redemption assumptions. XRP Ledger uses a validator trust-list consensus design rather than open CPU mining. JamaicaChain imports neither those issuance rules nor those consensus trust assumptions. Sui likewise uses stake-weighted BFT consensus and a different execution model; its object and wallet concepts are useful without replicating its monetary policy. [73–75]

### 2.2 Native settlement versus optional connectors

JamaicaChain remains a sovereign network built and maintained independently. Sovereignty can operate across chains without controlling them; an application may choose its settlement network and verification policy. It is not appropriate to represent all of these systems as one ledger, one security domain, one wallet address or one interchangeable balance.

```text
              Sovereignty: multichain application ecosystem
         JamWallet | JamExchange | ScholarCal | Third-party dApps
                                  |
                   Sovereignty SDK / chain-neutral APIs
                                  |
         +------------------------+------------------------+
         |                        |                        |
  JamaicaChain SDK         External adapters       Optional service routers
         |                  Ethereum / Sui        Anchors / exchange APIs
  Native Rust node         Stellar / XRPL         THORChain-compatible route
  FRAME runtime            Other networks        Bridge/message providers
  RandomX PoW + JMC         Their own consensus   Their own trust assumptions
```

A developer building a native transaction does not need Sovereignty's service layer. The SDKs are open implementations of public interfaces, not privileged intermediaries. An external API outage, bank restriction, swap failure or bridge shutdown must not halt JamaicaChain consensus or invalidate ordinary correctly signed native transfers.

The wallet, privacy and distributed-web layers are also optional from a protocol standpoint. A citizen can verify or transfer native JMC using an independent client without a Midnight account, Polygon account, cloud proof server, IPFS gateway, exchange or Sovereignty profile. External dApp access, private credentials and on-chain proof authorization have distinct data and signing paths.

```text
 Application and consumer layer
  JamWallet | ScholarCal | Business registry | Third-party dApps
                    |
  Sovereignty SDK + optional Privacy SDK
     |                   |                   |
 Native settlement    Private proofs       External adapters
 JamaicaChain SDK     Local private state  Ethereum / Polygon
 JMC / RandomX PoW    Midnight (optional)  Sui / others
     |                   |                   |
 Public ledger        Scoped verification  Provider routes
     |                   |                   |
  Independently served frontends and public content (optional)
   Signed manifests | community mirrors | IPFS / ordinary web
```

Midnight's proof verification is not automatically available to JamaicaChain, and Polygon's bridge connectivity is not automatically available to a new EVM-compatible network. Both require deliberate integration and independent verification assumptions. IPFS is a candidate for content addressing and transport, not a privacy layer or universal hosting guarantee.

### 2.3 Design acceptance levels

| Classification | v2.3 examples |
|---|---|
| Core proposed defaults | Independent PoW L1, native JMC, transparent issuance, open SDK and self-custody |
| Application MVP candidates | Native asset interfaces, merchant vouchers, atomic native actions, pre-funded claims, fee sponsorship, configurable endpoints, scoped credential verification and signed application manifests |
| Separate implementation prototypes | EVM compatibility, Ethereum/Sui/Polygon wallet adapters, Midnight privacy adapter with local proving, payment-provider and quote interfaces, independent public-content mirrors |
| Commercial integrations gated by authorization | Fiat on/off-ramps, exchange/anchor operation, international remittance and real-value routing |
| Long-term conditional research | Native THORChain integration, Agglayer compatibility, locally verified privacy proofs, cross-chain proofs, wrapped asset bridges, parallel execution, rollups, specialized networks or a Move runtime |

Compatibility is an engineering objective, not a claim of support by Ethereum, Sui, Stellar, Ripple, THORChain, Polkadot or any named service provider. Adoption of an open standard does not establish a partnership.

## 3. Consensus and mining

### 3.1 Candidate parameters

| Parameter | Testnet default | Qualification |
|---|---|---|
| Consensus | Nakamoto-style Proof of Work | No stake-weighted producers |
| Hash function for PoW | RandomX reference implementation | Pin reviewed version; preserve safe algorithm configuration |
| Target spacing | 120 seconds | Expected interval, not a deadline |
| Difficulty | ASERT-family retarget every block | 12-hour half-life first test candidate; benchmark alternatives |
| Initial target | Calibrated from public testnet measurements | Publish method, bounds and reference inputs |
| Chain choice | Greatest cumulative valid work | Not block count or node count |
| Timestamp controls | Median of previous 11 blocks plus bounded future-time acceptance | Final drift policy after adversarial tests |
| RandomX key | Chain-derived, periodically changed, not miner-selected | Evaluate reference 2,048-block key rotation and 64-block delay |
| Mining rewards maturity | 100 subsequent blocks | About 200 minutes at target spacing |
| Empty blocks | Permitted | Reward-only blocks are valid |
| Block payload | Start with 1 MiB byte limit AND independent execution-weight limit | Benchmarks determine production values |
| Finality | Probabilistic | Confirmation count does not guarantee safety |

Use deterministic integer arithmetic and explicit overflow checks. Every node must independently recompute the PoW, target, chainwork, block validity, runtime execution and issuance. A valid block author receives its permitted subsidy and transaction fees; an invalid block receives nothing. Reward-only blocks remain possible without user transactions.

RandomX is designed for general-purpose processors, using about 2,080 MiB of shared memory for fast mode and 256 MiB for light mode. The mining mode and verification mode compute the same result. This does not establish JamaicaChain's complete node resource requirement, make all CPUs equally competitive, or guarantee permanent ASIC resistance. [1–3]

ASERT is a published difficulty adjustment approach with integer reference vectors. Its parameters must be adapted and tested, not assumed safe merely because a different network uses it. Simulate 6-, 12-, 24- and 48-hour half-lives, hash-power changes of 0.1x to 10x, timestamp abuse, sparse early blocks and recovery after interruptions. Select the final setting before genesis. No adjustment creates blocks when all miners stop. [4]

### 3.2 Participation and geographic resilience

- A **miner** contributes computational work, proposes blocks and can earn block rewards.
- A **full node** checks all relevant consensus rules and relays valid blocks; it does not receive a reward merely for validation.
- A **light client** provides resource-efficient wallet access using authenticated state or transaction proofs, with clearly disclosed verification limitations.

Mining and validation remain worldwide and do not require a stake, membership certificate or government identity. A developer in Florida can mine under the same rules as a participant in Kingston. Jamaica's influence is sought through actual participation, not IP-based location locks or a founder-approved exception list.

Create a voluntary observatory reporting the distribution of independently operated nodes, estimated mining concentration, pool concentration, merchant adoption and local infrastructure. Geographic claims are self-reported or voluntarily attested estimates, not consensus facts. Node count is not a vote, and miner geography cannot be inferred reliably from network addresses.

Encourage solo mining and independently operated mining pools; evaluate a P2Pool-style model once JamaicaChain-specific integration has been reviewed. No official pool should control the network. Hardware donations and mining rewards must not substitute for a measured security budget. [5]

### 3.3 Block capacity and scaling

Keep the 1 MiB payload limit and separate execution-weight limit as initial testnet defaults. At the target interval, fully utilized 1 MiB blocks alone would add roughly 256.64 GiB of raw block payload annually before indexes, state or overhead; at 50% utilization, roughly 128.32 GiB. A hypothetical 250-byte transaction gives about 35 transactions per second under the byte limit alone. Neither calculation establishes real throughput or total disk requirements. Measure hardware, state growth, bandwidth, propagation, initial sync, reorganization and execution bottlenecks on ordinary Jamaican household computers.

Bitcoin's block-weight approach and Bitcoin Cash's adaptive block-size limit offer distinct strategies. Do not automatically increase capacity at demand spikes. Research a bounded, deterministic capacity adjustment only after sustained load justifies it. Specify maximum and minimum limits, rate of change, timestamp and utilization manipulation resistance, empty-block behavior and recovery after sudden demand changes. Model adversarial block filling, orphaning and the risk of excluding low-resource nodes. A failed accessibility benchmark blocks deployment. [28–29, 38–39]

For later payment scaling, evaluate batching, payment channels and, after contract execution is mature, rollups. Channels require funded liquidity, monitoring and enforceable dispute/exit rules. Rollups require explicit fraud-proof or validity-proof designs, data availability, independent state reconstruction, sequencer censorship recovery and a safe exit path. A bridge or separate chain is not a rollup merely because it periodically posts commitments. Ethereum's scaling approach is useful research, not a claim that such security already exists on JamaicaChain. All settlement inherits JamaicaChain's probabilistic PoW finality and reorganization risk. [24–25, 40]

## 4. Monetary policy

### 4.1 Default: finite supply with a fair-launch ramp

The original document proposed a one-billion JMC supply but also perpetual minimum inflation. V2 resolves the conflict by proposing a finite issuance curve. A low perpetual tail emission remains an alternative for discussion before mainnet because a fee-only security budget eventually depends on sufficient demand for block space.

| Property | Proposed default |
|---|---|
| Currency | JMC (Jamaica Coin) |
| Denomination | 1 JMC = 100,000,000 atomic units |
| Maximum protocol ceiling | 1,000,000,000 JMC |
| Spendable genesis supply | 0 JMC |
| Initial full-rate subsidy | 250 JMC per block |
| Slow-start period | First 43,200 blocks (about 60 days) |
| Halving interval | Every 2,000,000 mined blocks (about 7.61 years) |
| Scheduled maximum including ramp and integer rounding | 994,600,124.69979200 JMC |
| Founder/team reserve | None |
| Mandatory treasury share | None |
| Transaction fee destination | 100% to valid block author |
| Burning | No routine monetary-policy burn; unclaimed issuance is not automatically reminted |

The one-billion figure is a hard upper ceiling, not the exact attainable supply under this schedule. The ramp permanently removes about 5.4 million otherwise scheduled coins to reduce first-mover windfalls; rounding removes a small additional amount. There must be no discretionary mechanism to mint the difference. If the community wants exactly one billion units, the curve must be replaced and recalculated before genesis, not adjusted later by an administrator.

A slow start has precedent in Zcash, although JamaicaChain would not adopt its founder reward. A deliberately reduced initial subsidy cannot guarantee egalitarian participation; farms, cheap energy and early knowledge still confer an advantage. [6]

### 4.2 Deterministic supply formula

For mined height h >= 1 (genesis h = 0):

- U = 100,000,000 atomic units per JMC.
- B = 250 × U.
- E = 2,000,000 blocks.
- R = 43,200 blocks.
- epoch = floor((h - 1) / E).
- scheduled = floor(B / 2^epoch), implemented by a bounded integer right shift; return zero if epoch exceeds integer width.
- subsidy(h) = floor(scheduled × h / R) when h <= R, otherwise scheduled.
- No reward at height 0. No other native issuance path. Subsidy caps are checked at every state transition.

At 120 seconds per block, 720 blocks per day and 262,800 blocks per 365-day year are long-run targets, not guaranteed throughput. Issuance is height-based, not calendar-based. Illustrative totals assume perfect target spacing, every allowed subsidy is claimed, no lost coins and a continuously active chain.

| Milestone | Full-rate subsidy in JMC | Maximum cumulative issued JMC |
|---|---:|---:|
| Genesis | 0 | 0 |
| First 60 days (43,200 blocks) | 250 at end | 5,400,125 |
| Year 1 (262,800 blocks) | 250 | 60,300,125 |
| Year 4 (1,051,200 blocks) | 250 | 257,400,125 |
| First era end (2,000,000 blocks, about 7.61 years) | 250 | 494,600,125 |
| Second era end (4,000,000 blocks) | 125 | 744,600,125 |
| Third era end (6,000,000 blocks) | 62.5 | 869,600,125 |
| Scheduled terminal supply | 0 | 994,600,124.69979200 |

Values rounded in interim rows. First-year issuance is approximately 6.03% of the one-billion ceiling, not a 6.03% annual circulating-supply inflation rate. The initial inflation rate starts from zero supply; later percentage inflation depends on the circulating denominator.

### 4.3 Free-market price and security budget

No fixed JMD conversion, price floor, guaranteed return or protocol-controlled market price is promised. JMC's value is discovered through voluntary trades. Airdrops and payments move previously issued JMC, not newly created units. Mining rewards may have little or no market value, and mining can cost more than it earns.

Security budget over a period is the market value of newly issued subsidies plus fees, not market capitalization. Model fee demand and plausible hashrate response. A finite cap eventually relies on fees, so compare a perpetual tail-emission alternative before finalizing the monetary constitution. For example, an illustrative future 10 JMC per block tail would issue 2.628 million JMC/year at target spacing and would invalidate a perpetual one-billion hard cap. Do not advertise both policies as compatible.

### 4.4 Fee market and Ethereum's monetary precedent

Ethereum's EIP-1559 separates a congestion-adjusted base fee from a priority fee and burns the base fee. The mechanism demonstrates that a predictable fee quote and elastic resource utilization can improve transaction UX. JamaicaChain does not adopt automatic base-fee burning, Ethereum's issuance rules or a mandatory protocol treasury cut in v2.3. Preserve the full payment of transaction fees to the valid block author, supporting the proposed PoW security budget. [23]

Start with benchmarked byte, execution and storage charges, plus an explicit bounded inclusion tip if supported. Users receive an estimated charge and a maximum authorization before signing. Research deterministic congestion pricing with all collected fees paid to the author; fee caps, manipulation resistance, predictable refund behavior, failed-execution charges and actual security-budget effects must be tested. Any future burn would require a separate JIP and economic modeling. Fees redistribute existing JMC and never create new supply.

### 4.5 Midnight's resource model as a distinct precedent

Midnight separates NIGHT, a transferable native asset with a total declared supply of 24 billion, from DUST, a shielded, non-transferable transaction resource generated over time by registered NIGHT holdings. DUST is consumed for network fees, has a capacity limit and decays under specified conditions when its backing holdings are spent. This demonstrates how usage capacity can be abstracted from a transferable token, but it is a different security and economic system. [77–79]

JamaicaChain does not adopt NIGHT, DUST, stake-weighted capacity or network-use privileges based solely on accumulated JMC. V2.3 retains miner rewards and all collected native transaction fees paid in existing JMC to the valid block author. A private application may sponsor the cost of qualifying transactions from existing funds, as in v2.2. Future prepaid usage budgets, resource credits or rate limits should be studied as application-side accounting or bounded fee authorizations, not a second native currency, unbacked minting or a hidden treasury levy. If such credits change who pays fees or the miner security budget, require a separate JIP and economic analysis.

Polygon's native gas and staking asset is POL, which replaced MATIC via its migration. This is an external asset only; JamaicaChain neither imports its staking model nor requires POL for its own transaction fees. [88–89]

## 5. Runtime and implementation

### 5.1 Recommended stack

| Component | Recommendation |
|---|---|
| Core node | Rust, Polkadot SDK standalone chain (FRAME) |
| PoW block import | Evaluate sc-consensus-pow with cumulative difficulty and the RandomX adapter |
| Native PoW library | Audited upstream C++ reference implementation via a narrowly scoped Rust FFI |
| P2P | SDK networking/libp2p with multiple public bootnode operators |
| Balance/account model | Account-based native ledger; integer atomic balances and nonces |
| Native account signature | sr25519 starting candidate; compare audited secp256k1/Ed25519 support, hardware wallets, native/EVM mapping and future threshold-signing requirements |
| Runtime | FRAME with tightly scoped native modules, explicit weight and storage bounds |
| Smart contract sandbox | Research pallet-revive / REVM on separate devnet, with EVM compatibility and conformance tests |
| Network fees | JMC, benchmarked by execution weight, bytes, storage and congestion |
| Wallet tools | Typed native APIs; separate chain-neutral SDK with network/account/asset identifiers, signing adapters and signed-message authentication |
| Source/release | Public repository, pinned dependency lockfiles, reproducible builds, artifact checksums |

The SDK provides standalone-chain and FRAME tooling; the PoW consensus crate documents a pluggable PowAlgorithm and cumulative-difficulty storage. Neither source proves that the full proposed integration is ready for production. Build a minimal prototype first. [7–8]

Do not implement new cryptography or a custom general-purpose VM. The latest Parity documentation lists pallet-revive and an REVM backend for standard EVM bytecode, alongside PVM support. It offers a credible path to reuse Solidity experience and existing Sovereignty interfaces after testing. Frontier, an older EVM integration, was marked archived in its GitHub organization listing at the time of research. Do not base a fresh long-term design on it without a supported fork and explicit maintenance review. [9–10]

#### Polkadot SDK independence

Use the maintained Polkadot SDK and standalone-chain tooling in Rust for the client, peer networking, runtime interfaces, transaction pool, storage, FRAME modules, metadata, weights and tests. The SDK is a toolkit, not a requirement to join Polkadot. Its standalone template includes Aura, GRANDPA and Sudo in the inspected reference runtime; these defaults are not JamaicaChain's consensus design. Replace authority-based authorship and finality with the proposed PoW block production and cumulative valid-work rule, and audit out effective unilateral administrative controls in production. A template is not a ready-made permissionless PoW chain. [44]

FRAME's Wasm runtime and upgrade mechanisms offer a way to keep runtime logic versioned and testable. A runtime migration is still a consensus change when it changes rules or protected state. Use reproducible code, explicit transition conditions, migration checks and node adoption under the JIP process. Do not enable privileged set-code access. Polkadot relay-chain shared security and OpenGov token conviction voting are distinct designs and are not imported. [45–46]

Cross-consensus message formats such as XCM may be researched as an open interoperability precedent. XCM describes instructions; it does not by itself deliver a message, prove its origin, or establish external asset backing. Any use outside an existing shared-security environment requires a separately reviewed transport and verification model. [47]

#### Ethereum-compatible execution

Ethereum's key architectural contribution is a general-purpose deterministic state machine and a common execution ecosystem. Reuse established Solidity tooling, ABI encoding, contract events, JSON-RPC methods, deployment tooling and test vectors where supported. Target standard interfaces rather than claiming full Ethereum equivalence before conformance testing. Native accounts and EVM accounts require a documented, auditable mapping with collision resistance and unambiguous asset ownership. Explicitly specify transaction chain IDs, fee estimation, precompiles, supported opcodes, revert semantics, resource bounds and the handling of PoW reorganizations.

The proposed FRAME plus pallet-revive/REVM integration remains a research candidate. If it fails determinism, security, maintenance or interoperability requirements, compare maintained alternatives before choosing an execution engine. General-purpose contracts are not a prerequisite for a secure native-currency MVP.

The EVM and its standards do not supply a secure wallet, safe economic contracts, oracle integrity or enforceable real-world rights by themselves. Require independent contract reviews, bounded calls, audited asset adapters and clearly disclosed issuer privileges. [19–22]

Ethereum-compatible development and third-party Ethereum connectivity are separate. A compatible Solidity contract may be deployed and executed locally on JamaicaChain with JMC fees; the deployed instance has local addresses, state and liquidity. Existing Ethereum application state remains remote. Parity's documented REVM and eth-rpc components are candidates for local deployment compatibility; prototype on a devnet, publish the supported RPC and EVM feature matrix, and test real contract deployments with established tooling before advertising interoperability. [48]

### 5.2 MVP runtime modules

1. Balances, account nonces and replay-resistant signatures.
2. Timestamp, PoW author, subsidy and maturity accounting.
3. Fee calculation, block weight and bounded transaction execution.
4. Native asset issuance separate from JMC; merchant-defined fungible tokens and unique NFT identifiers.
5. Simple business registry with self-custodial authority and auditable ownership changes.
6. Voucher issuance, transfer where allowed, redemption and burn.
7. Sponsored distribution campaigns with locks, claim rules, nullifiers and expiry.
8. Agreement escrow with explicit settlement and dispute conditions.

General-purpose contracts, bridges, cross-chain assets, lending and legal-property claims must not share the MVP's initial security assumptions. Enable general-purpose contracts only when independently audited and reviewed for determinism, accounting, storage charging, reentrancy, mapping between native and EVM addresses, and replay protection.

All native JMC mutation paths must satisfy issuance invariants, including asset conversion, negative imbalances, dust handling, fee refunds, migration and any force-set-balance functions. A custom asset cannot be represented as native JMC.

#### Standardized assets and composability

Define a common asset registry, canonical identity and interface for fungible assets, unique NFTs and multi-token inventories, inspired by ERC-20, ERC-721, ERC-1155 and TRC-20. Native assets should expose consistent balances, authorized mint/burn and transfer operations, explicit decimals, issuer identity, supply and event semantics, and bounded approvals. Asset metadata must not confer a right to claim native JMC status. If native assets are exposed to EVM contracts, use a single audited representation and prevent double counting or accidental duplicate issuance. [20–22, 32–33]

Merchant vouchers should be redeemable through a standard redemption interface, with issuer-defined terms, expiry, non-transferability where appropriate, authorization and a unique receipt. Interfaces must support independent wallets, exchanges, explorers and merchant software without dependence on the original application. Token ownership and an asset's legal enforceability remain separate.

#### Object-inspired asset modeling and atomic local commands

Sui demonstrates representing on-chain state with typed, uniquely identified, versioned objects and explicit ownership. Sovereignty can model business records, inventory, equipment identifiers, vouchers, cultural assets, memberships, legal wrappers and AI-agent agreements as associated asset objects without replacing the native account ledger. Define object ID, type, controller, issuer or origin, parent reference, version, state, rights and permissions. Keep sensitive content off-chain; use commitments and access-controlled references as appropriate. A link between a business record and equipment does not by itself prove legal ownership, responsibility or the existence of the physical equipment. [55]

Where feasible, native assets may be individually controlled, immutable, shared under contract-defined rules, or logically nested within a business or campaign. Test transfers, controller changes, ownership cycles, authorization, expiry, version conflicts and separation of issuer privileges from JMC. Versioned typed objects are proposed data and interface conventions; they do not imply compatibility with Sui's MoveVM. A Sui Move package runs on Sui or a compatible, independently reviewed execution environment, not automatically on FRAME or REVM. [55, 61]

Implement a bounded, transactionally atomic native batch for operations such as transfer JMC, issue a voucher, update digital inventory and emit a receipt. If a required local action fails, all application-state changes in the batch revert; fees and replay counters follow explicitly specified failure semantics. Sui's programmable transaction blocks illustrate the value of composing operations. Do not claim cross-chain actions or physical fulfillment are atomic merely because local execution is. [56]

Support clear limits on batch size and execution weight. Consider deterministic parallel execution only after the sequential reference implementation is stable. Transactions with independent read/write sets may execute in parallel; conflicting accesses must retain a deterministic order and produce the same state root as the reference execution. Test worst-case contention, storage access, scheduling and ordinary consumer hardware. This is a later optimization, not a promised TPS, block-time or finality improvement. [55, 57]

Sui's storage economics and asset transfer policies motivate explicit accounting for persistent state and issuer-scoped restrictions. Adopt benchmarked storage charges, optional refundable deposits only after conservation tests, documented pruning where safe, expiry and cleanup of campaign state, and off-chain encrypted documents with on-chain commitments. Historical ledger data and active state have different retention needs. An expired record cannot simply erase a prior confirmed transaction. Do not adopt Sui's stake-based storage fund or automatically introduce a new JMC mint, burn or treasury allocation. [58, 59]

#### Sponsored fee transactions

TRON's resource model, Ethereum's ERC-4337 paymaster mechanism and Sui's native fee sponsorship motivate a JMC-native fee sponsorship architecture. The v2.3 proposal is a simple native transaction envelope before any claim of ERC-4337 compliance: a user authorizes the action, a distinct sponsor authorizes payment from its existing JMC balance, and the transaction explicitly identifies the payer. A relayer may submit the signed transaction without controlling the user's assets. [26, 32, 60]

Both authorizations bind the exact action (including target and payload hash), chain/genesis identifier, relevant fork domain, distinct nonces, expiry, max fee and payer. A sponsor can restrict target contracts, cumulative budget and campaign eligibility. Verify and reserve funds before execution; define deterministic actual charging and refund rules, including bounded costs for reverted execution. Replay, changed payloads and unauthorized fee delegation must fail. No sponsorship can mint JMC, seize a user's balance or bypass required execution fees. All collected fees go to the valid block author.

For example, a customer may hold a free meal voucher but no JMC. The merchant can sponsor the redemption fee using its own previously acquired JMC. JamWallet displays who pays, the voucher being redeemed, the authorized maximum and actual recorded fee. The customer retains control of the voucher; the miner is compensated. Users must also be able to pay their own fees directly with JMC. Advanced smart accounts and ERC-4337-style bundlers or paymasters are later, separately evaluated options.

#### Optional proof verification and data commitments

Initial native modules can record correctly domain-bound randomized commitments, issuer identifiers and scoped authorization events without storing raw identity, medical, academic or commercial records. A hash of a predictable identifier such as a national identification number is not a private credential. Avoid low-entropy deterministic commitments and globally linkable tokens. Use reviewed credential and commitment schemes with secret randomness, issuer attestation and campaign-specific proof domains, as defined in Section 9.

Native zero-knowledge proof verification is a separate research candidate rather than a genesis requirement. Any verifier introduced into FRAME or EVM must be deterministic, versioned, bounded by benchmarked weight and storage limits, and subject to independent cryptographic and implementation audit. Pin verifier keys and public-input serialization per approved circuit/version; restrict proof size, batch limits and replay. Do not execute arbitrary proving code on full nodes or require miners to see private witnesses. A verified proof proves the encoded statement, not the truthfulness of an untrusted issuer or a real-world claim outside the circuit.

#### Engineering invariants and verification

Cardano's explicit design rationale and governance precedents motivate rigor, not a wholesale switch to its extended UTXO model. Retain the native account model and prove critical properties with independent reference models, model-based and property tests, differential execution testing, state-machine fuzzing and targeted formal verification. [34–37]

Required invariants include exact subsidy caps and conservation of native JMC outside authorized issuance; fee charging and refund conservation; no arbitrary balance mutation; correct author and user authorization; asset supply caps; single voucher redemption; single escrow release; nonce and replay protection; and consistent rollback under failed execution and reorganization. Test native/EVM mapping, overflow, rounding, state migrations and cross-module interactions. A formal proof of a specified property does not replace an implementation audit or prove that the specification captures every threat. Simulation results are estimates subject to changes in state before inclusion.

### 5.3 Protocol governance and upgrade invariants

At mainnet, no sudo key, root mint, treasury seizure, global pause or unilateral runtime-upgrade dispatch is available to a founder or service operator. Remove or constrain equivalent privileged routes, including indirect dispatch and set-code authority. The initial implementation must be audited for *effective* behavior, not merely absence of a named Sudo pallet.

Protocol changes follow an open JamaicaChain Improvement Proposal (JIP) process, inspired by Bitcoin's BIPs and Ethereum's EIPs. There is no privileged validator committee which can rewrite the chain. Alternative implementations and forks remain possible. [27–28]

Application contracts need their own explicit upgrade model. Default to immutable, versioned implementations for small well-understood contracts where appropriate; when an application requires upgrades, disclose the upgrade authority, migration path, approvals, delay, scope and escape or withdrawal conditions. A merchant's ability to manage its own contract is not a network-wide administrative privilege. No opaque proxy operator may change the meaning of user-held assets without the authority and disclosure established by that asset's terms. [41]

### 5.4 JamaicaChain Improvement Proposals and monetary constitution

Submit JIPs through a public repository. Each proposal identifies the problem, motivation, alternatives, exact specification where applicable, affected interfaces, security and privacy implications, migration plan, compatibility, benchmarks and test vectors. Record objections and unresolved concerns. An editor may help organize the process, but an editor's acceptance or rejection of a document is not authority over other node operators.

Classify proposals as standards, process, research or informational. Progress from public draft to review, reproducible implementation, public testnet, independent security review and an explicitly announced deployment plan. Consensus changes specify activation height or condition, software version and hash, replay implications, failure recovery and requirements for protecting independent operators. Rehearse state migrations on testnet and verify history and supply preservation. Do not rely on a single developer release server, a token-weighted ballot or an automatic governance-controlled set-code call. Users and node operators independently choose which rules to enforce.

The monetary constitution enshrines the public issuance schedule, absence of privileged native minting, and the separation of protocol fees from app treasury funds. A change to these rules requires an explicit constitutional JIP, independent economic and security analysis and voluntary adoption of different rules; no foundation, token majority or merchant operator can impose such a change by discretion. Community governance may guide community-owned assets and budgets but cannot alter the base protocol by voting.

Bitcoin and Bitcoin Cash diverged on August 1, 2017, in a dispute over scaling and consensus rules. Bitcoin Cash initially allowed 8 MB blocks; Bitcoin adopted SegWit's 4 million weight-unit limit, which is not simply a fixed 1 MB byte limit. Both shared the pre-fork transaction history. The lesson is not that one approach is universally superior, but that sustained technical disagreement can become a permanent network split. [28–29, 38]

Ethereum's 2016 DAO fork provides a second precedent: a vulnerable application created pressure for an exceptional ledger-state change, and the disagreement left Ethereum and Ethereum Classic with distinct histories after the fork. JamaicaChain should handle application incidents through explicitly authorized contract-local recovery or migration where possible, rather than promise a discretionary base-layer bailout. Publish incident reports, coordinate voluntary fixes and acknowledge that no whitepaper can prevent users from choosing a different fork. [42]

A contentious fork requires distinct network and fork identifiers, signing-domain changes and explicit replay protection wherever applicable. A common genesis identifier alone cannot distinguish two forks sharing history. Wallets and explorers identify the network and fork separately, and exchanges suspend affected deposits or withdrawals under disclosed risk policies until replay, chainwork and custody implications are reviewed. Do not assume a new ticker or a developer announcement settles which chain users will recognize. Any previously valid common-history signatures need careful treatment and risk disclosure. A Cardano-style coordinated upgrade is a useful operational precedent, not a guarantee against disagreement or fork risk. [37]

Sovereignty membership may use a separate verified-person voting model for community budgets and member-owned assets. Wealth does not automatically grant votes; membership voting does not authorize minting JMC or overriding L1 consensus. Local councils and funds can govern their own assets only.

## 6. JMC exchange and reserve architecture

JMC is a mined, floating-price asset. JamExchange is an optional commercial service, not its issuer and not a central bank. No one needs an exchange account to own, mine, transfer or independently verify JMC.

### 6.1 Launch price discovery

Before established markets, participants can mine JMC and voluntarily experiment with prices. An authorized exchange or appropriately reviewed bilateral sale can quote JMC against JMD; successive independent trades establish observed market prices, not a fixed rate.

If a sponsor pays J$50,000 and willing sellers price 1 JMC at J$10, the sponsor can buy up to 5,000 existing JMC before fees and slippage. If 100 eligible recipients participate, a funded contract can distribute up to 50 JMC each. No monetary policy privileges are exchanged for the contribution.

### 6.2 Distinguish four balances

| Balance | Meaning |
|---|---|
| Native JMC outstanding | On-chain supply issued under consensus |
| Exchange JMC inventory | Existing coins owned by the exchange, bought from miners or holders |
| Exchange-owned fiat liquidity reserve | Lawfully owned liquid funds held for the operator's disclosed activities |
| Customer money and liabilities | Separately accounted customer funds and obligations, not the operator's unrestricted reserve |

If JamExchange sells its own inventory, the net proceeds belong to the operator and may be retained in its liquidity reserve. If it matches a buyer with an independent seller, the seller receives the consideration, less disclosed fees. Trading volume is not identical to reserve accumulation. Neither paying a merchant nor donating a voucher creates new JMC.

Start with a reserve-supported model, not a reserve-redeemable promise. There is no claim to pro-rata reserve value, no mandatory cash-out at an arbitrary market price, and no promised price-support buyback. Clarify any future redemption right in legal terms, independent audit and risk analysis before offering it.

Publish reserve ownership, liquid assets, encumbrances, liabilities, accounting period, custody and independent attestations. Bank-held assets require off-chain independent verification. On-chain balance proofs alone cannot prove fiat backing, identify all liabilities or establish solvency. No lender or exchange operator is entitled to take citizens' deposits as revenue. Promotion budgets and community funds are separate from customer funds.

### 6.3 JamAnchors: independent on/off-ramps

Stellar's anchor model provides a precedent for standardized connections between fiat rails, digital assets and independently operated financial service providers. Define JamAnchors as optional authorized providers that can quote, accept deposits using supported bank or payment rails, deliver acquired digital assets and process withdrawals under their own terms and liabilities. JamExchange can be an anchor participant, not the exclusive gateway and not the issuer of native JMC. [49]

Publish open service discovery and authenticated APIs for supported jurisdictions, assets, fiat methods, quotes, minimum/maximum values, expiry, fees, customer verification, deposit/withdrawal status, support contact and auditable settlement identifiers. Stellar's SEP-1 service discovery, SEP-10 signed authentication, SEP-24 hosted onboarding, SEP-31 cross-border payments and SEP-38 quote interfaces are useful precedents. These are reference interfaces, not claims that an existing Stellar anchor supports JMC. Where applicable, prefer a provider-hosted identity collection flow so the application need not unnecessarily receive sensitive documents. [49]

A third-party provider's quote is binding only according to its own terms. Validate status, time, source and destination asset IDs, destination network, recipient, fees, minimum received and payment instructions. Use authenticated callbacks, idempotency keys, independent reconciliation and explicit timeout, reversal and refund procedures. Do not credit a native deposit based solely on a webhook or payment screenshot. The endpoint's approval or failure does not determine whether a native JMC transfer is valid.

Authorized providers may use direct inventory, matched orders, bank rails or a sequence of permitted trades. If a provider is authorized to issue a separately redeemable JMD or USD token, its redemption and reserve liability belongs to that issuer, not to all JMC holders. Do not label JMC itself as JMD-backed or guarantee access to any currency, country or payment platform.

An issuer may, where legally appropriate and explicitly disclosed, implement opt-in trust relationships, holder eligibility, transfer restrictions or asset-local revocation for its own regulated issued token. Stellar illustrates issuer-scoped authorization and clawback mechanisms. These controls are not default powers over native JMC; users must be able to inspect any restrictions and distinguish a freely transferable asset from one whose issuer can restrict transfers or reverse its own asset. Regulated title, securities or redeemable fiat representations require independent legal review. [50, 76]

### 6.4 Liquidity and cross-asset payment routing

Stellar path payments and XRP Ledger cross-currency payments illustrate converting one asset to another through available offers or liquidity pools. XRP Ledger can use XRP as an intermediary when a route is cheaper, and its order book and AMM may both supply liquidity. These examples motivate quote aggregation and local asset interoperability. [51–53]

Start with off-chain quotes from authorized providers for acquiring or selling existing JMC. Later, evaluate audited on-chain direct swaps or routing through JMC for native issued assets. Routing must compare complete executable costs, not force every asset trade through JMC. A customer may pay in one supported asset while a merchant receives another through independently funded liquidity. Each path must account for exchange fees, price impact, minimum output, quote expiry, settlement timing, asset restrictions and insufficient inventory. Direct conversion is preferable when it offers a better outcome.

Liquidity can come from voluntary sellers, existing exchange-owned inventory, permitted merchant settlement, authorized providers, or later voluntary liquidity pools. These arrangements introduce market, counterparty, pool and smart contract risks. Neither a reserve balance nor an advertised liquidity pool guarantees redemption at the quoted price. International participation may improve access or liquidity, but cannot be represented as guaranteed appreciation or a funding obligation for future residents.

### 6.5 International acquisition and diaspora payments

An illustrative customer in Nigeria may use a legally available local naira payment provider or Stellar anchor to acquire a supported external digital asset. A separately integrated provider can quote its conversion into existing JMC and deliver native JMC to the customer's JamaicaChain address. Alternatively, a customer in the United States may use an authorized fiat on-ramp or supported digital-asset route. The specific payment and asset path must be available, lawful and sufficiently funded in both jurisdictions. Stellar's established anchor concept includes fiat rails such as naira deposits, but no existing anchor is presumed to support JamaicaChain. [49]

For a Jamaican merchant, tourist or diaspora recipient, show the source amount, received asset, total fees, expected time, exact recipient network and who provides each service. The recipient may keep JMC or request an optional authorized conversion to JMD. Do not assume automatic access across African countries, the Caribbean, the US or any other jurisdiction; provider availability and customer eligibility vary. Cross-network transfer and remittance compliance are distinct from the permissionless native ledger.

Do not assume existing assets cross directly from Stellar or XRPL to JamaicaChain. A valid route might require an exchange using existing JMC inventory, an independently reviewed swap integration, or a later bridge. A provider can also use a direct JMD route that never touches JMC. None of these mechanisms creates additional native JMC.

### 6.6 Polygon as a candidate payment-network connector

Polygon Chain (formerly Polygon PoS in common terminology) is an EVM-compatible network anchored to Ethereum through checkpoint and staking contracts. Its Heimdall-v2 consensus and Bor execution layers are distinct from Ethereum's own consensus, and checkpoints are not equivalent to Ethereum verifying every Polygon state transition. The native gas/staking asset is POL, not JMC. This provides a separate EVM network on which compatible merchant, stablecoin and exchange applications may operate. [88–89]

Polygon's Open Money Stack describes coordinated fiat access, wallets, compliance, stablecoin routing and settlement. This is a useful additional precedent for JamAnchors and JamExchange: applications should be able to request payment quotes and track the complete settlement flow through identified providers instead of requiring each merchant to independently integrate every exchange or bank. [90]

Where available and lawfully supported, a merchant may accept a stablecoin on Polygon (or another supported network) and choose native JMC settlement through an authorized conversion route, or retain the original asset. A user may also access a Polygon application directly using a self-custodial wallet and pay that network's fees. Do not claim that Polygon stablecoins automatically convert to native JMC, that Polygon's providers operate in Jamaica, or that economic liquidity in Polygon backs JMC. Review stablecoin issuer, redemption, sanctions or freeze controls, jurisdiction, provider fees, bridge dependencies and exchange liquidity separately.

No Polygon service or token is required for JamaicaChain operation. Section 8 describes the proposed chain adapter and conditional Agglayer interoperability. The Polygon zkEVM Mainnet Beta is not a recommended new deployment network: its sequencer sunset on July 3, 2026, according to Polygon's official notice. Retirement and recovery planning should be part of every external integration. [91]

## 7. Applications and tokenized commerce

### 7.1 JamWallet

Android-first mobile wallet with lightweight verification and configurable independent endpoints; iOS, desktop and other chains follow. Users create keys locally, back up and recover independently, review and sign transactions, and authenticate applications via domain-bound signed challenges with nonce, expiry, chain identity and action scope. No backend receives private keys or sweeping authority. Transaction approval must distinguish a login signature from a payment.

Discovery, merchant maps, optional node maps and community collections are replaceable applications. Exact home locations or continuous GPS history must remain off-chain; use opt-in coarse location, merchant-provided rotating claim challenges and anti-replay controls. Do not rely on GPS alone to prove eligibility or identity. Never compel mining or financial activity on a recipient's phone.

Ethereum's typed-data signing (EIP-712) is a precedent for human-readable, domain-separated signing. JamWallet should show the requesting application, network and exact permission, including asset, amount, recipient, sponsor, deadline and whether the request authorizes future spending. Use one-time nonces and expiry for authentication and spend authorization; typed signing alone does not prevent replay. Implement an interoperable EVM signing flow only where tested, and separate native signing domains from EVM domains. [26a]

Publish open wallet and dApp interfaces. A JamWallet identity is proof of control of a signing key, not verified citizenship, legal identity or automatic consent to spending. A dApp can request a signed agreement or payment but cannot gain unrestricted wallet access. Preserve independent key backup and recovery, and allow users to switch RPC endpoints. Advanced account recovery, spending limits and smart accounts may be studied after the self-custodial MVP is stable.

JamWallet may connect to Ethereum and other supported chains as separate networks, displaying chain IDs, assets and verification limitations. Connecting a wallet to multiple chains is not the same as transferring funds between chains; bridging is a separate high-risk feature.

#### Multichain wallet and modern account access

JamWallet should manage distinct network accounts, expose only user-approved identifiers to each dApp, show balances and confirmations by network, and use chain-compatible signed payloads. The wallet can implement Ethereum's EIP-1193 provider interface and discovery conventions, Sui Wallet Standard features, and native JamaicaChain signing through a separate adapter. For Sui, use maintained supported APIs such as gRPC or GraphQL rather than relying on deprecated JSON-RPC behavior. Do not submit a native JamaicaChain signature to another ledger or assume all chains support the same key derivation scheme. [62–65]

Sui's zkLogin and native sponsorship demonstrate how onboarding may avoid immediate possession of the gas currency. Support local device-backed keys, passkeys or biometric device unlock where appropriate, native sponsored transactions and independently recoverable backups. A biometric unlock is not itself a blockchain signature; the wallet must protect the actual signing key. Optional OAuth-based or zero-knowledge login may be studied after a threat assessment of salt storage, provider outages, recovery, identity linking and account portability. No Google, Apple or single identity provider must become mandatory. [60, 66]

App sessions are domain-, chain-, account- and permission-scoped, with expiry and revocation. Login never authorizes an asset transfer. Require clear review of destination, network, asset identity, amount, fee payer, spending cap and action; simulate where possible without treating simulation as guaranteed execution. The user always chooses or explicitly authorizes a narrowly defined action. Software reconnects to another provider if available without silently changing chains, accounts or permissions.

### 7.2 Example: jerk chicken voucher

1. A merchant issues a fixed-scope token redeemable for a meal, with terms, expiry if applicable, refund and redemption policy.
2. A customer buys existing JMC from the exchange or earns it by mining or services.
3. The customer spends 800 JMC (illustrative amount) in exchange for the meal token. Funds transfer to the merchant or remain in escrow until the agreed fulfillment condition.
4. The merchant and customer confirm redemption. The voucher is burned or irreversibly marked redeemed exactly once. The merchant's JMC payment remains in circulation.
5. A sponsor may instead fund a free meal voucher independent of the customer's JMC purchase; the merchant or sponsor bears the cost.

The voucher is not itself legal evidence that a physical chicken meal was delivered; confirmation and dispute policies must account for the physical-world fulfillment gap. Each merchant's liabilities remain that merchant's own, not a general guarantee by JamaicaChain. No default claim against a common reserve.

A sponsor can cover the on-chain redemption fee so that a customer who received a voucher through an airdrop does not first need to buy JMC. Sponsored transactions still consume real resources and pay miners in existing JMC. For retail checkout, distinguish a signed request, pending transaction, included transaction and confirmed transaction with accumulated work. A merchant may explicitly accept limited risk for a low-value sale, but JamWallet must never describe an unconfirmed payment as settled or promise instant finality.

### 7.3 Other applications

- Sovereignty business records, commercial agreements and AI-agent service agreements (including ScholarCal integrations).
- Merchant token issuance, NFTs, access passes, cultural assets, events and vouchers.
- Cultural preservation and voluntary artist-controlled rights records; a hash proves integrity, not ownership, authorship or legal copyright transfer.
- Real-property records, company shares and revenue rights only where legal wrappers and appropriate controls make the intended rights enforceable.
- JamExplorer shows block height, hash, timestamps, transaction IDs, asset metadata and redemption proofs. A block explorer is not an official registry or identity authority.

## 8. Multichain interoperability and developer infrastructure

### 8.1 Two core SDKs and an optional privacy extension

| Component | Proposed public capability |
|---|---|
| JamaicaChain node framework | Rust / Polkadot SDK with independent PoW and FRAME state transition |
| JamaicaChain SDK | Native chain client, account and transaction types, metadata, RPC, block queries, balances, assets, proofs and native signing |
| Sovereignty SDK | Chain-neutral app session, account registry, asset registry, transaction builder, signer interface, provider adapters, quotes and workflow status |
| Sovereignty Privacy SDK | Optional credential issuance/verification interfaces, private-state provider, proof adapter, consent and scoped verification (see Section 9) |
| JamWallet | Consumer UI and independent signing authority, using any supported adapter |
| JamExchange and JamAnchors | Optional identified financial service providers; API integrations subject to authorization |
| Interoperability protocols | Separate native swaps, token bridges or authenticated message verification, each with its own security design |

Publish the native SDK independently of any hosted service so third-party developers can connect directly to a node, build their own wallet and verify available proofs. TypeScript is a practical first consumer SDK for web and mobile integrations, with Rust libraries for native node and service integration; exact packages and licenses require contributor review. Third-party implementers should not be required to adopt Xynprize software, a centralized account or an API key merely to access the base network.

Sovereignty's SDK should normalize application-level concepts without flattening their security differences. Maintain explicit chain/account identifiers (CAIP-2 and CAIP-10 where supported), genesis and fork identity, canonical asset IDs and provenance (including issuer or contract address/package/type), decimals, native versus represented asset, verification capabilities, fee currency, settlement and supported operations. Avoid selecting assets by ticker alone: ETH and wrapped ETH, or native JMC and bridged JMC, are different assets. Wallets must not sum representations and backing as independent native issuance. [64]

### 8.2 Compatibility, access, exchange and messages

| Mechanism | Where the action executes | Examples and requirements |
|---|---|---|
| Local application compatibility | Native JamaicaChain | Deploy compatible Solidity code to independent local EVM runtime; separate state, addresses and liquidity; JMC fees |
| External dApp access | Original external chain | Ethereum or Sui contract/object transaction signed by the relevant account and submitted through its adapter; destination-chain fees |
| Native-to-native swap | Both participating ledgers plus swap settlement mechanism | Deposit one external asset and receive existing JMC through an integrated provider or native cross-chain liquidity protocol; no wrapped JMC required |
| Asset bridge | Source ledger and destination representation | Lock or burn according to audited bridge design and mint or release corresponding representation; distinct asset and custody risks |
| Authenticated cross-chain message | Source event plus destination verification/execution | A proven or explicitly attested external event may authorize a bounded local action; independent transport, replay and settlement rules |

Ethereum-compatible execution on JamaicaChain does not automatically synchronize Ethereum contracts, applications or markets. Connecting to Sui through a wallet does not make Sui's Move objects part of JamaicaChain's state. External accounts require their respective native assets for fees unless an external sponsor provides them; JamaicaChain cannot force external validators to accept JMC for gas.

Developers can bring code that is portable (such as compatible Solidity bytecode) to a local deployment, use original external dApps through wallet adapters, or choose a cross-chain settlement flow. Sui's Move packages are compiled and published on Sui, and their data model differs from FRAME and EVM. Study Move compatibility later only if demonstrated demand justifies the maintenance and security burden. [48, 61]

### 8.3 Adapter and provider contracts

Proposed adapters are replaceable modules, not consensus authorities. Each advertises its chain IDs, supported address/key schemes and methods, read/proof capability, transaction construction, signing payload and fee estimate, simulation, broadcast, event and confirmation tracking. A live node or RPC provider is an information source; a wallet must disclose whether it verifies proofs or trusts that provider, and avoid treating a provider's reported finality as protocol finality without verification.

| Adapter candidate | Initial use |
|---|---|
| JamaicaChain | Native balances, transactions, assets, receipts, explorer and settlement |
| Ethereum-compatible networks | Native dApp interoperability and remote execution via EVM provider/RPC interfaces |
| Polygon | External EVM applications, supported stablecoin payment paths and POL fees; same EVM adapter family but distinct network, asset and settlement configuration |
| Midnight | Privacy-oriented dApp calls, wallet and proof provider integration, encrypted local state and explicit public disclosure; not an EVM execution adapter |
| Sui | External accounts and dApps via Wallet Standard and supported Sui client APIs; asset-object views |
| Stellar | External account/asset access and authorized anchor quotes or payment flows |
| XRP Ledger | External account/asset access and liquidity paths available on XRPL |
| THORChain-compatible providers | User-authorized quotes and native swaps for supported chains; direct JMC support requires an accepted integration |

Provide a quote interface that does not give the quoted provider signing authority. Quote includes input chain and asset, destination chain and asset, exact amount, expected/minimum output, provider/route, full fees and time bounds. Approval binds the precise transaction or bounded workflow. Monitor each transaction independently; use states such as quoted, approved, submitted, confirmed on source, awaiting execution, submitted on destination, confirmed on destination, failed and refund pending. A quote response does not create a payment, and a pending source deposit is not a completed destination receipt.

Conceptual TypeScript interface (illustrative proposal, not implemented packages):

```ts
const sdk = createSovereigntySDK({ adapters, signer });
const session = await sdk.wallet.connect({ network: "jamaicachain" });
const quote = await sdk.swap.quote({
  from: { network: "ethereum", asset: "ETH" },
  to: { network: "jamaicachain", asset: "JMC" },
  amount: "0.1"
});
await sdk.swap.requestApproval({ session, quote });
// Unsupported routes must fail closed; approval is not execution.
// A submitted workflow is tracked; no guaranteed swap or settlement.
```

The shorthand network names and amounts above are explanatory. Production interfaces use verified canonical network/asset identifiers and integer atomic amounts or exact decimal strings; routes are rejected when unsupported. Signers should accept typed, validated action-specific payloads, not arbitrary opaque data; separate permissions for account access, message signing, native transfer, external contract interaction and standing authorizations. Never export raw private keys to an adapter.

### 8.4 THORChain as a strategic native swap integration

THORChain is an independent cross-chain liquidity protocol. Supported native assets reside on their original networks; Bifrost clients observe deposits into distributed vaults and coordinate outbound transactions. RUNE serves as its internal liquidity settlement asset; the user does not necessarily need to hold RUNE to exchange supported external assets. This is a pool- and vault-based exchange, not an automatically atomic transfer between independent chains. THORChain's own security and approval mechanisms are outside JamaicaChain consensus. [67–69]

A future direct route could exchange native BTC, ETH or another supported asset for existing native JMC, delivered to the recipient's JamaicaChain address. In a typical RUNE-based two-pool path, the source asset exchanges against RUNE and then RUNE against the target asset through THORChain's liquidity accounting. Existing JMC supplied to the JMC pool leaves its vault when a valid withdrawal settles. No native JMC is minted as part of a swap. Availability depends on supported chains/assets, sufficient liquidity and the protocol's current operation. The documentation lists dedicated XRP chain-client logic; that is not evidence of JMC or Stellar integration, nor a guarantee of active liquidity for any particular route. [68–70]

Design early for potential integration without making it a launch requirement. Publish node RPC/metadata, stable transaction and asset IDs, bounded fee estimation, history and confirmation data, unique transfer intent identifiers or safe memo support, balance observation and broadcast APIs. Evaluate compatible threshold-signing schemes and address derivation before finalizing native account choices; the draft's sr25519 candidate and the external vault signing requirements are not assumed compatible. Do not introduce a hidden signer or privileged native spending path for external integration.

A direct integration would require an independently reviewed JamaicaChain Bifrost chain client: reliable full-node operation; inbound scanning and reorg recognition; canonical addresses and transaction encoding; outbound authorization, signing and broadcasting; fee/nonce handling; vault balance and solvency observations; confirmation and chainwork policies; duplicate processing protection, reconciliation and recovery. THORChain documents a formal proposal, network acceptance, implementation, testing and rollout process for new chains. Its requirements include adequate technical maturity, decentralized operation and meaningful usage. Acceptance is not under the control of JamaicaChain. [69–71]

No direct native JMC THORChain support, JMC/RUNE pool, external listing, partnership or cross-chain settlement guarantee is asserted by this whitepaper. Early integrations can expose read-only route information or use available authorized exchange providers after review; they must deny unsupported native routes. Limit economic exposure until PoW security, route economics, vault risks, signing assumptions, audits, live liquidity and applicable legal obligations have all been assessed. Cross-chain swaps may be delayed, fail, require refunds, incur slippage, or depend on external vault and consensus security.

### 8.5 Asset bridges and authenticated messaging

A bridge is a separate high-risk system, not a feature that follows automatically from EVM compatibility, XCM-style formatting or a THORChain adapter. A lock-and-mint design, for example, locks native JMC under an audited bridging mechanism and creates a distinct representation on a destination ledger; on return, the representation is burned and the corresponding locked JMC unlocked after valid verification. The representation is not independently minted native JMC. Account separately for locked collateral, outstanding representations, in-flight transfers, fees and failed messages. Require a provable or audited accounting invariant that prevents unauthorized minting or release, double redemption and replay. [47, 72]

Bridge security must encompass source and destination consensus, validator or witness assumptions, proof verification, finality/reorg policies, key management, message ordering, nonce and chain/fork-domain binding, unique deposit identifiers, expiry where appropriate, destination execution and withdrawal/recovery procedures. Define bounded caps and provider/contract-specific stop controls for that integration's own balances only. Do not introduce a network-wide pause, native seizure key or arbitrary JMC mint because a bridge fails. Separate risk compartments so an adapter failure does not halt ordinary mining, native transfers or other independently operated services.

A verified cross-chain message could, for example, authorize a contract-local settlement after an external event. Use a specifically designed light-client or other reviewed proof verification mechanism where feasible; otherwise disclose trusted attesters and quorum authority and bound the value at risk. An RPC call, unsigned webhook, screenshot, API price quote or hash of external data is not itself proof of that event. A message format is not a transport or verification protocol.

A JamaicaChain PoW confirmation remains probabilistic; external proof-of-stake or BFT settlement uses the destination network's rules. Consensus methods, timeouts and failure handling vary. Define explicit compensation, retry, escrow and refund paths where atomicity cannot be established. Do not treat a multichain workflow as a single atomic native transaction. A failed external action must not trigger unlimited, repeated or unapproved native spending.

### 8.6 Application example: ScholarCal agent agreements

An agent service agreement can be offered using the Sovereignty SDK and JamWallet: the requesting user describes scope, permitted calls, service price, budget, expiry and settlement network; the provider reviews and accepts or declines; the agreed contract or escrow is funded, and authenticated service events or other agreed evidence govern settlement and dispute resolution. A wallet login alone is not payment or authorization to execute arbitrary calls, and a service completion report alone does not guarantee fulfillment. Keep sensitive calendar or agent data off-chain.

If the parties agree on JMC settlement, a requester who holds ETH or SUI may first obtain existing native JMC through an available authorized or reviewed swap route, then fund a native agreement. Alternatively, parties may explicitly choose an externally deployed agreement with its own currency, network and contract rules. The SDK can normalize the consent, quote and status interfaces without pretending multiple ledgers share one state or proof of service. Billing, recruitment and tax or legal questions remain service-level responsibilities.

### 8.7 Polygon, Agglayer and application-specific networks

Polygon Chain and Agglayer serve different functions. JamWallet can connect to Polygon Chain as an external EVM network without JamaicaChain joining Agglayer, and independent applications can deploy compatible contracts on JamaicaChain or Polygon with distinct state, native gas and liquidity. Agglayer aims to connect heterogeneous chains through interoperable asset and message accounting, and Polygon CDK offers additional specialized-chain deployment models. [88, 92–94]

Agglayer's pessimistic proof design is a relevant bridge precedent: participating chains maintain deposit/withdrawal, balance and nullifier accounting; the proof checks limits intended to prevent a compromised chain from withdrawing more than its accounted deposits. This illustrates financial isolation as a design goal. It does not by itself prove the correctness of all activity on an external chain, guarantee bridge safety, or eliminate data-availability, finality, custody, smart contract or proof-verifier risks. Protocol-specific cross-chain operation semantics require actual tested support. [92–93]

| Approach | Main purpose | JamaicaChain position |
|---|---|---|
| Polygon Chain adapter | Access existing applications, stablecoins and payment services | Prototype external EVM access and explicit provider routes |
| THORChain | Pool-based native-to-native swaps with external vaults | Long-term direct native JMC integration candidate requiring external approval and liquidity |
| Agglayer | Proof-mediated bridging and shared asset/message accounting across connected networks | Conditional research; independent chain compatibility, proof/certificate and settlement models require validation |
| Polygon CDK | Configurable dedicated chain deployments and Agglayer connectivity | Research only if application-specific networks are justified; not the base node framework |

A new independent PoW chain is not automatically accepted by Agglayer simply because it exposes EVM RPC. Before pursuing direct integration, evaluate the supported connection/settlement mode; chain identity and reorg-proof assumptions; proof and certificate production; exit, balance and nullifier accounting; required data availability; collateral and withdrawal policies; operator and contract upgrade assumptions; all costs and external eligibility. No JMC or JamaicaChain support is presumed. Preserve the independent PoW protocol even if a bridge halts.

Polygon CDK's documented sovereign and validium options are useful examples of modular network and data availability choices. A validium's off-chain availability model is not a guarantee of permanent data availability or unilateral user exits. Do not divide limited JamaicaChain mining security among several immature chains. Defer specialized settlement or dedicated application networks until the base network is viable and a specific workload justifies the overhead and security trade-offs. [94]

Polygon's original zkEVM Mainnet Beta sunset in July 2026 also demonstrates why integrations need an exit strategy. Apps should identify discontinued networks before quote/transaction creation, avoid directing funds there, support migration plans and clearly preserve historical records. Bridged and externally locked funds need reviewed recovery paths and time-bounded withdrawal risk disclosures; a service exit is not a native JMC consensus event. [91]

### 8.8 Compatibility and sequencing

Native protocol security must precede live external financial exposure. Build the native SDK, local testnet and wallet first; develop Ethereum and Sui adapter prototypes with test or independently controlled assets while native consensus is validated. Expose EVM execution only after testing; move to provider quote/anchor integrations when authorization and operational safeguards are in place. Research THORChain onboarding and any bridges or message verification separately. Research additional execution engines, atomic interchain schemes, rollups or specialized networks only when justified by demand and independent review.

## 9. Data sovereignty and programmable privacy

### 9.1 What Midnight contributes

Midnight describes itself as a fourth-generation blockchain, emphasizing programmable data protection. The generation label is a project framing rather than a universally standardized technical taxonomy. Midnight's development originated in the Input Output ecosystem; Shielded Technologies is an engineering spinout and the Midnight Foundation supports adoption. Kingston-based Yaad Labs, Jaymeon Jones, Caribbean Tech Connect and the Midnight Jamaica community have publicly documented developer education and community events. The evidence establishes Jamaican ecosystem participation, not that the underlying network was created in Jamaica or a partnership with JamaicaChain. Engage Jamaican developers as potential collaborators without implying endorsement. [77, 80–81]

Midnight uses a data-protecting contract architecture derived from the Kachina model: public contract state and locally managed private state are related by verifiable zero-knowledge proofs. Compact, its contract language based on TypeScript, lets a developer distinguish public ledger state, circuits and private witness functions; explicit disclosure of witness-derived values requires deliberate declaration. Midnight.js provides pluggable components for encrypted private state, public data queries, ZK artifacts, proof generation, wallet operations and transaction submission. [82–84]

Midnight's network became live with its March 17, 2026 genesis. Its official documentation reported that Mainnet block production remains by permissioned federated operators as of November 2026, using modified Substrate AURA and GRANDPA and a Cardano Partner Chain architecture. Permissionless smart-contract deployment became available in September 2026; open deployment is not the same as permissionless block production. Proof-of-work and native JMC remain independent of that external consensus. [85–86]

### 9.2 Public state, private state and proofs

| Layer | Data or function | Proposed default |
|---|---|---|
| Native public ledger | JMC balances/transactions, commitments, appropriately public contract state, blocks, proof authorization outcomes | Independently verifiable; no raw sensitive records |
| User private state | Private identity and credential evidence, business records, consent and recovery material | Encrypted locally under user-controlled keys; optional carefully reviewed encrypted backup |
| Issuer or regulated provider | Credential issuance, identity checks and required retained records | Separate authorized system with data minimization, access and retention controls |
| Proof generation | A specified circuit and private witness produce a proof of a statement | Prefer local execution, using versioned and independently reviewed artifacts |
| Verification | Verify circuit/version, trusted issuer/status, statement, domain and public inputs | Off-chain for simple application decisions; audited on-chain verification or bounded attestation for native settlement only when required |

A zero-knowledge proof allows a verifier to check the truth of a specified statement without learning its private witness, under the cryptographic assumptions and correct implementation of that proof system. It does not prove that an untrusted person told the truth, certify that physical goods exist or eliminate the need for a trusted credential issuer when a real-world claim is involved.

Midnight's documentation distinguishes public unshielded transactions, block metadata and public contract state from shielded balances or private inputs. It is not a guarantee that activity, correlations, timing, endpoints or counterparties are invisible. Application design must avoid unauthorized disclosures in logs, query URLs, public state, events, attributes, witness data, proof construction, client analytics or overly specific public outputs. A proof may be private while an accompanying native JMC transfer remains publicly visible. [82–84]

```text
     Credential issuer / authorized service
       signs a limited-purpose credential
                       |
                       v
       User-controlled private state
   encrypted credentials + witness + recovery
                       |
        local proof of a defined predicate
                       |
    +------------------+--------------------+
    |                                       |
 private data stays local          Proof + necessary public inputs
                                            |
                                Independent verifier / app
                                            |
                         Optional authorized settlement on
                           Midnight or JamaicaChain, with
                           explicit verification boundaries
```

Default to selective disclosure and separation of identity from payments. Do not introduce a universal identity requirement into base consensus, a public stable person identifier, hidden centralized compliance controls or a chain-wide privileged seizure feature. No mandatory shielded transfer feature is introduced in v2.3.

### 9.3 Sovereignty Privacy SDK

The proposed Privacy SDK is a modular extension of the chain-neutral developer SDK, not a required identity service or mandatory wallet dependency. Its initial task is to support privacy-preserving application interactions. Provide open formats and adapters, including a Midnight.js integration for compatible deployed applications where feasible. The interface does not imply the external provider already offers these methods.

| Proposed interface | Responsibility |
|---|---|
| Credential provider | Request or import verifiable credentials; track issuer, schema, expiry and revocation |
| Private-state provider | Encrypt, store, back up and recover private data under user-approved keys |
| Consent and disclosure interface | Review requester, purpose, scope, recipient, public outputs and retention; allow decline |
| Proof provider | Load pinned and reviewed proving artifacts, generate proof locally or in explicitly assessed environment |
| Verification provider | Verify statement version, public inputs, issuer policy, validity, domain, nonces and proof status |
| Settlement adapter | Route a bounded, user-authorized transaction to the chosen network or an audited local contract |

Illustrative TypeScript interface, not a released SDK:

```ts
const privacy = createPrivacySDK({ credentialProvider, proofProvider });
const request = await privacy.verifyRequest({
  policy: "community-airdrop-eligibility-v1",
  audience: "jamwallet-discover",
  campaign: campaignId,
  challenge: freshChallenge
});
const consent = await privacy.requestConsent(request);
if (consent.approved) {
  const proof = await privacy.prove({ request, consent });
  await privacy.submitProof({ request, proof });
}
```

A developer-facing verifier must inspect the exact policy, approved verifier key, public-input encoding and issuer trust model. A verifier must not accept an arbitrary proof simply because it parses. No method grants blanket access to a document, user key, other application profiles or JMC spending authority. Credentials and native wallet keys are distinct; recovery and revocation of one do not silently authorize the other.

The SDK should allow separately chosen native, Midnight-supported or other audited proof providers. Midnight's Compact contracts, encrypted state and proof workflow remain on their own execution architecture; they are not executable on JamaicaChain's FRAME or EVM simply by importing Midnight.js. A remote contract interaction is distinct from a native verifier. [82–84]

### 9.4 Example: eligibility for a Jamaican community airdrop

Separate the public campaign rules from private eligibility evidence. A lawful campaign might specify a designated community, age band, training completion, participation condition or other reviewed criterion. The campaign need not establish citizenship or legal identity for every participant. For a campaign that genuinely needs a verified credential:

1. An appropriately authorized issuer checks a relevant fact and issues a signed, narrowly scoped credential to the participant through a private channel. A wallet address alone is not proof of nationality, age or unique personhood.
2. The participant stores evidence locally and approves a clearly displayed request specifying the predicate, trusted issuer, campaign, verification key/version, audience, expiration and intended recipient. Privately prove the predicate using a secret associated with the credential.
3. Produce a campaign-specific nullifier or equivalent duplicate-claim defense derived using a reviewed domain-separated mechanism. Do not use a public hash of a national ID. Define the issuer's duplicate-issuance controls separately: a proof cannot prevent multiple credentials for the same person by itself.
4. A verifier checks freshness, issuer validity and revocation policy, authorized public inputs and one-time claim status. Bind the claim to the correct recipient or separately authorized destination and intended campaign; prevent relaying a copied proof to divert a payout.
5. A pre-funded native contract distributes existing JMC if the authorized verification and claim rules are satisfied. The claim nullifier and fund transfer are applied atomically inside that native transaction; a sponsor may pay the actual JMC fee. No new supply, private reserve entitlement or founder allocation appears.
6. The campaign expires, with a specified disposition of unused funds and retention/deletion policy for verification records. Revocation or expiration must be defined without assuming an immutable public ledger can erase history.

Privacy performance and accessibility require testing on household computers and phones. Offer an alternative lawful low-data verification pathway for people with limited device capacity or unreliable connectivity; do not require users to expose documents to a public relay or prove eligibility through a centralized exchange for ordinary native transactions.

### 9.5 Selective disclosure, commercial agreements and identity

| Application | Private data | Example bounded public or authorized statement |
|---|---|---|
| Community incentives | Identifying evidence and precise location history | Meets campaign eligibility; has not claimed this campaign |
| JamExchange or JamAnchor | Identification records collected lawfully by the responsible provider | Specific verification status to an authorized recipient, where legally sufficient |
| Sovereignty business registry | Confidential internal records and supporting documents | A valid authorized registration or document commitment exists |
| Merchant commerce | Confidential inventory, customer details or pricing terms | An agreed voucher or order condition holds |
| ScholarCal agent agreement | Calendar data, prompts, internal agent capability details and private contract terms | Provider accepted agreed scope; a separately specified settlement condition was satisfied |
| Cultural, education and healthcare applications | Unreleased works, academic or medical records | An issuer attests a defined authorization or qualification |
| Community governance | Eligibility evidence and, if a reviewed voting protocol supports it, vote contents | Authorized participant submitted a valid single ballot |

These are research and product examples, not deployed legal systems or a guarantee of anonymity, confidentiality or private voting security. A credential does not replace a national official registry, and a proof does not establish property title, authorship, tax status, medical eligibility or legal identity without an authoritative underlying basis. For regulated applications, a zero-knowledge proof can reduce unnecessary disclosure only where the responsible provider and applicable law allow it. The provider may still have duties to verify and retain underlying records or make legally required reports.

### 9.6 Proofs on Midnight versus settlement on JamaicaChain

Privacy-oriented apps can use Midnight for their actual contract execution and receive output according to its own network rules. For a JMC payments workflow, the native settlement contract may only act on a verification mechanism deliberately included in its rules. Three distinct trust paths should be evaluated:

| Integration | Trust assumption and outcome |
|---|---|
| Off-chain application verification | App or merchant verifies a credential/proof; user separately authorizes a native payment. Native nodes do not attest the external claim. |
| Bounded issuer/attester authorization | Explicitly designated issuer or verifier signs a scoped authorization for a specific escrow or claim; native contract validates that signature, domain, expiry and single-use intent. Trust in attester disclosed and limited to that contract. |
| Native or cross-chain proof verification | Audited native verifier checks a pinned circuit/proof itself, or an audited verifier authenticates the external chain state and event. Evaluate external consensus/finality and proof assumptions separately. |

The third mechanism requires separate research and approval. A proof may show a statement about private input, or a chain inclusion proof may show that an external event occurred; neither is automatically a proof of the other. If JamaicaChain relies on a Midnight contract result rather than independently verifying the underlying proof, it must authenticate the result using a reviewed message or attestation scheme and disclose the external consensus/finality assumptions. Plain RPC queries, webhooks and screenshots cannot authorize arbitrary native issuance or movement. A proof authorizes only an action explicitly permitted by an agreed funded contract.

### 9.7 Implementation safeguards and accessibility

Use existing, audited cryptographic and credential tooling; do not invent a custom ZK protocol or present academic research as production security. Specify proving system, verifier keys and their generation/trust assumptions, circuit and policy version, public-input encoding, replay domains, resource bounds, trusted-setup implications if any, revocation behavior, expiration, metadata leakage, recovery and audit procedures. Test malformed proofs, invalid issuers, changed recipients, circuit/verification-key mismatch, concurrency, reorgs and replay across chains or campaigns.

Midnight's proof-server guidance notes that proof inputs may include highly sensitive private data and keys. Prefer locally controlled proof servers; remote proving requires an explicit security model and assessment, not a default call to an arbitrary hosted prover. Benchmark proof generation time, memory, battery costs, verifier weight and accessibility on x86 and ARM devices, including low-resource user devices. A cloud-assisted or delegated option must disclose precisely which secrets, if any, it can access and obtain affirmative authorization. Avoid sending raw credentials, wallet seed phrases or private witness data to general-purpose application servers or analytics. [87]

Private-state data is different from a signing key and requires its own encrypted backup/recovery and lifecycle design. Losing necessary private state may prevent proving or spending certain privacy-dependent assets even if a user still possesses a wallet key. Study secure key rotation and revocation; public commitments and transaction records cannot be recalled simply by deleting a file or revoking a credential. Build threat-model-driven recovery and independently test consent, data minimization and confidentiality boundaries.

### 9.8 Real-world precedent and project positioning

Monument Bank publicly announced tokenized savings on Midnight on November 17, 2026. The bank specifies that the token record mirrors an ordinary sterling deposit, is not tradable or independently valuable, and that Monument's own records remain the official record of savings. This is an example of a restricted digital representation in a regulated application, not a stablecoin, direct native JMC reserve model or evidence that JamaicaChain has bank approval. [95]

The important adoption lesson is that customers can interact with blockchain-linked services through familiar applications rather than needing to manage every underlying asset or technical detail. A JamaicaChain or Midnight-based product still needs independent legal, economic, privacy and security evaluation for its actual use and jurisdiction.

## 10. Infrastructure sovereignty and the decentralized web

### 10.1 Scope and layered architecture

A decentralized web is not a blockchain-only internet, and Midnight does not provide a replacement for physical telecommunications, universal file hosting or global connectivity. Distributed ledgers provide shared verifiable state and settlement; content-addressed storage can distribute application files; peer networking, independent service operators and conventional connectivity remain necessary. A user can benefit from one layer without adopting every other layer.

| Layer | Role | Candidate mechanisms |
|---|---|---|
| Physical connectivity | Get online and communicate | Existing ISPs, lawful community connectivity and local networks |
| Peer networking | Discover peers, relay blocks or retrieve content | Native libp2p-based node networking, independent service peers and existing Internet transport |
| Shared ledger and settlement | Record native transactions, commitments and asset state | JamaicaChain PoW and native JMC |
| Data sovereignty | Prove facts, consent and contract conditions without unnecessary disclosure | Verified credentials, scoped proofs, user private state; optional Midnight workflows |
| Content and application distribution | Retrieve public app bundles and other intentionally publishable content | Signed manifests, mirrors, content identifiers and IPFS or ordinary HTTPS |
| Developer and service infrastructure | Discover and use compatible clients, APIs, proofs and payment rails | JamaicaChain SDK, Sovereignty SDK and Privacy SDK, optional independent providers |

A resident may use an independently hosted website, installed client or local node to interact with native JamaicaChain. They do not need to own a mining computer, maintain a public content server or run a complete full node on a phone. Lightweight verification and replaceable endpoints remain useful for accessibility. In an outage, an offline wallet can prepare bounded signed requests where safe, but transaction inclusion, current balances and finality are not guaranteed without network connectivity.

### 10.2 Sovereignty Web and application manifests

Sovereignty Web is a working name for independently distributable application frontends and common discovery/verification interfaces. Start with open-source, independently executable wallet and explorer clients plus signed, versioned public application manifests hosted at more than one endpoint. A manifest can describe app identity, content hash or CID, publisher key, supported networks/contracts, SDK version, required permissions, data policy, distribution endpoints, issue date and expiry. The wallet independently checks manifest authenticity and compatible network/contract identifiers before use.

Use reproducible builds and signed releases where feasible; verify application version and publisher, not solely an arbitrary content identifier. A matching hash proves that bytes match a known digest, not that software is secure or authorized. Require revocation and upgrade policies for compromised publisher keys, transparent release history and user warnings around unsigned or replaced versions. An on-chain reference may record a small signed manifest commitment or content ID, but public content and app binaries should ordinarily live off-chain. A single node's content gateway must not become consensus-critical.

IPFS is a possible reference for content-addressed data delivery, retrieval and replication. A CID identifies content, not a server, and pinning keeps data available at participating nodes. Public files such as documentation, verifiable release artifacts, open learning materials, cultural content deliberately licensed for sharing, and static dApp frontends can be mirrored through multiple independent nodes and gateways. Availability is contingent on actual replication; a CID or blockchain timestamp alone does not guarantee access or permanent hosting. [96–97]

### 10.3 Public content, confidential records and availability

Use conventional private storage or encrypted user-controlled storage by default for sensitive records. A publicly accessible distributed content network is not a confidential database. Public metadata, retrieval requests, node addresses, CIDs and traffic patterns may disclose relationships even when data is encrypted. Never publish raw credentials, medical records, personal documents, private agreement content or user location histories to public peer networks. Encrypting a record before publication does not automatically justify permanent replication or guarantee deletion. [98]

For public content, agree on release license, retention period, replication target, storage budget and independent mirror policy. Test content integrity, retrieval under gateway or host outage, restoration from independently held copies, storage costs, bandwidth and accessible user experience. Implement removal and corrective metadata policies where applicable, acknowledging that copies held by independent parties may persist. For confidential material, use appropriate access control, encryption, scoped key release, retention policies and recovery; only privacy-reviewed commitments or proofs belong on the public ledger. No sensitive document should be embedded in a signed manifest.

A decentralized web application can still use ordinary web servers, managed databases and service APIs where appropriate. It should disclose their trust and availability roles and offer alternative verified paths where feasible. A public application interface does not decentralize every dependency; custody, state validation and application delivery need separate threat models.

### 10.4 Community computing and independent service roles

| Voluntary role | Contribution | Economic treatment |
|---|---|---|
| Mining participant | Computes PoW and proposes blocks | Valid reward and native transaction fees under the original schedule |
| Full node operator | Independently verifies and relays native ledger data | No automatic block reward merely for validation |
| Independent RPC/indexer operator | Serves query and transaction interfaces | Optional separately funded operations or service agreements |
| Public content mirror | Hosts licensed educational materials, app releases or other approved public files | Optional grants or voluntary separately funded service fees |
| Developer or educator | Maintains clients, documentation and workshops | Grants, sponsorship or ordinary contracted payments |
| Privacy-capable user device | Constructs private proofs or stores user credentials securely | User-controlled operation; no native reward for supplying private information |

Community centres, schools and businesses may choose suitable roles based on power, broadband, disk, maintenance and consent. Use existing JMC or fiat donations, grants and service fees for optional infrastructure support. Do not mint native JMC to pay a website, assign mining reward shares to infrastructure operators, create a location lock, or financially penalize participants who cannot host services. Do not expose home IP addresses or exact device locations in an operator directory. Youth workshops should prioritize computing, coding, digital safety and device ownership rather than speculative financial activity.

A staged pilot could run independently compiled native nodes in Jamaica and diaspora locations, host multiple public mirrors of wallet and explorer releases, publish open onboarding curricula and then prototype locally generated credential proofs. Document service availability, verifiable release installation, safe backups and incident response. Community participation is meaningful even if JMC has no market value.

### 10.5 Design and operational resilience

Evaluate DNS/domain and gateway dependence, peer discovery and bootstrapping, routing and connectivity outages, content availability, software supply-chain compromise, key and credential recovery, data retention, corrupted storage and low bandwidth. For an MVP, prefer ordinary accessible web and mobile clients with independent RPCs and verifiable release artifacts, then mirror approved public static content through additional distribution routes. Do not make IPFS, an application catalog, a CDN or a proof service a condition for native consensus.

A protocol-level public hash can establish integrity relative to a record, but not content accuracy, legal authorship, enforceable rights or ongoing availability. A private proof can establish a defined predicate but not guarantee source data correctness, or eliminate traffic metadata. A proof system cannot restore an absent file. These distinctions preserve the independence of settlement, privacy and infrastructure rather than promising a single technology solves every layer.

## 11. Community participation and distribution

Airdrops use only already-mined JMC. There is no privileged claim on native issuance. Sponsors may buy coins from willing miners or an authorized exchange; a voluntary community fund may accept miner contributions, grants or donations. An independently stewarded multisignature treasury can own its *own* assets, without authority over other users or monetary policy.

Campaign defaults: campaign-specific eligibility, pre-funded escrow, transparent recipient allocation, one-time claim authorization, explicit eligibility and expiry, duplicate-claim resistance, unclaimed-funds disposition and complete accounting. Use a Merkle claim list or privacy-preserving issuer credential according to campaign needs. If personal eligibility is required, avoid publishing publicly linkable stable identity hashes; use domain-separated, campaign-specific commitments or nullifiers and trusted verification where appropriate. A wallet is not proof of a person.

Community priorities:

- Refurbished computers and community-run mining nodes; optional full nodes, independent RPC/indexers and public content mirrors according to device capacity and community consent.
- Donated smartphones for self-custodial access, without a requirement to transact, hold or mine.
- Hardware, programming, Linux, digital safety, data privacy, credential recovery, secure wallet use and blockchain workshops.
- Voluntary community centre and business campaigns across fourteen parishes.
- Sponsored airdrops with equitable participation criteria, lawful eligibility and separately funded costs.
- Claimable balances inspired by Stellar: sponsor locks existing JMC for a recipient or eligible one-time claim, with expiry and recovery of unclaimed funds according to the campaign terms. No new issuance or permanently abandoned campaign state. [54]
- Age-appropriate youth technology education without inducements to speculate or exposing minors' financial or location information.
- Cultural asset digitization and artist-led experiments.

Initial Jamaican adoption is pursued for economic inclusion, not to promise appreciation or treat later international participants as exit liquidity. Success includes digital literacy, sustainable businesses, median ownership and independently useful infrastructure even if JMC never acquires significant market value.

## 12. Compliance and privacy boundaries

Jamaica's 2026 VASP law and licensing regulations were approved according to official government reporting. Jamaica's FSC and Bank of Jamaica are appropriate early engagement channels for applicable virtual asset and payment services. This is not a determination of the precise commencement date, service classification, licensing status or exemptions. Confirm these with local counsel and regulators before mainnet commercialization. In the United States, obtain separate competent advice for any US-facing services, entities or financial activities. [11–13]

Digital asset businesses, custody, exchange services, property investment offers, payments and other regulated activities must be assessed according to the actual product and operator's responsibilities. Neither Proof of Work, open-source publication nor a legal wrapper automatically removes these obligations. FATF guidance differentiates software from people operating or actively facilitating covered services while retaining control or influence. [14]

JamWallet can support basic self-custody independently of optional commercial services, subject to applicable law. Authorized service providers collect and verify identity, perform required AML and fraud controls, maintain required records, and provide legally required reporting. Keep documents and sensitive information encrypted off-chain, restrict access and retention, and use appropriately scoped proofs or verifiable credentials rather than indiscriminate publication. Jamaica's data-protection principles and W3C credential guidance support minimization. [15–16]

Stripe or PayPal integrations are provider-specific onboarding projects, not assumed capabilities for a new JMC network. Stripe offers a crypto on-ramp, handles identity and fraud checks for supported integrations, and restricts cryptocurrency businesses unless they are eligible or approved. Research approved local payment rails and JAM-DEX integration; it is not a dependency of consensus. [17–18]

Multichain applications must clearly identify the service responsible for collecting identity and processing each transaction. A hosted anchor may collect the information needed for its own service without exposing it on JamaicaChain. Cross-border transfers, referrals and swaps may create separate obligations in the source and destination jurisdictions, depending on roles and actual activities. A decentralized exchange, noncustodial wallet or externally executed smart contract does not itself determine the legal status of an operator. Assess services individually with qualified counsel and regulators. Citizens do not need to register with JamExchange merely to run a full node.

Selective disclosure is a data-minimization tool, not a legal determination or exemption. Before accepting a proof as a substitute for traditional identity evidence, the responsible regulated service must establish that the credential issuer, verification policy, revocation, records and reporting satisfy its actual obligations. Prevent unnecessary material from becoming public, and ensure a lawful requester can receive required information through an authorized off-chain process when necessary. Do not frame privacy technology as a method to avoid lawful identity or fraud controls.

For local or remotely stored credentials, verify encryption, retention, access and deletion policies with competent counsel, including any cross-border provider storage. Never publish a national identification number, unsalted identity-derived hash, exact home location, private financial record or raw proof witness to an immutable public ledger or content network. A legal requirement for a particular service does not grant it consensus authority. Review users' ability to revoke consent, recover credentials, challenge errors and collect required information in privacy-preserving ways; persistent public records may not be deletable.

Midnight collaboration, Polygon payment integration and community infrastructure pilots require independent technical and compliance review and actual partner agreements where applicable. No claim is made that any of these providers are approved for Jamaican virtual-asset or payment services or that a privacy-preserving application is automatically compliant.

## 13. Security and fair-launch gates

A low-difficulty chain can be attacked cheaply if outside CPU power overwhelms honest mining. Geographic node participation and an announced token cap do not solve this. A PoW majority may reorganize recent valid transactions or censor inclusion; full nodes still reject rules-invalid minting or unauthorized signatures. A large number of passive nodes does not increase mining security.

Programmable commerce also introduces maximal extractable value (MEV): miners can potentially profit by selectively including, excluding or reordering transactions, including exploiting pending swaps. PoW does not eliminate this risk. Require explicit price limits and deadlines for swaps, test ordering sensitivity, disclose transaction visibility and monitor manipulation; research batch settlement or other mitigations before introducing complex exchange contracts. No ordering policy can be assumed fair solely because the protocol is open source. [43]

Public testnet acceptance criteria, proposed as engineering gates rather than assurances:

| Gate | Proposed starting criterion |
|---|---|
| Consensus correctness | Differential tests for RandomX and DAA, independent verifier, deterministic state replay, zero supply-invariant failures |
| Execution and fees | Reference-model tests for transfers, fee sponsorship, refunds, asset issuance, escrow, voucher redemption, reverts and reorgs; no invariant failures |
| EVM compatibility | Differential tests against reference EVM execution, supported standard interfaces and address mapping; separate devnet and audit before enablement |
| Resource and scaling gates | Measured propagation, state growth, sync, disk and bandwidth on accessible hardware under sustained and adversarial loads |
| Upgrades and forks | Rehearsed migrations, reproducible releases, independent review of activation conditions and cross-fork replay risks |
| Network reliability | At least 60 days of observed public testnet operation and 30 days without unresolved critical failures |
| Independent participation | Recruitment target: 20 or more independent mining operators, five or more Jamaican parishes, plus diaspora redundancy |
| Mining concentration | Investigate if any known operator or pool exceeds 25% of observed work; no operator count or threshold is proof against hidden concentration |
| Hashpower shocks | Simulate 0.1x to 10x changes, partitions, slow blocks, clock skew, orphaning and reorganization; document recovery |
| External attack cost | Assess available CPU rentals, pools and botnet risks; set exchange and merchant exposure based on measured risks |
| Resource accessibility | Benchmark x86 and ARM, household desktops and low-memory nodes; verify energy cost and thermal limits; no profit promises |
| Independent access | At least two independently compiled clients or build verification implementations; several bootnode operators and independent RPC/indexers |
| Privilege removal | Audit every privileged native and runtime dispatch; no unilateral mint, seizure or emergency control |
| Wallet security | External key-management audit, network/asset identity and domain-bound signing review, adapter session scope, backup/recovery testing and clear distinction between provider claims and verified state |
| Asset object and atomic batch | Deterministic sequential reference, ownership boundaries, version conflicts, failure rollback, bounded resources and no supply violations |
| Payment and provider interfaces | Authorized providers where required, signed quotes/status, idempotency, reconciliation, fee/expiry/minimum-output checks and explicit error/refund policies |
| Cross-chain readiness | Independent assessment of supported chains, source/destination reorg and finality rules, vault or backing invariants, replay protection, confirmation tracking and bounded exposure; disabled unless separately reviewed |
| Privacy and proof readiness | Independent circuit and verifier review; issuer/credential validity, scope, nonce, nullifier, recipient and recovery tests; private-state leakage and local proof resource benchmarks |
| Data sovereignty | Documented disclosure, public metadata and retention threat model; no raw identity or private witness data in chain events, logs, analytics, public content or other unintended destinations |
| Infrastructure resilience | Signed verified releases, independent endpoints, public manifest validation, recovery from gateway/host loss, mirror redundancy and low-resource client testing; no consensus dependency on external providers |
| Financial exposure | No exchange launch, real-property settlement, bridge or material real-value escrow until relevant legal and security gates are met |

Confirmation policy is application-layer risk management. Illustrative testnet UI tiers: pending vs 1 confirmation, 6 confirmations for simulated low-value transactions, deeper thresholds for higher simulated value. On a weak mainnet these may be wholly inadequate. Exchange deposits should have dynamic exposure and confirmation limits based on actual chainwork, observed reorganizations and attack-cost assessment. High-value legal asset settlement is deferred, not declared final merely because enough blocks passed.

### Public launch procedure

- Publish the exact monetary formula, genesis parameters, test vectors, software and reproducible releases well before a scheduled public genesis.
- Invite communities to test the software on a valueless testnet; no balance migration or redemption from testnet.
- Calibrate initial difficulty independently and publish the review. No secret production mining or founder-only software distribution.
- Begin mainnet with zero spendable genesis balance and the same reward ramp for all miners, subject to completed applicable review.
- Monitor concentration, reorganization and liveness publicly. Do not claim price, profit or security guarantees.
- Operate optional regulated services separately; obtain relevant authorization or partner agreements before commercial handling of fiat, custody or regulated assets.

## 14. Implementation roadmap and decision gates

| Phase | Deliverable | Gate |
|---|---|---|
| A. Protocol lab | Native balances, PoW verification, difficulty, subsidy simulator, deterministic fork choice | Independent reference tests and review |
| B. Public testnet | Nodes, CLI, explorer, desktop opt-in miner, wallet, simulated transfers | Measured stability and fair-launch rehearsal |
| C. Commerce sandbox | Standardized native merchant assets, QR redemption, sponsored JMC fees, simulated airdrops and registry | Invariant tests, fee-payer security, privacy review and authorization as applicable |
| D. Mainnet candidate | Reviewed genesis, reproducible software, independent operator program | External security audit, threat assessment and counsel/regulator engagement |
| E. Authorized exchange pilot | Approved fiat partner, segregated balances, reserve attestations and settlement risk policies | Required approvals, audited systems and acceptable security budget |
| F. Developer interoperability | Native SDK and Sovereignty SDK; Ethereum-compatible devnet, external Ethereum, Sui and Polygon wallet connector prototypes, independent application interfaces | Wallet and execution conformance, scoped signing, correct network/asset identity, fail-closed unsupported operations |
| G. Authorized financial interoperability | JamAnchors, Stellar/XRPL/Polygon provider routes and quote aggregation; privacy-minimized authorized onboarding and supported remittance workflows; no direct native JMC bridge implied | Applicable authorization, independently reviewed providers, settlement reconciliation, data protection and risk limits |
| H. Conditional native swap integration | Evaluate THORChain admission, signing and Bifrost client, then separately test and seek approval | Demonstrated demand, mature decentralized network, source/destination confirmation rules, supported cryptography, acceptance and live liquidity |
| I. Sovereignty expansion and conditional bridges | AI-agent services, legal asset wrappers, object-inspired assets and separately audited bridge/message systems | Product-specific legal/security review; explicit backing and trust models, no global pause or arbitrary mint authority |
| J. Privacy application prototypes | Sovereignty Privacy SDK, local proving, credential and one-time claim tests; external Midnight dApp integration, independent bounded verification prototype | Reviewed circuits and verifier keys, revocation, privacy metadata and low-resource benchmarks; no required network dependency |
| K. Sovereignty Web pilot | Signed application manifests, reproducible release distribution, independent RPCs and multiple public-content mirrors; community-operated service pilot | Verified releases, retention and licensing, recovery/availability testing, no sensitive public content or consensus dependency |
| L. Conditional execution, privacy and scaling research | Adaptive capacity, deterministic parallel scheduling, payment channels, rollups, Agglayer connectivity, specialized networks, additional VM candidates (including Move), native proof verification | Demonstrated demand, accessible full nodes, reproducible bounded verification, explicit data availability, exit, collateral and settlement models, independent audit |

Phases are gated capability milestones, not fixed dates or external integration commitments. Phases J and K can begin as independent research or local prototypes earlier; ordering does not make native interoperability or financial exposure a prerequisite for privacy and distributed-web prototypes. Native SDK and external adapter prototypes may proceed in parallel with testnet work; live financial services and cross-chain exposure require their own legal/security gates and need not be part of genesis. Do not make contract execution or a third-party exchange a prerequisite for a functional sovereign currency.

### Open decisions for formal adoption

1. **Supply constitution:** approve the one-billion ceiling with reduced actual scheduled supply and 7.61-year halvings, or choose a transparent perpetual tail emission instead. Model long-term security before mainnet. The initial rate, slow start and era length are new design choices, not consequences of RandomX.
2. **Difficulty and chain parameters:** audit ASERT adaptation, initial target, half-life, timestamp acceptance, maximum block resources, fee weights and payout maturity.
3. **Runtime:** prove Polkadot SDK plus RandomX integration, remove all unauthorized mint/upgrade paths, confirm pallet-revive/REVM compatibility and determine whether contracts should remain deferred at first launch.
4. **Security budget:** no credible fixed fiat value or minimum hashrate can be promised in advance; analyze measured honest work, available outside computation and application losses.
5. **Financial model:** establish exchange legal structure, custody policy, audited reserves, market policies, consumer terms, fees, and rules for any future redemption or liquidity program.
6. **Community governance:** define verified eligible participants, conflict-of-interest rules, treasury oversight and campaign fairness without requiring all network users to register identity.
7. **Scope of off-chain rights:** defer real-world title, lending, securities, cross-chain bridges and live financial services until an independent legal and technical assessment.
8. **Asset and signing standards:** approve native asset and voucher interfaces, typed signing domains and account mapping after prototypes and independent tests; choose which ERC-compatible interfaces can be accurately supported.
9. **Fee sponsorship and congestion pricing:** specify sponsor authorizations, caps, reverts, refunds and benchmark weights; keep 100% of fees available to the block author under this revision.
10. **Capacity and settlement:** retain the 1 MiB testnet default; determine production resource limits, app-specific confirmation risk and whether adaptive capacity, channels, rollups or specialized networks warrant research.
11. **Governance process:** publish the JIP template, process and monetary constitution for community review; rehearse compatible and contentious fork scenarios.
12. **SDK boundaries:** finalize the native and chain-neutral interfaces, network/account/asset identifiers, wallet session permissions, supported chain adapters and independent endpoint configuration.
13. **External execution:** prototype EVM conformance and external Sui integration; select signing support and key derivation after compatibility review. Do not assume a local Move runtime is required.
14. **Financial interoperability:** define optional JamAnchor standards, jurisdiction and provider checks, quote and payment status schemas, direct and multi-hop liquidity routing, and accounting and refund policies.
15. **THORChain readiness:** evaluate its technical admission criteria, TSS compatibility, transaction observation, reorg handling, independent implementation and economic feasibility. No commitment to external admission, listing or liquidity.
16. **Bridge and message verification:** identify proof vs attestation models, collateral invariants, external finality, reorg handling, replay protection and contract-local failure recovery before allowing real-value exposure.
17. **Asset objects and resource economics:** verify typed ownership, bounded atomic batch execution, expiry/storage charging and deterministic scheduling; compare optimizations against an independent sequential reference.
18. **Privacy SDK and credential model:** agree on issuer policy, credentials, local encrypted private state, approved predicates, nullifiers, consent, public outputs, proof provider, recovery and revocation. Confirm device resource requirements and safe alternatives.
19. **Midnight integration and native ZK research:** prototype Compact and Midnight.js on an appropriate test environment; decide whether app-side verification, bounded attestation or independent native verifier is justified. Confirm external consensus and trust assumptions before any real-value settlement.
20. **Infrastructure sovereignty:** specify manifest authentication, signed builds, mirror operations, storage availability, network/endpoint choice, public vs private content, retention, recovery and independent community participation.
21. **Polygon and Agglayer:** implement and test Polygon as an independent EVM adapter where useful; evaluate payment-provider compatibility and legal availability; study Agglayer proof/certificate, collateral, withdrawal and finality requirements only as conditional research. Retired zkEVM is excluded as a new deployment target.

## 15. Conclusion

JamaicaChain v2.3 is a proposal to make participation in digital economic infrastructure possible without a privileged owner or initial financial stake. Jamaica's communities can help secure and shape its adoption, while worldwide participation strengthens its resilience. A floating-price, mined JMC, transparent community distribution, self-custodial wallets and voluntary local commerce form the foundation.

JamaicaChain is the independently secured blockchain; JMC is its native economic asset; JamWallet is a self-custodial consumer gateway; Sovereignty is the multichain developer and application ecosystem. Ethereum-compatible contracts, Sui-inspired assets and onboarding, Stellar and XRP Ledger payment concepts, and conditional THORChain or other external integrations expand what participants can do without becoming authorities over the base protocol. International access is an opportunity, not a guarantee of price or liquidity.

V2.3 adopts a broader ambition: people should be able to control their assets, decide what personal information they disclose, verify the software and services they use, and operate independently accessible infrastructure. The local computing and educational mission supports monetary, data and infrastructure sovereignty together. Midnight's programmable confidentiality and Polygon's connected payment architecture expand the range of candidate tools, but neither controls the monetary constitution, native users' keys or consensus.

The test of sovereignty is not whether the network can make its founders wealthy. It is whether people can use it, verify it, build on it and continue operating it when its creators are no longer present.

Built by Jamaicans. Accessible to the world. Governed by no single owner.

---

## References and research notes

Research consulted December 24, 2026. The cited designs and tools are precedents, not evidence that JamaicaChain's implementation has been audited or approved. All JamaicaChain-specific numerical parameters are proposed.

- Historical project: [2024 original whitepaper](https://github.com/xynprize/JamaicaChain/blob/main/docs/original-manifesto/jamaicachain-whitepaper.html), [Genesis manifesto](https://github.com/xynprize/JamaicaChain/blob/main/docs/original-manifesto/genesis-block.md), [November 2026 technical specification](https://github.com/xynprize/JamaicaChain/blob/main/docs/specification/JAMAICACHAIN_Technical_Specification.md), [December 5 Sovereignty concept](https://github.com/xynprize/JamaicaChain/blob/main/docs/sovereignty/Sovereignty_Concept_and_Build_Plan.md).
- [1] RandomX reference implementation, algorithm design, audits, memory requirements and recommended key configuration: https://github.com/tevador/RandomX
- [2] RandomX configuration safety guidelines: https://github.com/tevador/RandomX/blob/master/doc/configuration.md
- [3] Monero technical specifications, 120-second targets, per-block difficulty, mining distribution and tail emission: https://docs.getmonero.org/technical-specs/
- [4] ASERT difficulty specification and reference test vectors: https://reference.cash/protocol/forks/2020-11-15-asert
- [5] Monero mining approaches and P2Pool: https://docs.getmonero.org/interacting/mining/
- [6] Zcash protocol specification, block subsidy and slow-start precedent: https://zips.z.cash/protocol/protocol.pdf
- [7] Polkadot SDK / FRAME, including standalone chain template: https://developers.polkadot.com/parachains/customize-runtime/
- [8] Substrate PoW consensus crate and mining worker: https://docs.rs/sc-consensus-pow/latest/sc_consensus_pow/
- [9] Parity smart-contract runtime documentation: https://paritytech.github.io/parity-docs/polkadot-sdk/customize-runtime/add-smart-contract-functionality/
- [10] Polkadot EVM organization's repository listing, including archived Frontier: https://github.com/polkadot-evm
- Bitcoin developer guide, block validation, accumulated work and coinbase maturity: https://developer.bitcoin.org/devguide/block_chain.html
- [11] Jamaica Information Service, Senate approves VASP law, October 12, 2026: https://jis.gov.jm/senate-approves-law-to-establish-regulatory-framework-for-virtual-assets/
- [12] Jamaica Information Service, VASP licensing regulations affirmed, October 31, 2026: https://jis.gov.jm/virtual-assets-regulations-approved-in-the-senate/
- [13] Bank of Jamaica FinTech Regulatory Sandbox: https://boj.org.jm/core-functions/financial-system/payment-systems/sandbox/
- [14] FATF updated virtual asset guidance (paragraphs 67, 82): https://www.fatf-gafi.org/content/dam/fatf-gafi/guidance/Updated-Guidance-VA-VASP.pdf
- [15] Jamaica Office of the Information Commissioner, data protection standards: https://www.oic.gov.jm/page/data-protection-standards
- [16] W3C Verifiable Credentials Data Model v2.0: https://www.w3.org/TR/vc-data-model-2.0/
- [17] Stripe Crypto Onramp: https://stripe.com/crypto-onramp
- [18] Stripe restricted businesses: https://stripe.com/legal/restricted-businesses

### Cross-network sources added in v2.1

- [19] Ethereum Virtual Machine: https://ethereum.org/developers/docs/evm/
- [20] Ethereum token standards and ERC-20: https://ethereum.org/developers/docs/standards/tokens/ and https://ethereum.org/developers/docs/standards/tokens/erc-20/
- [21] ERC-721: https://ethereum.org/developers/docs/standards/tokens/erc-721/
- [22] ERC-1155: https://ethereum.org/developers/docs/standards/tokens/erc-1155/
- [23] EIP-1559 fee market: https://eips.ethereum.org/EIPS/eip-1559
- [24] Optimistic rollups: https://ethereum.org/developers/docs/scaling/optimistic-rollups/
- [25] Zero-knowledge rollups: https://ethereum.org/developers/docs/scaling/zk-rollups/
- [26] ERC-4337 account abstraction and paymasters: https://eips.ethereum.org/EIPS/eip-4337
- [26a] EIP-712 typed structured data signing: https://eips.ethereum.org/EIPS/eip-712
- [27] Ethereum governance and the Merge: https://ethereum.org/governance/ and https://ethereum.org/roadmap/merge/
- [28] Bitcoin improvement proposal process and SegWit: https://github.com/bitcoin/bips/blob/master/bip-0003.md and https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki
- [29] Bitcoin Cash upgrade history: https://bitcoincash.org/en/upgrade-history/
- [30] Avalanche independent L1 architecture: https://build.avax.network/academy/avalanche-l1/avalanche-fundamentals/03-multi-chain-architecture-intro/03-L1
- [31] Avalanche consensus: https://build.avax.network/docs/primary-network/avalanche-consensus
- [32] TRON resource model and TRC-20: https://developers.tron.network/docs/resource-model and https://developers.tron.network/docs/trc20
- [33] TRON consensus: https://developers.tron.network/docs/concensus
- [34] Cardano design rationale: https://docs.cardano.org/about-cardano/evolution/cardano-design-rationale
- [35] Cardano extended UTXO: https://docs.cardano.org/learn/eutxo-explainer/
- [36] Cardano governance: https://docs.cardano.org/about-cardano/governance-overview
- [37] Cardano hard-fork combinator: https://docs.cardano.org/about-cardano/evolution/about-hard-forks
- [38] Bitcoin Cash 2024 upgrade specification and adaptive block limit: https://upgradespecs.bitcoincashnode.org/2024-05-15-upgrade/
- [39] Bitcoin Cash Node 27.0.0 release notes: https://docs.bitcoincashnode.org/doc/release-notes/release-notes-27.0.0/
- [40] Lightning Network overview: https://docs.lightning.engineering/the-lightning-network/overview
- [41] Ethereum smart contract upgrade patterns and trade-offs: https://ethereum.org/developers/docs/smart-contracts/upgrading/
- [42] Ethereum DAO fork specification and governance precedent: https://eips.ethereum.org/EIPS/eip-779 and https://ethereum.org/governance/
- [43] Ethereum maximal extractable value: https://ethereum.org/developers/docs/mev/

### Cross-network and interoperability sources added in v2.2

Polkadot, FRAME and execution:
- [44] Polkadot SDK and standalone template (including template runtime and pluggable consensus): https://github.com/paritytech/polkadot-sdk and https://github.com/paritytech/polkadot-sdk-solochain-template and https://github.com/paritytech/polkadot-sdk-solochain-template/blob/master/runtime/src/lib.rs
- [45] Polkadot relay-chain shared security and parachain architecture: https://polkadot.com/whitepaper/
- [46] FRAME runtime/pallet testing and Polkadot OpenGov conviction voting: https://docs.polkadot.com/parachains/customize-runtime/pallet-development/pallet-testing/ and https://polkadot.com/opengov/
- [47] Cross-Consensus Message Format (XCM), format versus transport: https://paritytech.github.io/xcm-docs/overview/format.html
- [48] Parity pallet-revive, REVM, PolkaVM and Ethereum JSON-RPC adapter: https://docs.parity.io/polkadot-sdk/customize-runtime/add-smart-contract-functionality/ and https://docs.parity.io/polkadot-sdk/customize-runtime/add-pallet-revive/

Stellar and XRP Ledger:
- [49] Stellar anchors and SEP interfaces, including fiat rails and hosted onboarding: https://developers.stellar.org/docs/learn/fundamentals/anchors and https://developers.stellar.org/docs/platforms/anchor-platform
- [50] Stellar asset issuer controls and limits: https://developers.stellar.org/docs/tokens/control-asset-access
- [51] Stellar path payments: https://developers.stellar.org/docs/build/guides/transactions/path-payments
- [52] XRP Ledger cross-currency payments and auto-bridging: https://xrpl.org/docs/concepts/payment-types/cross-currency-payments and https://xrpl.org/docs/concepts/tokens/decentralized-exchange/autobridging
- [53] XRP Ledger order-book and AMM liquidity: https://xrpl.org/docs/concepts/tokens/decentralized-exchange/automated-market-makers
- [54] Stellar claimable balances and sponsored reserves: https://developers.stellar.org/docs/build/guides/transactions/claimable-balances and https://developers.stellar.org/docs/build/guides/transactions/sponsored-reserves

Sui and wallet/application interoperability:
- [55] Sui object model and ownership: https://docs.sui.io/develop/objects and https://www.docs.sui.io/develop/sui-architecture/object-model
- [56] Sui programmable transaction blocks: https://docs.sui.io/develop/transactions/ptbs/prog-txn-blocks
- [57] Sui consensus and parallel execution: https://docs.sui.io/develop/sui-architecture/consensus
- [58] Sui storage and tokenomics: https://docs.sui.io/develop/sui-architecture/sui-storage and https://docs.sui.io/develop/sui-architecture/tokenomics-overview
- [59] Sui transfer policies and Kiosk asset trading: https://docs.sui.io/references/framework/sui_sui/transfer_policy and https://docs.sui.io/references/framework/sui_sui/kiosk
- [60] Sui native sponsored transactions: https://docs.sui.io/develop/transaction-payment/sponsor-txn
- [61] Sui Move packages and publishing: https://docs.sui.io/develop/write-move/package-overview and https://docs.sui.io/develop/publish-upgrade-packages
- [62] Ethereum EIP-1193 wallet provider API: https://eips.ethereum.org/EIPS/eip-1193
- [63] Sui Wallet Standard: https://docs.sui.io/onchain-finance/asset-custody/wallets/wallet-standard
- [64] CAIP-2 chain and CAIP-10 account identifiers: https://standards.chainagnostic.org/CAIPs/caip-2 and https://standards.chainagnostic.org/CAIPs/caip-10
- [65] Sui supported client APIs and JSON-RPC migration: https://docs.sui.io/references/sui-api
- [66] Sui zkLogin and developer onboarding: https://docs.sui.io/sui-stack/zklogin-integration/ and https://docs.sui.io/references/sui-developer-stack

Native liquidity and cross-network security:
- [67] THORChain overview, native-to-native swaps and RUNE: https://blog.thorchain.org/what-is-thorchain-an-overview and https://thorchain.org/rune/
- [68] THORChain chain clients, including dedicated XRP logic: https://dev.thorchain.org/chain-clients/ and https://dev.thorchain.org/chain-clients/standalone.html
- [69] Bifrost architecture and threshold signature scheme: https://dev.thorchain.org/bifrost/how-bifrost-works.html and https://dev.thorchain.org/bifrost/tss.html
- [70] THORChain swap quote, timing and streaming execution: https://dev.thorchain.org/swap-guide/quickstart-guide.html and https://dev.thorchain.org/concepts/delays.html and https://dev.thorchain.org/swap-guide/streaming-swaps.html
- [71] THORChain new-chain evaluation, approval and implementation: https://dev.thorchain.org/new-chains/evaluating-new-chains.html and https://dev.thorchain.org/new-chains/new-chain-process.html and https://dev.thorchain.org/new-chains/implementation-guide.html
- [72] Bridge mechanics and risks: https://ethereum.org/developers/docs/bridges/ and https://docs.sui.io/onchain-finance/fungible-tokens/sui-bridging

Additional economic and consensus distinctions:
- [73] Stellar native XLM supply history and native-asset role: https://stellar.org/learn/lumens and https://developers.stellar.org/docs/learn/fundamentals/lumens
- [74] XRP Ledger consensus and validator trust lists: https://xrpl.org/docs/concepts/consensus-protocol/consensus-principles-and-rules and https://xrpl.org/es-es/docs/concepts/consensus-protocol/unl
- [75] Sui execution and consensus comparison: https://docs.sui.io/getting-started/sui-for-ethereum
- [76] Stellar issuer-specific clawback: https://developers.stellar.org/docs/build/guides/transactions/clawbacks

### Data sovereignty, decentralized web and Polygon sources added in v2.3

Midnight identity, economics, architecture and community:
- [77] Midnight project provenance and fourth-generation positioning: https://midnight.network/about and https://midnight.foundation/
- [78] Midnight NIGHT token, economics and declared supply: https://midnight.network/night and https://midnight.network/blog/the-tokenomics-powering-midnight-network
- [79] DUST architecture and fee capacity: https://docs.midnight.network/concepts/dust-architecture and https://docs.midnight.network/guides/manage-dust
- [80] Yaad Labs and Midnight developer outreach in Jamaica: https://made-in.dev/blog/midnight-network-and-yaad-labs-bring-blockchain-privacy-innovation-to-jamaica and https://made-in.dev/events/midnight-jamaica-watch-party
- [81] Jamaican Web3 studio and local community event: https://made-in.dev/%40yaad-labs-ltd and https://luma.com/n2o13jer
- [82] Midnight privacy fundamentals, public/private state and Kachina model: https://docs.midnight.network/what-is-midnight and https://docs.midnight.network/concepts/kachina and https://midnight.network/faq
- [83] Compact privacy-oriented contracts and explicit disclosure: https://docs.midnight.network/guides/build-a-private-smart-contract and https://docs.midnight.network/compact/reference/explicit-disclosure
- [84] Midnight.js TypeScript provider model and developer setup: https://docs.midnight.network/api-reference/midnight-js and https://docs.midnight.network/getting-started
- [85] Midnight consensus architecture and permissioned production status: https://docs.midnight.network/concepts/network-architecture/consensus and https://docs.midnight.network/nodes
- [86] Mainnet dates and permissionless contract deployment: https://midnight.network/overview and https://midnight.network/blog/state-of-the-network-september-2026 and https://midnight.network/blog/first-year-of-night-from-launch-to-live-network
- [87] Midnight local proof server and treatment of sensitive inputs: https://docs.midnight.network/guides/run-proof-server

Polygon and conditional interoperability:
- [88] Polygon Chain overview and consensus/execution architecture: https://docs.polygon.technology/pos/overview and https://docs.polygon.technology/pos/architecture/overview
- [89] Polygon native POL and MATIC migration: https://docs.polygon.technology/pos/concepts/tokens/matic
- [90] Polygon Open Money Stack (payments and routing): https://docs.polygon.technology/oms/overview
- [91] Polygon zkEVM Mainnet Beta sunset, official recovery notice: https://polygon.technology/polygon-zkevm
- [92] Polygon Agglayer interoperability overview and supported-chain distinction: https://docs.polygon.technology/interoperability/agglayer and https://docs.polygon.technology/interoperability/agglayer/supported-chains
- [93] Agglayer pessimistic proof accounting: https://docs.polygon.technology/interoperability/agglayer/core-concepts/pessimistic-proof/architecture
- [94] Polygon Chain Development Kit and deployment mode reference: https://docs.polygon.technology/chain-development/cdk/index and https://docs.polygon.technology/chain-development/cdk/cdk-opgeth/architecture

Real-world data application and web infrastructure:
- [95] Monument Bank, November 17, 2026, tokenized savings announcement (bank's official explanation of records and deposits): https://www.monument.co/blog/monument-launches-tokenised-savings
- [96] IPFS protocol and content-addressed identifiers: https://docs.ipfs.tech/concepts/what-is-ipfs/ and https://docs.ipfs.tech/concepts/content-addressing/
- [97] IPFS pinning, replication and persistence limitations: https://docs.ipfs.tech/concepts/persistence/ and https://docs.ipfs.tech/quickstart/pin/
- [98] IPFS privacy and encryption, public network metadata: https://docs.ipfs.tech/concepts/privacy-and-encryption/
