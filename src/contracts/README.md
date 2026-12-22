# The Fortress

**Architect:** James Lambert  
**Entity:** Lambert Tech LLC  
**Network:** Stellar Mainnet (Protocol 22)  
**Native Token:** Conviction (CVT)

## Overview
The Fortress is a cutting-edge, non-custodial fintech platform and exchange built exclusively on the Stellar Network. By utilizing Soroban smart contracts, The Fortress provides a native-like trading experience without the need for bridged or wrapped assets. 

The ecosystem is powered by **Conviction (CVT)**, a fixed-supply utility token (50,000,000 units) designed to incentivize long-term participation through staking, bonding, and automated market making.



## Core Smart Contracts

| Contract | Purpose | Implementation |
| :--- | :--- | :--- |
| **CVT Token** | Native Ecosystem Asset | SEP-41 compliant, 7 decimals, fixed supply. |
| **AMM Pool** | Liquidity & Swaps | Constant-product (x * y = k) with 0.3% fee. |
| **Fortress Staking** | Conviction Incentives | Lock CVT for up to 365 days for 3x yield multipliers. |
| **Fortress Bond** | Liquidity Bootstrapping | Deposit USDC to earn fixed CVT yields at maturity. |
| **Fortress DCA** | Trade Automation | Keeper-driven Dollar-Cost Averaging for any asset pair. |

## Technical Architecture

The Fortress is built with a focus on "Hardened" security and minimal mathematical error:
- **Zero-Inference Security:** All contracts utilize `checked_math` to prevent overflows at high valuations.
- **Persistent Storage:** User data (balances, stakes, orders) is stored in persistent entries to ensure scalability and cost-efficiency on the mainnet.
- **Solo-Developer Integrity:** The entire suite was architected, developed, and deployed by a single developer to ensure a unified vision and absolute security control.



## Build & Environment

### Prerequisites
- [Rust](https://www.rust-lang.org/)
- [Stellar CLI](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup) (`cargo install --locked stellar-cli`)
- Target: `wasm32-unknown-unknown`

### Build Protocol
To compile the entire workspace with mainnet size optimizations (`opt-level = "z"`):

```bash
# From the project root
stellar contract build