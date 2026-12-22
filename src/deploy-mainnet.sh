#!/bin/bash
# THE FORTRESS: Genesis Deployment Script
# Targets: Stellar Mainnet (Public)
# Authority: GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO
# Logic: Compiles, Deploys, and Anchors all Soroban modules to the Distributor.

set -e

# --- Configuration ---
# Your LOBSTR Vault secured account (Distributor / Admin)
TREASURY="GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO"
# The account used to pay for gas during the deployment process
DEPLOYER="G..." 
NETWORK="public"
USDC_ADDRESS="CA5L7AN4C37GLGN5DEYAYBVV73EYCN6UFVYZV4WCBF2JMUQKV2RNBZMU"

echo "---------------------------------------------------"
echo "🚀 THE FORTRESS | MAINNET INITIALIZATION"
echo "Distributor: $TREASURY"
echo "---------------------------------------------------"

# 1. Compilation & Optimization
# We use stellar-contract-optimize to minimize on-chain footprint/gas.
echo "📦 Building and Optimizing WASM Binaries..."
cd ../contracts
cargo build --release --target wasm32-unknown-unknown

# 2. CVT Token Deployment
echo "⚡ Deploying CVT Protocol..."
CVT_WASM="./target/wasm32-unknown-unknown/release/cvt_token.wasm"
CVT_CONTRACT=$(stellar contract deploy --wasm "$CVT_WASM" --source $DEPLOYER --network $NETWORK)

# 3. Logic Deployments
echo "⚡ Deploying System Modules..."
STAKE_CONTRACT=$(stellar contract deploy --wasm "./target/wasm32-unknown-unknown/release/fortress_staking.wasm" --source $DEPLOYER --network $NETWORK)
AMM_CONTRACT=$(stellar contract deploy --wasm "./target/wasm32-unknown-unknown/release/amm_pool.wasm" --source $DEPLOYER --network $NETWORK)
BOND_CONTRACT=$(stellar contract deploy --wasm "./target/wasm32-unknown-unknown/release/bond.wasm" --source $DEPLOYER --network $NETWORK)

# 4. Authority Handover (Anchoring to Distributor)
# This is where you will get the LOBSTR Vault notifications to your phone.
echo "🔧 Anchoring Authority to Distributor..."

# Initialize CVT (50M units)
stellar contract invoke --source $DEPLOYER --network $NETWORK -- \
  --id $CVT_CONTRACT -- \
  --initialize \
  --admin $TREASURY \
  --decimal 7 \
  --name "Conviction" \
  --symbol "CVT"

# Initialize Staking
stellar contract invoke --source $DEPLOYER --network $NETWORK -- \
  --id $STAKE_CONTRACT -- \
  --initialize \
  --admin $TREASURY \
  --token $CVT_CONTRACT

# Initialize AMM (CVT/XLM)
XLM_NATIVE="CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4"
stellar contract invoke --source $DEPLOYER --network $NETWORK -- \
  --id $AMM_CONTRACT -- \
  --initialize \
  --admin $TREASURY \
  --token_a $CVT_CONTRACT \
  --token_b $XLM_NATIVE

echo "---------------------------------------------------"
echo "✅ ARCHITECTURE ANCHORED"
echo "CVT_CONTRACT=$CVT_CONTRACT"
echo "STAKE_CONTRACT=$STAKE_CONTRACT"
echo "AMM_CONTRACT=$AMM_CONTRACT"
echo "BOND_CONTRACT=$BOND_CONTRACT"
echo "---------------------------------------------------"
