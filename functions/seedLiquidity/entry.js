/**
 * seedLiquidity
 * Builds XDR transactions to seed a native Stellar AMM liquidity pool.
 * Network: Public Global Stellar Network ; September 2015
 * * Actions:
 * create_trustline — ChangeTrust for LP share asset (Step 1)
 * deposit          — LiquidityPoolDeposit (Step 2)
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import * as StellarSdk from 'npm:@stellar/stellar-sdk@12.3.0';

const HORIZON_URL = "https://horizon.stellar.org";
const NETWORK     = StellarSdk.Networks.PUBLIC; // September 2015 Mainnet
const BASE_FEE    = "1000"; // Resilient fee for production inclusion

/**
 * Utility to build a Stellar Asset object.
 */
function makeAsset(code, issuer) {
  if (!issuer || code === "XLM") return StellarSdk.Asset.native();
  return new StellarSdk.Asset(code, issuer);
}

/**
 * Stellar requires assets to be sorted lexicographically by:
 * 1. Asset Type
 * 2. Asset Code
 * 3. Asset Issuer
 * This ensures the Pool ID generated is deterministic and correct.
 */
function sortedAssets(assetA, assetB) {
  const assets = [assetA, assetB].sort((x, y) => {
    if (x.equals(y)) return 0;
    if (x.isNative()) return -1;
    if (y.isNative()) return 1;

    const xStr = `${x.getCode()}:${x.getIssuer()}`;
    const yStr = `${y.getCode()}:${y.getIssuer()}`;
    return xStr < yStr ? -1 : 1;
  });
  return [assets[0], assets[1]];
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user   = await base44.auth.me();
    const now    = new Date().toISOString();

    // 1. Hardened Security: Admin Only
    if (!user || user.role !== "admin") {
      await base44.asServiceRole.entities.AuditLog.create({
        timestamp: now,
        user_email: user?.email || "anonymous",
        event_type: "suspicious",
        action: "UNAUTHORIZED_LIQUIDITY_SEED_ATTEMPT",
        severity: "critical",
        flagged: true,
        flag_reason: "Non-admin attempted to access liquidity seeding tools."
      });
      return Response.json({ error: "Forbidden: Admin authority required." }, { status: 403 });
    }

    const body = await req.json();
    const { action, wallet_address, asset_a_code, asset_a_issuer, asset_b_code, asset_b_issuer, amount_a, amount_b } = body;

    // 2. Input Validation
    if (!wallet_address) return Response.json({ error: "wallet_address is mandatory." }, { status: 400 });
    
    const server  = new StellarSdk.Horizon.Server(HORIZON_URL);
    const account = await server.loadAccount(wallet_address);

    const rawA = makeAsset(asset_a_code, asset_a_issuer);
    const rawB = makeAsset(asset_b_code, asset_b_issuer);
    const [assetA, assetB] = sortedAssets(rawA, rawB);

    const lpAsset = new StellarSdk.LiquidityPoolAsset(assetA, assetB, StellarSdk.LiquidityPoolFeeV18);
    const poolId  = StellarSdk.getLiquidityPoolId("constant_product", lpAsset.getLiquidityPoolParameters()).toString("hex");

    const builder = new StellarSdk.TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: NETWORK,
    }).setTimeout(300); // 5-minute signing window

    if (action === "create_trustline") {
      builder.addOperation(StellarSdk.Operation.changeTrust({
        asset:  lpAsset,
        limit:  "922337203685", // Max Stellar limit for LP shares
      }));
    } else if (action === "deposit") {
      if (!amount_a || !amount_b) return Response.json({ error: "amount_a and amount_b are required for deposit." }, { status: 400 });

      // Determine which amount corresponds to sorted assetA vs assetB
      const rawAIsFirst = assetA.equals(rawA);
      const maxAmountA  = rawAIsFirst ? amount_a : amount_b;
      const maxAmountB  = rawAIsFirst ? amount_b : amount_a;

      // Allow 1% slippage on min amounts for production stability
      const minAmountA  = (parseFloat(maxAmountA) * 0.99).toFixed(7);
      const minAmountB  = (parseFloat(maxAmountB) * 0.99).toFixed(7);

      // Price bounds for the constant product formula
      const ratio = parseFloat(maxAmountB) / parseFloat(maxAmountA);
      const minPrice = { n: Math.floor(ratio * 0.95 * 10000000), d: 10000000 };
      const maxPrice = { n: Math.ceil(ratio  * 1.05 * 10000000), d: 10000000 };

      builder.addOperation(StellarSdk.Operation.liquidityPoolDeposit({
        liquidityPoolId: poolId,
        maxAmountA: parseFloat(maxAmountA).toFixed(7),
        maxAmountB: parseFloat(maxAmountB).toFixed(7),
        minPrice,
        maxPrice,
      }));
    } else {
      return Response.json({ error: `Invalid action: ${action}` }, { status: 400 });
    }

    const xdr = builder.build().toEnvelope().toXDR("base64");

    // 3. Log to Hardened AuditLog
    await base44.asServiceRole.entities.AuditLog.create({
      timestamp: now,
      user_email: user.email,
      event_type: "transaction_attempt",
      action: `SEED_LIQUIDITY_${action.toUpperCase()}`,
      metadata: {
        pool_id: poolId,
        asset_pair: `${asset_a_code}/${asset_b_code}`,
        amount_a: amount_a || "0",
        amount_b: amount_b || "0",
        network: "Public Global Stellar Network ; September 2015"
      },
      severity: "info"
    });

    return Response.json({ 
      success: true, 
      xdr, 
      pool_id: poolId,
      network: "Mainnet"
    });

  } catch (error) {
    console.error(`[Liquidity Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});