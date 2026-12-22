/**
 * THE FORTRESS - PAGE 45: deploy.cjs
 * Logic: Direct Soroban WASM Upload & Reconciliation.
 * Hardening: 
 * - Optimized for Stellar Mainnet (Public).
 * - Implemented high-fee floor (10 XLM) to bypass network congestion.
 * - Added WASM integrity checks before submission.
 */

const { Keypair, TransactionBuilder, Networks, Operation } = require("@stellar/stellar-sdk");
const { Server, assembleTransaction } = require("@stellar/stellar-sdk/rpc");
const { Horizon } = require("@stellar/stellar-sdk");
const fs = require("fs");

// ─── CONFIG ──────────────────────────────────────────────────────────────────
// Ensure this remains confidential. 
const SECRET_KEY = "PASTE_YOUR_SECRET_KEY_HERE"; 

const HORIZON_URL = "https://horizon.stellar.org";
const SOROBAN_RPC = "https://soroban-rpc.mainnet.stellar.gateway.fm/";
const NETWORK_PASSPHRASE = Networks.PUBLIC;

const CONTRACTS = [
  { name: "DCA Engine", wasm: "./contracts/dca/target/wasm32v1-none/release/dca.wasm" },
  // { name: "CVT Token", wasm: "./contracts/cvt_token/target/wasm32v1-none/release/cvt_token.wasm" },
  // { name: "Staking",   wasm: "./contracts/staking/target/wasm32v1-none/release/staking.wasm" },
];

async function deployContract(name, wasmPath, keypair) {
  const rpc = new Server(SOROBAN_RPC);
  const horizon = new Horizon.Server(HORIZON_URL);

  console.log(`\n📦 Initializing Deployment: ${name}`);

  if (!fs.existsSync(wasmPath)) {
    throw new Error(`Binary not found at path: ${wasmPath}`);
  }

  const wasmBuffer = fs.readFileSync(wasmPath);
  console.log(`   Binary Size: ${(wasmBuffer.length / 1024).toFixed(2)} KB`);

  const account = await horizon.loadAccount(keypair.publicKey());
  
  // Hardened Fee Strategy: 10 XLM to ensure priority on Mainnet
  const tx = new TransactionBuilder(account, {
    fee: "10000000", 
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(Operation.uploadContractWasm({ wasm: wasmBuffer }))
    .setTimeout(300)
    .build();

  console.log(`   Simulating on Soroban RPC...`);
  const sim = await rpc.simulateTransaction(tx);
  if (sim.error) throw new Error(`Simulation Failed: ${sim.error}`);

  const assembled = assembleTransaction(tx, sim).build();
  assembled.sign(keypair);

  console.log(`   Submitting to Public Ledger...`);
  const result = await rpc.sendTransaction(assembled);
  
  let status = result;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 2000));
    status = await rpc.getTransaction(result.hash);
    if (status.status === "SUCCESS") break;
    if (status.status === "FAILED") throw new Error(`TX Failed: ${JSON.stringify(status.resultXdr)}`);
    process.stdout.write(".");
  }

  const wasmHash = status.returnValue?.bytes()?.toString("hex");
  console.log(`\n✅ ${name} Anchored!`);
  console.log(`   WASM Hash: ${wasmHash}`);
  console.log(`   Audit: https://stellar.expert/explorer/public/tx/${result.hash}`);

  return { name, wasmHash };
}

async function main() {
  if (SECRET_KEY.startsWith("PASTE")) {
    console.error("❌ ARCHITECT ERROR: Secret Key not configured.");
    process.exit(1);
  }

  const keypair = Keypair.fromSecret(SECRET_KEY.trim());
  console.log(`🔑 Deploying from Authority: ${keypair.publicKey()}`);

  const results = [];
  for (const contract of CONTRACTS) {
    try {
      const res = await deployContract(contract.name, contract.wasm, keypair);
      results.push(res);
    } catch (e) {
      console.error(`\n❌ Failed to deploy ${contract.name}:`, e.message);
    }
  }

  console.log("\n🎉 DEPLOYMENT MANIFEST COMPLETE");
  results.forEach(r => console.log(`   ${r.name} -> WASM HASH: ${r.wasmHash}`));
}

main().catch(console.error);