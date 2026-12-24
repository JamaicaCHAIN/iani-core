# JAMAICACHAIN

REGISTER. OWN. TRANSACT. VERIFY.

Technical specification v0.1  |  25 November 2026  |  Jamaica-first, globally accessible

## 01 / Vision and scope

JAMAICACHAIN is an open-source, permissionless business registry and commercial protocol. Entrepreneurs establish digital organizations, hold assets in organization-controlled accounts, define enforceable internal rules and transact with other businesses without depending on a central administrator or private registry database.

The blockchain is the authoritative source of protocol-native identity, ownership and settlement. Websites, mobile applications and indexers are replaceable interfaces, not authorities. The project is inspired by administrative friction in Jamaica but is not geographically restricted.

### Design goals

- Register a protocol organization in minutes; target total registration cost J$500, including network gas, and no mandatory annual protocol renewal.
- Publicly verify business identity, ownership rules, registered assets, purchases and sales recorded on-chain.
- Provide self-custodial treasuries, programmable constitutions and business-to-business agreements.
- Preserve operation if the original developers, website or infrastructure providers disappear.
- Support JMD-denominated invoices, mobile-first onboarding and low-bandwidth use.

### Boundaries

Protocol registration is not Companies Office incorporation and does not itself create legal personality, limited liability, trademark rights or tax exemptions. The system does not promise to enforce claims to physical property or off-chain delivery without external evidence. Public financial records are not a complete statutory accounting system.

### Proposed launch decision

Use an existing EVM network and Solidity. Arbitrum One is the provisional production candidate; Ethereum, Celo and Avalanche are alternatives. No proprietary blockchain or speculative token is required. All network and pricing decisions remain subject to benchmarking and review.

## 02 / Blockchain selection

The registry must prioritize durable data availability, credible neutrality, transaction inclusion, affordability, security tooling and user access. The following is a qualitative design comparison, not a live fee quote or an investment ranking.

| Network | Cost profile / tooling | Fit and limitations |
| --- | --- | --- |
| Ethereum | Variable, often higher; EVM | Strong settlement layer; expensive routine writes. |
| Arbitrum One | Low relative to L1; EVM | Provisional choice; sequencer, upgrade and council risks. |
| Celo | Low; EVM | Mobile-first and flexible gas payments; review external data availability and upgrade controls. |
| Solana | Low base fees; Rust / Anchor | High-throughput commerce; different codebase and runtime. |
| Cardano | Predictable fee model; Aiken / Plutus | Security-oriented eUTXO architecture; different development model. |
| XRP Ledger | Low; native primitives / EVM sidechain | Strong payment features; sidechain security is separate. |
| TRON | Resource-based fees; Solidity / TVM | Payment ecosystem; concentrated block production. |
| Avalanche C-Chain | Variable; EVM | Strong EVM L1 alternative; separate validator security. |
| Polkadot Hub | Generally low; smart contract tooling | Interoperability potential; verify current runtime/tooling. |
| Stellar | Low; Rust / Soroban | Payment and settlement focus; separate codebase. |

### Selection gates

- Benchmark organization creation, owner changes, invoice settlement and escrow execution on testnets and production fee simulations. Report median and p95 costs in JMD, including gas and onboarding.
- Review validator or sequencer concentration, censorship escape paths, upgrade keys, data availability, bridge risks and finality.
- Test wallet access, RPC failover and independent registry reconstruction. Select one canonical chain for v1; avoid duplicate identities across networks.

## 03 / Architecture and smart contracts

```text
 Individuals / businesses / authorized agents
                    |
      Web UI / mobile wallet / SDK / CLI
                    |
       Wallet signatures / smart accounts
                    |
  +-----------------+------------------+
  | Registry / identity / ownership     |
  | Constitution / governance / treasury|
  | Assets / agreements / escrow        |
  | Invoices / events / disputes         |
  +-----------------+------------------+
                    |
     Canonical chain + distributed documents
           |                    |
    Optional indexers      IPFS / Arweave
```

| Contract | Responsibility |
| --- | --- |
| BusinessFactory / BusinessRegistry | Atomic creation, permanent ID, account binding and status. |
| NameRegistry | Normalized unique protocol names; not trademark adjudication. |
| BusinessAccount | Isolated treasury and policy-checked execution. |
| Constitution / Governance | Versioned rules, proposals, voting, timelocks and amendments. |
| OwnershipRegistry | Ownership units, voting and transfer constraints. |
| AssetRegistry | Asset identity, evidence, issuer and enforcement classification. |
| AgreementFactory / Escrow | Versioned commercial templates, payment and release conditions. |
| InvoiceRegistry / DisputeResolver | Invoice commitments, settlement records and agreed resolution. |

Use immutable implementation versions and optionally ERC-1167 minimal proxies to reduce creation costs. Avoid global upgrade keys. ERC-1271 supports business-account signatures; EIP-712 provides structured agreement signatures. Core state must be independently reconstructable from blockchain data.

## 04 / Business identity and governance

### Registration workflow

Connect or create a wallet → select a name and organization type → define owners, voting, spending and recovery rules → review fee and legal-status notice → sign factory transaction → receive permanent registry ID and treasury address.

```text
business_id: JM-000001          # illustrative
name: Kingston Technologies
country: JM                     # self-declared
legal_status: protocol_registered
status: active
chain_id: canonical_chain_id
constitution_version: 1
account: 0x...
ownership: [60%, 30%, 10%]
visibility: public
```

Business identity, ownership interests and treasury are separate. An ERC-721-compatible identity may be nontransferable or constitution-gated; transferring the identity must never bypass treasury authorization. Ownership units initially use a restricted internal ledger; freely tradable investment tokens are out of MVP scope.

| Action | Example rule (configurable) |
| --- | --- |
| Routine purchase | Authorized director within spending limit |
| Purchase over J$100,000 | Two authorized directors |
| Ownership changes / new units | 75% shareholder approval |
| Constitution amendment | 90% approval plus timelock |
| Profit distribution | Proportional to eligible ownership |
| Account recovery | Predetermined recovery quorum |
| Dissolution | 90% approval; resolve liabilities first |

Governance requirements: snapshot voting, explicit quorum, replay protection, role revocation, timelocks and auditable amendments. No founder or protocol operator may override the constitution. Recovery is optional and organization-controlled; lost keys without a configured recovery path may permanently lock assets.

## 05 / Commercial agreements and accounting

### Example: restaurant purchases POS software

```text
Buyer approves terms       Supplier approves terms
           \                    /
            Agreement hash + signatures
                        |
                 Buyer funds escrow
                        |
            Supplier submits delivery evidence
                        |
            +-----------+-----------+
            |                       |
       Valid approval         Dispute / timeout
            |                       |
       Release funds       Agreed resolution rule
            +-----------+-----------+
                        |
                 Settlement event
```

Agreement fields: buyer and supplier business IDs, chain ID, token and amount, invoice denomination, terms hash, deadline, milestone conditions, nonce, template version, refund rules and designated dispute mechanism. A J$150,000 invoice may settle in an agreed digital asset using a disclosed conversion rate.

State machine: Draft → Signed → Funded → Delivered → Settled, Refunded or Disputed. Only authorized parties may trigger permitted transitions. Atomic settlement is possible for on-chain deliverables; subjective services require acceptance or dispute resolution. Support deadline recovery so funds cannot remain locked indefinitely by default.

### Public business explorer

- Show identity, constitution version, public ownership, assets, balances, transaction history, invoices and settlement status.
- Classify receipts and outflows separately from accounting revenue, expenses and taxable profit. Off-chain transactions are not automatically visible.
- Display contract addresses, transaction hashes, timestamps, token denominations and confirmation status. Export records for accounting.
- Never publish private identity documents or sensitive personal data. Keep confidential agreement terms off-chain with hashes; investigate selective disclosure and zero-knowledge proofs later.

## 06 / Asset tokenization and security

| Asset | What the protocol can enforce |
| --- | --- |
| Native currency / tokens | Control and transfers under on-chain rules. |
| On-chain business / contract | Protocol-defined ownership and authority. |
| Software licenses | Access where compatible software verifies tokens. |
| Intellectual property | Evidence and claims; external legal rights remain separate. |
| Equipment / inventory | Attested claims; custody and physical delivery are external. |
| Real estate | Evidence only unless recognized by legal title systems. |

Every asset records a unique ID, issuer, controller, metadata hash, evidence location, enforcement classification and transfer rules. Reject unsupported guarantees. IPFS needs independent pinning or storage incentives; a content hash proves integrity, not truth or availability.

### Security invariants

- No global operator can seize assets, mint ownership units, change business rules or authorize treasury spending.
- Every execution path, including delegation and modules, enforces the business policy. Guard against arbitrary delegatecalls, malicious token approvals and reentrancy.
- Only approved state transitions execute; signatures bind chain, contract, nonce, expiry and terms. Escrow cannot pay twice.
- Ownership totals and voting snapshots remain consistent. Names are unique under declared normalization rules; legal names are not guaranteed.
- No mandatory centralized API, wallet provider, RPC, indexer or developer-run website. Voluntary migration between audited versions.
- Test with unit, integration, fuzz and invariant suites; static analysis, formal verification of critical properties, independent audit and public testnet before accepting meaningful value.

Residual risks include chain governance, sequencer censorship, smart contract defects, key loss, stablecoin freezes, colluding verifiers and metadata unavailability. Public transparency is not equivalent to guaranteed security.

## 07 / Implementation and team

| Layer | Proposed tooling |
| --- | --- |
| Contracts | Solidity, OpenZeppelin, Foundry |
| Security | Foundry fuzz/invariants, Echidna, Slither, Certora / SMTChecker |
| Frontend | React, TypeScript, Viem, Wagmi, WalletConnect |
| Accounts | ERC-1271, ERC-4337 where appropriate; direct wallet path |
| Data | IPFS / Arweave; optional The Graph or self-hosted indexer |
| Distribution | GitHub, reproducible builds, IPFS frontend, TypeScript SDK / CLI |

```text
jamaicachain/
  contracts/{registry,identity,governance,treasury,
             assets,agreements,accounting,interfaces}/
  apps/{registry,explorer,dashboard}/
  packages/{sdk,cli,schemas}/
  tests/{unit,integration,fuzz,invariants}/
  audits/  deployments/  specifications/  governance/
```

| Team role | Responsibility |
| --- | --- |
| Protocol architect | Standards, factory, architecture, coordination |
| Blockchain engineer | Ownership, asset registry, treasury |
| Security engineer | Governance, threat model, testing and audit preparation |
| Full-stack engineer | Mobile registration, explorer and dashboard |
| Infrastructure engineer | SDK, CLI, storage, indexers and reproducible deployments |

### Delivery plan (illustrative)

Weeks 1–2: protocol design and threat model. Weeks 3–5: registry. Weeks 5–8: ownership and governance. Weeks 7–10: assets. Weeks 9–12: agreements. Weeks 5–13: frontend. Weeks 11–16: security testing. Weeks 15–16: public testnet pilot. External audit and production launch are separate gates; the schedule assumes five committed contributors.

## 08 / Launch, economics and legal boundaries

| Service | Proposed pricing |
| --- | --- |
| Registry search / ownership verification | Free (read access; optional provider costs) |
| Business registration | Target J$500 total including gas |
| Annual protocol renewal | J$0 |
| Asset registration / standard agreements | Gas plus disclosed optional protocol fee |
| Premium accounting / integrations | Optional subscriptions or service fees |

Protocol fees, if adopted, must be transparent and must not introduce administrator control over user assets. Open-source license: Apache 2.0 proposed. No mandatory token sale. An optional commercial interface can fund development while the underlying protocol remains independently usable.

### Jamaica-first launch requirements

Support JMD display, mobile-friendly wallets, low-bandwidth access and optional attestations linking a legal company to its protocol identity. Distinguish protocol registration from legal incorporation on every certificate and profile. Previously discussed comparison figures of J$27,000 for incorporation and J$2,500 for sole-trader registration require fresh official verification before public use. The J$500 target is not a verified transaction cost or an equivalent legal service.

Obtain Jamaican legal advice on company and business-name registration, virtual asset services, securities, tax, data protection and commercial agreements before production. Decentralization does not itself remove legal obligations. Avoid custodial services and public investment features in the initial technical scope.

### MVP acceptance criteria

- Two independent businesses register, verify their identities from chain data, configure distinct rules and execute a funded agreement on testnet.
- Unauthorized owner, treasury and governance operations fail; replay and duplicate payment tests pass.
- An independent client reconstructs registry state without the official website or database.
- Registration cost benchmark, threat model, contract addresses, source code and known limitations are published.

### Manifesto

JAMAICACHAIN seeks to make economic participation more accessible through verifiable code, public records and self-controlled assets. No single institution or developer should possess unilateral authority over the protocol. Built in the spirit of Jamaica. Open to the world.

## 09 / Technical references and open decisions

Reference entry points for implementation research. Network characteristics, current fee schedules and Jamaican law should be revalidated before deployment; this document packages the working specification rather than a newly verified legal or network audit.

| Reference | URL |
| --- | --- |
| Ethereum / EVM | https://ethereum.org/developers/ |
| Arbitrum documentation | https://docs.arbitrum.io/ |
| Celo documentation | https://docs.celo.org/ |
| Rollup security profiles | https://l2beat.com/scaling/summary |
| Solana | https://solana.com/docs |
| Cardano | https://docs.cardano.org/ |
| XRPL | https://xrpl.org/docs |
| TRON | https://developers.tron.network/ |
| Avalanche | https://build.avax.network/docs |
| Polkadot | https://docs.polkadot.com/ |
| Stellar / Soroban | https://developers.stellar.org/ |
| ERC-721 / ERC-1167 | https://eips.ethereum.org/EIPS/eip-721
https://eips.ethereum.org/EIPS/eip-1167 |
| ERC-1271 / EIP-712 | https://eips.ethereum.org/EIPS/eip-1271
https://eips.ethereum.org/EIPS/eip-712 |
| ERC-4337 | https://eips.ethereum.org/EIPS/eip-4337 |
| OpenZeppelin / Foundry | https://docs.openzeppelin.com/
https://getfoundry.sh/ |
| IPFS | https://docs.ipfs.tech/ |
| Companies Office of Jamaica | https://www.orcjamaica.com/ |
| Jamaica Ministry of Industry | https://www.miic.gov.jm/ |

### Open decisions

Canonical network; exact fee and fee recipient; ownership and recovery models; name reservation policy; supported settlement assets; dispute templates; storage guarantees; licensing; legal review and audit funding. These are proposals for contributor discussion, not finalized implementation commitments.
