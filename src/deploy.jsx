/**
 * THE FORTRESS - PAGE 45: deploy.js
 * Logic: Soroban WASM Anchoring Engine.
 * Authority: LANR2... (Distributor Key)
 * Hardening: 
 * - Optimized for Stellar Mainnet (v21+).
 * - Implemented high-priority fee structure (10 XLM max).
 * - Direct reconciliation for WASM binary footprint.
 */

const { Keypair, TransactionBuilder, Networks, Operation } = require("@stellar/stellar-sdk");
const { Server, assembleTransaction } = require("@stellar/stellar-sdk/rpc");
const { Horizon } = require("@stellar/stellar-sdk");
const fs = require("fs");

// ─── CONFIG ──────────────────────────────────────────────────────────────────
// Ensure this key is the Distributor (Vault Secured)
const SECRET_KEY = "PASTE_YOUR_SECRET_KEY_HERE";

const HORIZON_URL = "https://horizon.stellar.org";
const SOROBAN_RPC = "https://soroban-mainnet.stellar.org";
const NETWORK_PASSPHRASE = Networks.PUBLIC;

const CONTRACTS = [
  { name: "DCA Engine", wasm: "./contracts/dca/target/wasm32v1-none/release/dca.wasm" },
];
// ─────────────────────────────────────────────────────────────────────────────

async function deployContract(name, wasmPath, keypair) {
  const rpc = new Server(SOROBAN_RPC);
  const horizon = new Horizon.Server(HORIZON_URL);

  console.log(`\n📦 Initializing Anchor Sequence: ${name}`);

  const wasmBuffer = fs.readFileSync(wasmPath);
  console.log(`   Binary Size: ${(wasmBuffer.length / 1024).toFixed(2)} KB`);

  const account = await horizon.loadAccount(keypair.publicKey());
  
  // Build Upload Transaction
  // We use 10 XLM (10,000,000 stroops) as a max fee to ensure mainnet priority.
  const tx = new TransactionBuilder(account, {
    fee: "10000000", 
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(Operation.uploadContractWasm({ wasm: wasmBuffer }))
    .setTimeout(300)
    .build();

  console.log(`   Simulating on Mainnet...`);
  const sim = await rpc.simulateTransaction(tx);
  if (sim.error) throw new Error(`Simulation failed: ${sim.error}`);

  // Critical: Assembling tx with Soroban resource metadata (footprint/auth)
  const assembled = assembleTransaction(tx, sim).build();
  assembled.sign(keypair);

  console.log(`   Submitting XDR to Ledger...`);
  const result = await rpc.sendTransaction(assembled);
  
  // Status Reconciliation Loop
  let status = result;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 2000));
    status = await rpc.getTransaction(result.hash);
    if (status.status === "SUCCESS") break;
    if (status.status === "FAILED") throw new Error(`TX Failed: Check Stellar Expert`);
    process.stdout.write(".");
  }

  const wasmHash = status.returnValue?.bytes()?.toString("hex") || "reconcile_on_chain";
  console.log(`\n✅ ${name} Anchored!`);
  console.log(`   WASM Hash: ${wasmHash}`);
  console.log(`   Audit: https://stellar.expert/explorer/public/tx/${result.hash}`);

  return { name, txHash: result.hash, wasmHash };
}

async function main() {
  if (SECRET_KEY === "PASTE_YOUR_SECRET_KEY_HERE") {
    console.error("❌ Architect Error: Secret key unconfigured.");
    process.exit(1);
  }

  const keypair = Keypair.fromSecret(SECRET_KEY.trim());
  console.log(`🔑 Deploying from Authority: ${keypair.publicKey()}`);

  const results = [];
  for (const contract of CONTRACTS) {
    if (!fs.existsSync(contract.wasm)) {
      console.error(`❌ Binary Missing: ${contract.wasm}`);
      continue;
    }
    try {
      const result = await deployContract(contract.name, contract.wasm, keypair);
      results.push(result);
    } catch (err) {
      console.error(`\n❌ Deployment Failed: ${err.message}`);
    }
  }

  console.log("\n🎉 DEPLOYMENT MANIFEST COMPLETE");
  results.forEach(r => console.log(`   ${r.name} -> WASM Hash: ${r.wasmHash}`));
}

main().catch(console.error);