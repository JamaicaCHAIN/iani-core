# Sovereignty and JamaicaChain
## Initial development specification and engineering roadmap

**Version:** 0.1.0 | **Date:** December 24, 2026 | **Status:** Proposed engineering plan  
**Baseline:** JamaicaChain v2.3 Whitepaper Draft. This document operationalizes its design without modifying the whitepaper.  
**Planning assumption:** Five core contributors, working toward a twelve-week integrated prototype; all dates are relative to kickoff, not launch commitments.

## 1. Executive decision

Build Sovereignty as a chain-independent application ecosystem, with Midnight as its first privacy-enabled execution environment. In parallel, build JamaicaChain as a separate, CPU-oriented proof-of-work L1 with native JMC settlement. Neither project's early engineering progress should depend on the other being production-ready.

Sovereignty is the product and application ecosystem; JamaicaChain is the independent public settlement network; JamWallet is the user interface and signing layer. Midnight is an external execution and privacy network, not an authority over JamaicaChain. Its consensus, fees, dependencies and governance remain separate. A Sovereignty application may use either or both networks, according to what the application needs.

The first demonstrable product is a privacy-preserving workshop credential application using synthetic data on Midnight, accompanied by a working independent JamaicaChain devnet that can mine, validate, transfer and inspect native test coins. The final prototype connects them through a narrowly scoped, clearly labelled test attestation. It does not launch a token, exchange, regulated payment service or production bridge.

### Design principles

1. **Independence:** JamaicaChain consensus has no Midnight, founder-operated server, fiat reserve, KYC database or external chain dependency.
2. **Privacy by design:** Keep sensitive attributes off public ledgers. Prove only necessary predicates, such as workshop eligibility or credential possession.
3. **Open participation:** Anyone can verify and mine; invest in Jamaican infrastructure, skills and community-operated nodes without enforcement of geography at consensus level.
4. **Self-custody:** Users control signing keys. A wallet provider cannot move assets without valid authorization.
5. **Interoperability by explicit trust:** Every adapter specifies network identity, verification method, finality, fees and failure behavior. No bridge is trusted just because it connects two blockchains.
6. **Fair launch:** No premine or founder subsidy, no stake prerequisite, no hidden runtime administrator, no mandatory protocol treasury cut.
7. **Responsible experimentation:** Test assets have no promised value. No real-money sale, real identity collection or public production deployment until applicable reviews and security gates are passed.

## 2. Architecture

```mermaid
flowchart TD
  U[User / merchant / developer] --> W[JamWallet and Sovereignty applications]
  W --> SDK[Chain-neutral Sovereignty SDK]
  SDK --> MA[Midnight adapter]
  SDK --> JA[JamaicaChain native adapter]
  MA --> M[Midnight contract and proof infrastructure]
  JA --> J[JamaicaChain PoW nodes]
  M -. test-only scoped attestation .-> C[Eligibility service / campaign coordinator]
  C --> W
  J --> E[Explorer and independently operated indexers]
  W --> P[Content addressing / independent front-end mirrors]
  SDK -. future network adapters .-> X[Ethereum / Sui / other networks]
```

| Layer | Initial implementation | Trust boundary |
|---|---|---|
| Sovereignty web app | TypeScript, React, accessible PWA | UI cannot alter ledger rules; verify release |
| JamWallet | Native test-key signing and Midnight wallet connector | Secrets remain local; no bundled seed transmission |
| Sovereignty SDK | TypeScript contracts, network registry, adapters, typed errors | Every network capability is explicit |
| Midnight privacy | Compact contracts, supported Midnight.js tooling, local prover initially | Trust Midnight's own consensus and contract correctness |
| JamaicaChain protocol | Rust, evaluated Polkadot SDK standalone tooling, FRAME, RandomX, ASERT | Independently validate rules and cumulative work |
| Explorer | Lightweight indexer plus API and web UI | Indexer is a convenience, not consensus |
| Data/content | Public content-addressed builds, local private inputs | CID proves content integrity, not publisher legitimacy or privacy |
| Integration | Signed test-only eligibility attestation | Coordinator is trusted for this test, not a trustless bridge |
| Future providers | External adapters for registered/authorized services as applicable | Providers own their own operational, regulatory and counterparty risks |

**Front end vs decentralized internet:** A Midnight contract can verify private application state transitions, but it does not automatically host websites, files, DNS or application APIs. Initially ship ordinary static hosting plus signed, content-addressed public assets and independent mirrors. Keep access through conventional HTTPS even if a decentralized mirror is unavailable. Never put private documents on public IPFS; a CID is not an access-control mechanism. Support verifiable releases and offline/local use where feasible, then research decentralized storage, naming, discovery and availability separately.

### Network identities and trust

Develop against distinct configured chain identities, using genesis hash or canonical chain identifiers where appropriate. Reject wrong-network signatures and asset collisions. Use CAIP-2/CAIP-10 concepts for cross-chain identifiers, defining a native namespace only through the proper specification process. Never identify an asset only by the string JMC. Native JMC exists on JamaicaChain; no wrapped, bridged or Midnight-issued representation is in the MVP.

## 3. Repository and developer workflow

The existing public xynprize/JamaicaChain repository is the starting reference. The following layout is proposed, not a statement about its verified current contents. Do not overwrite existing files until contributors inspect the repository and agree on migration.

```text
xynprize/JamaicaChain
  node/                 networking, import, mining and RPC
  runtime/              deterministic FRAME state transitions
  pallets/
    rewards/             emissions and immature outputs/balances
  consensus/
    randomx/             reviewed implementation wrapper
    asert/               integer-only difficulty
  primitives/           types and canonical consensus encodings
  chain-specs/          explicit lab and public-testnet profiles
  tools/                CLI, benchmark, independent reference verifier
  tests/                vectors, reorgs, fuzzing, multi-node scenarios
  docs/                 protocol specification, ADRs, JIPs, runbooks

xynprize/Sovereignty (proposed new repository)
  apps/
    web/                 ecosystem and Discover shell
    jamwallet/           wallet interface, signing permissions
    explorer/            native chain explorer
  packages/
    sdk/                 chain-independent interfaces
    adapter-midnight/    wallet, contract and proof interactions
    adapter-jamaica/     RPC, signing, block and balance verification
    credentials/         shared synthetic credential schemas
    ui/                  accessible reusable components
  contracts/
    midnight/            Compact MVP; tests and deployment scripts
  services/
    indexer/             read-only native event indexer
    campaign/            test-only attestation and funded faucet
  infra/                 local containers, test manifests, monitoring
  docs/                  API contracts, threat models and ADRs
```

Use Rust stable/toolchain pinned to the chosen compatible SDK revision; Cargo.lock; TypeScript, pnpm lockfile and a pinned Node LTS compatible with Midnight's current release matrix; versioned schemas; reproducible builds where practical. Select matching Compact compiler, Midnight.js, wallet connector, node environment and proof-server versions from current official compatibility documentation rather than mixing arbitrary latest versions. No production node relies on a developer's personal cloud account.

GitHub rules: protected main, pull requests, required CI, CODEOWNERS for consensus/keys, two human reviews for protocol-critical changes, no force pushes, dependency scanning, secret scanning, release hashes, explicit changelog and security disclosure process. Maintain public issues, architecture decision records (ADRs) and JamaicaChain Improvement Proposals (JIPs). Security reports may begin privately; fixes and advisories become public responsibly.

## 4. Track A: Sovereignty on Midnight

**Goal:** Deliver a real privacy-oriented dApp without collecting personal information or waiting for JamaicaChain.

### A1. MVP use case: community technology workshop credential

A fictional workshop issues synthetic credentials to test participants. A participant proves eligibility to access a digital benefit, without exposing the private attributes used to establish eligibility. This is an educational prototype, not a government identity or KYC service.

Example private inputs: randomly generated participant secret, fictional enrollment credential and private eligibility attributes. Public inputs: issuer public key or authorized issuer commitment, campaign identifier, accepted eligibility rule version, recipient binding where needed, one-use nullifier and proof result. Do not publish names, addresses, device locations, dates of birth or government identifiers. A commitment whose inputs are easily guessable is not automatically private.

### A2. Contract and UI

Start from Midnight's official hello-world/browser dApp examples. Reproduce the supported local workflow first. Implement a minimal Compact contract with explicit state: issuer authorization, eligibility rule version, campaign status, previously used nullifiers. Use official primitives and established proof patterns; do not invent cryptography. Confirm the exact contract design against supported Compact features.

- Issue a synthetic credential locally from a test issuer; store the private witness in user-controlled storage.
- Connect supported wallet through the official connector; verify chain/environment identity.
- Generate proof using supported local/isolated proof tooling; determine data sent to any remote prover before using it.
- Submit proof-backed interaction; display pending, confirmed, failed and expired states.
- Enforce one use per campaign with a scoped nullifier, and bind the claim to the intended recipient where the use case requires it.
- Show user what is public, what remains private, and which service processes data.
- Add issuer rotation/revocation policy only after threat modelling; no silently privileged issuer that can edit users' balances.
- Supply a local resettable test environment, seed/test fixtures (not real seed phrases) and deployment scripts for the supported non-production Midnight environment.

Acceptance:
- Valid synthetic participant can claim; invalid input and unauthorized issuer are rejected.
- Same campaign credential cannot claim twice; different campaigns are unlinkable by design where possible.
- Recipient substitution and proof replay fail according to the defined scope.
- No raw private credential fields in public transactions, logs, analytics, URLs, crash reports or indexers.
- UI distinguishes proof generation, submission and observed confirmation.
- Demonstrate failure/retry, disconnected wallet, wrong network and unavailable proof service.
- Document actual privacy leakage (public state changes, IP/RPC metadata, correlation from repeating accounts). Selective disclosure does not imply anonymity.

### A3. Developer deliverables

Compact source and compiled artifact hashes, audited test fixture generation, browser application, adapter tests, a short demo guide, privacy data-flow inventory, deployment and recovery runbook. A demo is complete only if another contributor can reproduce it from documented steps and independent wallet credentials.

## 5. Track B: JamaicaChain L1

**Goal:** Build a minimal independent PoW chain implementing v2.3's candidate monetary policy, with independently verifiable blocks and transactions. Do not simply leave the authority-based consensus from a template in place.

### B1. Default protocol constants

These are engineering candidates from the whitepaper, not production parameters approved for mainnet.

| Parameter | Initial specification |
|---|---|
| Consensus | Nakamoto-style PoW, greatest cumulative valid work |
| Hash | RandomX reference implementation, pinned and reviewed |
| Block interval | 120 seconds expected |
| Retarget | ASERT-family per-block integer retarget, 12-hour first candidate |
| Timestamp | Median of previous 11 blocks and bounded future drift; settle drift rule in ADR |
| RandomX dataset key | Chain-derived; test 2,048-block rotation and 64-block delay |
| Unit | 1 JMC = 100,000,000 atomic units |
| Genesis | 0 spendable JMC |
| Ceiling | 1,000,000,000 JMC |
| Full-rate subsidy | 250 JMC |
| Slow start | 43,200 mined blocks |
| Halving | 2,000,000 mined blocks |
| Scheduled total | 994,600,124.69979200 JMC |
| Maturity | 100 subsequent valid blocks |
| Fees | 100% to valid block author; benchmarked resource charges |
| Empty/reward-only block | Valid |
| Block limits | Initial 1 MiB payload and independent execution-weight bound |
| Admin | No founder mint, mandatory treasury, unilateral seizure or set-code privilege |
| Finality | Probabilistic; observed confirmations do not guarantee irreversibility |

Consensus encoding is frozen by an ADR plus golden vectors. The exact header/seal fields, serialization, hash interpretation, target bounds, work calculation, timestamp semantics, reward placement and chain-spec network IDs must be settled before implementation. Hash the consensus-committed block header and canonical nonce under the expected RandomX key, with explicit domain/network separation. Do not use floating point for target, issuance or work. Treat the first block, overflow, reorg across key rotation, invalid target and genesis edge cases explicitly. Tie-break equal work deterministically as specified, without claiming deterministic finality.

### B2. Monetary reference

For mined height h >= 1, B = 25,000,000,000 atomic units, R = 43,200 and E = 2,000,000:

```text
epoch = floor((h - 1) / E)
scheduled = B >> epoch        (zero if shift exceeds supported width)
subsidy = floor(scheduled * h / R) if h <= R else scheduled
genesis subsidy = 0
```

First reward: 578,703 atomic units (0.00578703 JMC). Second: 1,157,407 atomic units (0.01157407 JMC). At height 43,200, full subsidy is 250 JMC; at height 2,000,001, 125 JMC. Assert bounds using checked wide integer arithmetic and a slow reference model. The ceiling is not the attainable total; no admin can mint the difference. Fees transfer existing currency, not new issuance.

A block produced without pending user transactions is still a valid block if it passes consensus. No transaction spam, founder-funded artificial price or mandatory preallocation is needed to stimulate production. Low initial difficulty calibrated on public data permits early experimental blocks; no algorithm creates blocks if nobody mines. Test early network pauses and hash shocks. No guarantee of profitability or equality between CPUs.

### B3. Client and runtime implementation

1. Pin a Polkadot SDK revision and boot its standalone template only as a scaffold. Inventory default pallets, calls, session/authority logic and privileged access. Remove Aura, GRANDPA and Sudo from the usable PoW configuration; audit all root and upgrade origins rather than merely removing a UI.
2. Prototype sc-consensus-pow or a reviewed equivalent import pipeline: header checks, parent lookup, target derivation, RandomX seal verification, cumulative work, fork selection and reorg state transitions. Confirm compatibility with the pinned SDK; use no separate stake-selected finality gadget.
3. Integrate RandomX through a small audited Rust/native wrapper. Separate full-memory mining from light-mode verification where appropriate. Compare outputs against reference vectors; benchmark x86 and ARM. Prevent untrusted peer messages from forcing unbounded allocations or expensive checks.
4. Build integer ASERT reference vectors and simulations: compare 6/12/24/48-hour half-lives, 0.1x to 10x hashrate shifts, timestamp abuse, key rotation, outages and partitions. Initial target and future-time drift are unresolved until testing.
5. Implement native accounts, signatures using established SDK cryptography, chain-bound transaction signing, nonce and expiry, balances, transfers, fees and author rewards. Reorgs must reverse rewards and immature balances safely. Enforce fee affordability and no invalid balance transitions.
6. Implement a CLI miner and full node. Mining can run on the same process or separate worker; all independently validating nodes reject invalid work and state. A passive full node verifies rules but contributes no hashpower. Mine only on user-authorized devices, with configurable thread/temperature controls.
7. Implement peers, discovery, bootnodes, persistent state, RPC allowlist and bounded transaction pool. Independent bootnodes and manual peers avoid a sole founder-controlled entry point. Do not expose unsafe administrative RPCs to the internet.
8. Defer general smart contracts until base stability; evaluate pallet-revive/REVM in a separate sandbox, not a dependency of this MVP. Tokenized assets and atomic voucher redemption follow explicit specification and audit.

### B4. Development profiles

| Profile | Purpose | Rules |
|---|---|---|
| Unit/mock | Fast deterministic tests | Mock proof backend explicitly impossible to use on public profile |
| Local lab | Real RandomX and multi-node mining | Lower calibrated work, visibly valueless; optional faster timing separate from canonical config |
| Canonical test profile | v2.3 parameters and zero genesis | Full validation and real maturity; resettable test genesis |
| Public testnet | Long-running independent participation | Pinned parameters, distinct genesis, published binaries, no market value |
| Mainnet | Not part of this roadmap | Separate fair-launch announcement and gated approval |

Any deliberately accelerated lab maturity or emission rule must use a separate chain ID and be labelled; test canonical parameters with deterministic replay at full heights even when labs are accelerated. Avoid reusing keys or signed transactions across networks.

### B5. Native interfaces and acceptance

Expose read endpoints for chain identity/genesis, best header, cumulative valid work, block by hash/height, transaction status, balances (available/immature), fee estimate, metadata and peer health. Submit signed native transfer and return transaction hash; client tracks inclusion and confirmations, including a reorg back to pending or dropped. Map to actual supported RPC methods after the pinned client is selected; define stable SDK methods rather than assuming RPC method strings.

Verify with at least three nodes and two miners across separate processes. Acceptance requires invalid work, invalid timestamps, inflated rewards, incorrect fees and overspend to be rejected; independent verification agrees with the primary client; longest-by-block-count loses if lower cumulative valid work; a forced fork correctly rolls back transactions and rewards; supply invariants hold across all tested heights and reorgs. Test empty blocks, maturity, fee handling, replay, peer isolation, sync from genesis and crash recovery. Ship golden vectors and no private premined balance.

## 6. Track C: JamWallet, SDK and ecosystem integration

### C1. Application shell

JamWallet is a multi-network, self-custodial wallet experience, not a custodial exchange. The first version has separate network/account views, clearly identified test assets, receive QR, signed native send, fee preview, explorer links, transaction history and connection permissions. Use external compatible Midnight wallets through their supported connector rather than rebuilding their cryptography in the first sprint. Native keys stay in local secure storage appropriate to the platform; no production key vault until key-management review, backup/recovery testing and external audit. Never transmit a seed phrase to a backend or log private signing data.

Sovereignty Discover is an opt-in application directory and a future location-based discovery experience. For the first release, allow users to see fictional workshop campaigns, demo merchants, and local test activities. Use synthetic locations and user-entered areas. Do not collect continuous GPS, particularly from children. Later, design proximity verification, consent, fraud resistance and location retention separately. Never display node operators' home coordinates or use IP geolocation to determine who is permitted to mine.

### C2. SDK contracts

```ts
type NetworkId = string;
type Account = { network: NetworkId; address: string };
type Asset = { network: NetworkId; identifier: string; decimals: number };
type AtomicAmount = string; // decimal integer, never JS floating point

interface NetworkAdapter {
  readonly id: NetworkId;
  capabilities(): Promise<Capabilities>;
  connect(): Promise<Account[]>;
  getBalance(account: Account, asset: Asset): Promise<Balance>;
  estimateTransfer(request: TransferRequest): Promise<FeeQuote>;
  requestSignature(intent: SigningIntent): Promise<SignedPayload>;
  submit(payload: SignedPayload): Promise<Submission>;
  transactionStatus(id: string): Promise<TransactionStatus>;
  disconnect(): Promise<void>;
}
```

This is an illustrative interface, not finalized production TypeScript. Define complementary privacy adapter capabilities (credential proof generation and private contract calls), network-specific signing payloads, canonical message schemas and explicit unsupported-capability errors. Do not force Midnight's private state into a public-balance interface. Every fee quote contains chain ID, asset, max fee and expiry. Every signature describes scope and recipient, where applicable. Wallet authentication uses a one-time origin-bound challenge, intended audience, expiry, nonce, network ID and verified signature; it is not proof of real-world identity. Do not treat a wallet connection as unlimited spending permission.

Use deterministic fixtures for adapter conformance. If a provider is unavailable, show unavailable data rather than a false zero. Compare RPC results to an independent endpoint or validated header/state proof when available; disclose server trust before independent proof verification is implemented.

### C3. First cross-network demonstration: workshop reward

1. The workshop operator acquires valueless test JMC through ordinary devnet mining. It waits for maturity before funding a campaign wallet. No additional mint mechanism is used.
2. Participant proves synthetic credential eligibility on Midnight. The test contract enforces its campaign nullifier.
3. A local coordinator checks the configured Midnight test environment, observed confirmation, campaign and recipient binding. Its attestation states the verification level and signer's identity. This coordinator is trusted and may fail or misbehave; it is not cryptographic cross-chain verification.
4. The campaign service validates the signature, checks expiry and one-use claim record, applies a budget reservation and submits a native transfer from its previously funded test wallet. The private participant witness never enters JamaicaChain.
5. JamWallet displays source interaction ID, native transaction hash, amount and native confirmation status. It clearly marks the attestation as a lab mechanism.
6. On source or destination reorg, pause reconciliation and follow the documented handling policy. Never claim automatic atomic settlement across chains.

Illustrative signed authorization fields:

```json
{
  "schema": "sovereignty.lab.campaign-claim.v1",
  "sourceNetwork": "configured-midnight-test-id",
  "destinationNetwork": "configured-jamaica-genesis-id",
  "campaignId": "workshop-demo-001",
  "claimId": "unique-domain-separated-nullifier",
  "recipient": "native-test-address",
  "amountAtomic": "100000",
  "sourceEvidenceRef": "public-test-confirmation-reference",
  "verification": "trusted-lab-coordinator",
  "expiresAt": "demo-expiry-time",
  "signerKeyId": "lab-campaign-coordinator-v1"
}
```

Sign an explicitly canonical encoding; never rely on arbitrary JSON object order. Bind the claim to its destination/account/network and amount. Enforce durable unique claim IDs, transactional budget reservation, idempotent submission and post-confirmation reconciliation. Handle retries without double payment. A compromised coordinator can spend the limited lab campaign budget through the operator's service until disabled; it cannot mint JMC or modify the native ledger rules.

No real funds, identity info or sensitive proofs are used. To replace trusted attestations with a production mechanism, independently specify source consensus/finality verification, proof format, updates, challenge/expiry rules, reorg risk, replay prevention, destination acceptance and audits. Relays transport messages; they do not automatically verify them. Avoid any production custody bridge until the threat model and cross-chain verification assumptions are approved.

## 7. Track D: independent deployments, explorer and public developer experience

- Build a simple explorer for header hash, parent hash, height, target, observed timestamp, cumulative work, author, transaction status, actual fee and subsidy. Display reorgs and unconfirmed transactions honestly. The indexer supports rollback by parent hash and rescan from genesis. Indexes cannot define the authoritative balance.
- Publish local development commands and verified build hashes. A new operator should reproduce a lab and connect to peers without asking the founding team for credentials.
- Run separate bootnode, RPC and mirror instances where practical. Publish manual peer configuration. Design for service interruption rather than centralized failover keys.
- Store non-sensitive release bundles on ordinary HTTPS and a content-addressed mirror; sign manifests and verify downloads. No private witnesses, keys, KYC artifacts or participant location history on public storage.
- Provide developer example apps, error catalog, versioned schemas, sample transactions and an API guide. Use structured logs with redaction, bounded metrics and health probes.
- Document node hardware benchmarks: desktop CPUs including older machines, ARM devices, mining vs validation RAM, bandwidth, storage, power and thermal costs. Do not claim RandomX guarantees equal earnings.
- Build community workshops around voluntarily operated nodes, basic computing education and safe networking. Later offer supported community hardware through grants and transparent donations. No covert mining on school, business or personal computers.

## 8. Initial engineering roadmap

Time estimates assume five active contributors and access to compatible hardware/tooling. Significant consensus and proof integration uncertainties may extend the schedule. Do not relax security criteria to meet a target date.

| Phase | Target | Midnight / Sovereignty | JamaicaChain L1 | Exit deliverable |
|---|---|---|---|---|
| S0: foundation | Week 1 | SDK skeleton; official example; privacy threat model | SDK scaffold; runtime privilege audit; parameter ADRs | Both examples boot; CI; documented unknowns |
| S1: cores | Weeks 2-3 | Synthetic credential and Compact contract tests; local prover | PoW header/import design; RandomX and ASERT reference vectors; genesis | Proof test passes; two clients agree on valid/invalid work |
| S2: first demos | Weeks 4-5 | Browser credential app + wallet connector; nullifier tests | Three-node PoW lab; verified reward-only blocks; fork-choice tests | Independent Midnight and PoW demonstrations |
| S3: native UX | Weeks 6-7 | JamWallet network registry and native adapter | Transfers, maturity, fee logic, signed transactions, explorer/indexer | Test JMC mined, matured, sent and independently inspected |
| S4: connection | Weeks 8-9 | Test campaign authorization; recipient and replay checks | Campaign wallet funded from mined test coins; reconciliation | End-to-end synthetic eligibility and native test reward |
| S5: integrated hardening | Weeks 10-12 | Failure states, privacy review, mirrors, docs | Reorg/load/restart tests, independent builds, hardware measurements | Publicly reproducible demo, tagged release, audit-gap report |

### What the twelfth-week demo looks like

- Alice connects JamWallet to a supported Midnight test environment and proves possession of a fictional workshop credential.
- The proof claim reveals only the required public state and permitted metadata. Alice's private witness stays outside JamaicaChain.
- A clearly identified test coordinator authorizes the native campaign payout.
- Alice receives a small amount of previously mined, valueless test JMC. A second claim is rejected.
- Alice transfers test JMC to Bob. Bob independently verifies the block hash and confirmations from a native node.
- Disconnect the coordinator and Midnight: native mining, validation and transfers continue.
- Disconnect a founder-operated RPC: independent clients still have access to the native network.
- Demonstrate invalid reward rejection, reorganization reporting, privacy bounds and budget limits.

This is an integrated devnet demonstration, not a mainnet readiness certificate.

### Longer-term phases beyond the first twelve weeks

| Phase | Priority deliverables | Advancement gate |
|---|---|---|
| P1: public testnet | Stable native consensus, release verification, independent operators, network monitoring, community onboarding | At least 60 days observed operation and 30 days without unresolved critical failures, plus the other gates below |
| P2: programmable commerce | Asset issuance sandbox, transferable voucher model, issuer-controlled inventory rules, atomic redemption and burn of voucher units, fee/reactive UX | Independent audit, reference state-machine tests and merchant reconciliation |
| P3: privacy interoperability | Production-grade verification design or explicitly bounded service model; credentials, disclosures, selective access and secure app tooling | Peer review and external security audit; no production bridge by default |
| P4: developer ecosystem | SDK extensions, dApp registry, ScholarCal agent authorization/contract research, content addressing, decentralized hosting experiments | Verified app builds, domain-bound authentication, dependency and key-management review |
| P5: authorized commercial services | Optional separate fiat exchange/anchors, remittance and merchant payment, regulated onboarding as applicable | Written legal/regulatory review, fraud/AML/KYC controls as applicable, licensed/approved partners where required, reserves and accounting review |
| P6: fair-launch candidate | Monetary constitution, final parameters, reproducible genesis, broad miner notice, public launch materials | Independent go/no-go review, audits, community access, readiness and applicable review completed |

Later integration research includes Ethereum and Polygon (contract compatibility and tooling), Sui (object/asset patterns), Stellar and XRP Ledger (cross-border payment routes), THORChain (swap and liquidity models), and other chains through optional adapters. No chain is assumed to support JMC today, no external liquidity is guaranteed, and no production bridge is implied.

## 9. Product roadmap and economic separation

| Product | Early stage | Later stage |
|---|---|---|
| Sovereignty | App shell, private workshop credential, signed app catalog | Optional connected dApps, developer platform, decentralized hosting experiments |
| JamWallet | Test accounts, sends, receives, scoped signatures, Midnight connector | Audited self-custodial multi-chain wallet, account recovery options, payment flows |
| Discover | Fictional campaigns and merchant listings | Opt-in local experiences, nearby promotions, community rewards |
| JamaicaChain | PoW devnet, native transfer, explorer | Audited independent settlement network and bounded asset/contract execution |
| Airdrops | Pre-funded native test campaign, no mint | Transparent budgets sourced from already issued JMC; disclosed eligibility and fraud checks |
| Jerk chicken voucher | UI and accounting simulation | Merchant issues voucher backed by its redemption obligation, transfer/redeem/burn logic |
| JamAnchors / exchange | No live money; mocked provider quotes | Separate authorized providers, market-price trades, reconciliation, applicable AML/KYC |
| Community nodes | Voluntary local workshops and benchmarks | Community-owned computers and training; Jamaican operation encouraged, not consensus-enforced |

JMC is not pegged 1:1 to JMD. Native issuance is by the protocol only. Fiat paid to a future exchange or campaign sponsor remains separate from supply rules; any reserve, backing claim, redemption obligation or liquidity arrangement must be clearly defined, accounted for and reviewed. Holding JMC is not a guarantee of appreciating wealth, income or purchasing power. Tourism and diaspora adoption are scenarios, not promises.

A voucher represents the merchant's contractual obligation to redeem for a specified good or service; burning the voucher does not burn the JMC paid to buy it. A merchant or liquidity provider can receive JMC under the commercial agreement. Airdrops transfer existing coins. There is no code path to issue extra native JMC for any merchant, investor, founder or regulator. Treat initial participation support as education and access, not investment solicitation.

## 10. Threat model and launch gates

| Risk | Mandatory engineering response |
|---|---|
| Low hashpower and concentrated mining | Observe work distribution, simulate attacks and partitions, model rental costs, use conservative confirmation/exposure policy |
| Difficulty manipulation | Integer reference vectors, adversarial timestamps, hash-shock simulations, bounded targets and independently verified retarget |
| Issuance bug or unauthorized mint | Invariant tests across epochs, independent reference model, all dispatch-origin audit, no unilateral control path |
| Compromised wallet | External key-management review, domain/network-bound requests, secure backups, clear permission UX |
| Privacy leakage | Data-flow inventory, synthetic inputs, scoped nullifiers, prover and log inspection, no public identity records |
| Faulty attestations or bridge | Bounded lab budgets, replay/recipient/expiry tests, explicit trust label, no production connector before independent verification review |
| Indexer misinformation | Independent native verification, rollback/rescan handling, distinct confirmed vs pending states |
| Supply-chain compromise | Immutable pinning, reviewed changes, release signatures and repeatable build verification |
| Regulatory or consumer protection harm | Test-only environment and qualified local/cross-border counsel prior to public real-value operation; no claims of exemption or approval |

### Public testnet and mainnet go/no-go checklist

- [ ] Differential RandomX, ASERT and issuance tests; independent verifier; deterministic replay and no invariant failures.
- [ ] Measured block propagation, state growth, sync duration, CPU/memory, bandwidth and disk usage on accessible hardware.
- [ ] Successful partition, 0.1x to 10x hashrate shock, timestamp, crash, reorg and upgrade rehearsals.
- [ ] 60 days of observed public testnet operation, including at least 30 days without unresolved critical failures.
- [ ] Target recruitment: at least 20 independent mining operators across at least five Jamaican parishes; diaspora redundancy invited. Investigate known entities/pools above 25% observed work. These are participation targets, not attack-resistance guarantees.
- [ ] At least two independently built or independently verifying clients, multiple bootnodes/RPCs and documented node recovery.
- [ ] Audited absence of unilateral mint, seizure, set-code and emergency overrides; release process and JIP-defined activation reviewed.
- [ ] Independent key-management, contract and interoperability reviews for every enabled capability.
- [ ] Public written disclosure of remaining risk, supply/cap policy, launch conditions, and regulatory review of actual proposed activities.

The community's autonomy objective is not a legal liability shield. Participating in or distributing open-source software is distinct from operating an exchange, accepting customer funds, controlling a service or promoting investments. Before real-money operations, discuss Jamaica and any relevant cross-border obligations with qualified counsel. No assumption that decentralized code removes individual responsibility.

## 11. Team and responsibilities

| Role | First owner focus | Cross-review responsibilities |
|---|---|---|
| Protocol lead | Rust client, network import, PoW consensus | Monetary rules, release and fork policy |
| Runtime/security engineer | FRAME state, rewards, difficulty/reference tests and adversarial harness | Node correctness and privileged origins |
| Midnight engineer | Compact, proof experience, synthetic credentials | Privacy and interoperation assumptions |
| Product/SDK engineer | Wallet shell, adapters, user interactions, explorer | Key handling, signing scope and UX |
| Infrastructure/community engineer | CI, peer lab, monitoring, documentation, hardware workshop | Release reproducibility and operator independence |

Ethan's role can be initial coordinator and contributor without being a protocol-level administrator. Rotate review responsibilities; recruit additional independent contributors for consensus, cryptography, security and legal review. A five-person team is a planning assumption, not a claim of current staffing. Publish onboarding issues suitable for Jamaican contributors, students and diaspora developers.

## 12. Initial implementation backlog

Priority P0 blocks the integrated prototype; P1 improves hardening or future readiness. Dependencies are issue IDs, not promises of completed code.

| ID | Priority | Issue / expected result | Depends on |
|---|---|---|---|
| F01 | P0 | Inspect existing repository; agree scope, licenses, layout and protected branches | None |
| F02 | P0 | Pin toolchains; CI builds and dependency scans | F01 |
| F03 | P0 | Document trust boundaries, data inventory, test-only identity and asset conventions | F01 |
| M01 | P0 | Reproduce official Midnight example and local proof workflow | F02 |
| M02 | P0 | Specify credential, issuer, campaign, nullifier and recipient-binding schema | F03, M01 |
| M03 | P0 | Implement Compact contract and valid/invalid/replay tests | M02 |
| M04 | P0 | Browser proof UX and supported wallet connection | M03 |
| M05 | P0 | Verify no private data in public artifacts/logs; deploy non-production demo | M04 |
| J01 | P0 | Boot pinned SDK standalone scaffold; inventory authority/admin primitives | F02 |
| J02 | P0 | Freeze canonical PoW encoding, target/work and timestamp ADR | J01 |
| J03 | P0 | RandomX wrapper and independent reference vectors | J02 |
| J04 | P0 | ASERT integer reference, retarget simulation and test vectors | J02 |
| J05 | P0 | PoW import, cumulative work, competing-fork and reorg tests | J03, J04 |
| J06 | P0 | Zero-balance genesis, height-based mint, maturity and supply assertions | J01, J02 |
| J07 | P0 | Multi-node CLI, native transaction, fees and crash recovery | J05, J06 |
| J08 | P0 | RPC contracts, indexer and explorer rollback | J07 |
| S01 | P0 | Chain-neutral SDK identities, capabilities and errors | F03 |
| S02 | P0 | Midnight connection and adapter integration tests | S01, M04 |
| S03 | P0 | Native wallet signing and transfer status | S01, J07 |
| S04 | P0 | JamWallet integration and fee/network/asset display | S02, S03 |
| C01 | P0 | Campaign authorization schema, signing, budget and idempotency | M05, J07, F03 |
| C02 | P0 | End-to-end synthetic claim/reward and rollback scenarios | C01, S04 |
| D01 | P0 | Reproducible demo builds, release hashes and setup guide | F02 |
| D02 | P0 | Independent peer deployment, sync, profiling and monitoring | J07, D01 |
| D03 | P0 | Combined acceptance report and unresolved risk list | C02, J08, D02 |
| P01 | P1 | Standalone content-addressed mirror and signed manifest | D01 |
| P02 | P1 | Analyze native contract/asset sandbox and audit requirements | J07 |
| P03 | P1 | Production interoperability research and comparison of verifier trust models | C02 |
| P04 | P1 | Community testnet operator onboarding and hardware survey | D02 |

## 13. Architecture decisions required before related implementation

- ADR-001: Independence, chain roles and non-goals; no dependency from native consensus to Midnight.
- ADR-002: SDK revision, license review, runtime strategy and removal of privileged dispatch.
- ADR-003: PoW header encoding, RandomX wrapper, key derivation and resource bounds.
- ADR-004: ASERT adaptation, anchor selection, integer work, timestamp policy and target bounds.
- ADR-005: Monetary reference, reward maturity, fee ordering and reorg semantics.
- ADR-006: Native signing, account format, network identity and transaction validity.
- ADR-007: Midnight credential state, nullifiers, disclosure and prover trust.
- ADR-008: SDK interface, wallet trust, key custody and app permissions.
- ADR-009: Test attestation security, authorization schema, budget reservation, reconciliation.
- ADR-010: Reproducible releases, operator resilience and data/storage model.
- ADR-011: Testnet thresholds, launch governance, upgrade activation and review gates.

Each ADR contains context, alternatives, selected choice, rationale, known risks, tests, owners and status. A draft whitepaper parameter is not a finalized consensus decision. Keep monetary and protocol changes visible in JIPs, not hidden in pull requests.

## 14. Kickoff: first five working days

| Day | Concrete task | End-of-day result |
|---|---|---|
| 1 | Review current repository and v2.3 draft; invite owners; agree architecture, scope and test-only rules | Project board, roles, ADR templates and repo plan |
| 2 | Pin supported Midnight tool versions and SDK revision; scaffold separate CI workflows | Repeatable builds; documented environment versions |
| 3 | Run Midnight hello-world locally; boot native scaffold; enumerate privilege/consensus replacements | Two independent baseline examples and gap report |
| 4 | Write genesis/subsidy reference plus RandomX/ASERT vector harness; write synthetic credential test fixtures | Deterministic test fixtures and initial CI |
| 5 | Draft canonical wire/interface ADRs, demo baseline examples, schedule S1 issues | Approved next sprint scope; unresolved decisions explicitly listed |

Minimum week-one standard: a contributor who did not author the setup guide can reproduce both baseline environments without personal API keys, production funds or identity records. At kickoff, confirm current Midnight deployment and compatible versions; no claims about mainnet availability are needed for the local-first prototype.

## 15. Reference material and verification notes

Baseline: JamaicaChain_v2.3_Whitepaper_Draft.md, SHA-256 9ba81449a39a33995b6ad892be22cf47dce40cf942350adb8ae0fa9567022719. Existing GitHub repository: https://github.com/xynprize/JamaicaChain. Repository structure above is a proposed plan; the present repository contents were not verified.

Official technical references for implementers:

- Midnight getting started and compatible toolchain: https://docs.midnight.network/getting-started
- Midnight browser dApp guide: https://docs.midnight.network/guides/browser-dapp
- Midnight local proof server: https://docs.midnight.network/guides/run-proof-server
- Midnight release notes: https://docs.midnight.network/relnotes/overview
- Midnight network architecture and consensus: https://docs.midnight.network/concepts/network-architecture/consensus
- Polkadot SDK: https://github.com/paritytech/polkadot-sdk
- Standalone chain template: https://github.com/paritytech/polkadot-sdk-solochain-template
- PoW consensus crate: https://docs.rs/sc-consensus-pow/latest/sc_consensus_pow/
- RandomX reference implementation and configuration: https://github.com/tevador/RandomX
- ASERT algorithm and vectors: https://reference.cash/protocol/forks/2020-11-15-asert
- Polkadot SDK contract functionality research: https://docs.parity.io/polkadot-sdk/customize-runtime/add-smart-contract-functionality/
- Chain and account identifiers: https://chainagnostic.org/CAIPs/caip-2 and https://chainagnostic.org/CAIPs/caip-10
- Content addressing and privacy: https://docs.ipfs.tech/concepts/privacy-and-encryption/

This specification is a proposed implementation plan. No code has yet been certified against it; dependencies, tool versions, parameter feasibility, cost estimates and legal status require review as the team works. Revisions to this plan do not change the v2.3 whitepaper unless separately approved.

**First release objective:** Sovereignty demonstrates user-controlled private applications now. JamaicaChain demonstrates independently verified public settlement in parallel. Interoperability is added only where its trust assumptions are explicit, without transferring control of the native protocol to any external network or the founding team.
