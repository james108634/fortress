/**
 * buildSwapXdr — builds a Stellar PathPaymentStrictSend XDR for signing.
 * Uses Stellar's native DEX via Horizon — no Soroban contract required.
 * Network: Public Global Stellar Network ; September 2015
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import {
  Asset,
  TransactionBuilder,
  Networks,
  Operation,
  Account,
} from 'npm:@stellar/stellar-sdk@12';

// Production Horizon Endpoint
const HORIZON = "https://horizon.stellar.org";
// Explicitly using the September 2015 Mainnet Passphrase
const NETWORK_PASSPHRASE = Networks.PUBLIC; 
const BASE_FEE = "1000"; // Increased to 1000 stroops for better reliability during congestion

/**
 * Utility to parse asset objects into Stellar SDK Asset classes
 */
function parseAsset(assetObj) {
  if (!assetObj || assetObj.type === "native" || assetObj.code === "XLM") {
    return Asset.native();
  }
  return new Asset(assetObj.code, assetObj.issuer);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    // Security: Ensure only authorized users of The Fortress can generate XDRs
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { 
      sourceAddress, 
      assetFrom, 
      assetTo, 
      amountIn, 
      minAmountOut, 
      path = [], 
      slippagePct = 0.5 
    } = body;

    // Validation
    if (!sourceAddress || !assetFrom || !assetTo || !amountIn || !minAmountOut) {
      return Response.json({ error: "Missing required fields for swap" }, { status: 400 });
    }

    // Load source account sequence number from Horizon (Production)
    const accountRes = await fetch(`${HORIZON}/accounts/${sourceAddress}`);
    if (!accountRes.ok) {
      return Response.json({ 
        error: "Source account not found. Please ensure the wallet is funded with XLM on Mainnet." 
      }, { status: 400 });
    }
    const accountData = await accountRes.json();

    const srcAsset = parseAsset(assetFrom);
    const destAsset = parseAsset(assetTo);

    // Build intermediate path assets if they exist (Stellar allows up to 5)
    const intermediatePath = (path || []).map((p) => parseAsset(p));

    // Slippage calculation: Ensures the user receives at least the expected amount minus tolerance
    // Stellar requires 7 decimal precision for amount strings
    const minOut = (parseFloat(minAmountOut) * (1 - parseFloat(slippagePct) / 100)).toFixed(7);
    const sendAmount = parseFloat(amountIn).toFixed(7);

    // Initialize the Account object correctly
    const stellarAccount = new Account(accountData.id, accountData.sequence);

    // Build the Transaction
    const tx = new TransactionBuilder(stellarAccount, {
      fee: BASE_FEE,
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        Operation.pathPaymentStrictSend({
          sendAsset: srcAsset,
          sendAmount: sendAmount,
          destination: sourceAddress, // Path payments in this context send back to the user's own wallet
          destAsset: destAsset,
          destMin: minOut,
          path: intermediatePath,
        })
      )
      .setTimeout(180) // 3-minute timeout for production reliability
      .build();

    // Log the attempt for The Fortress audit trail
    await base44.asServiceRole.entities.AuditLog.create({
      user_email: user.email,
      event_type: "transaction_attempt",
      action: "BUILD_SWAP_XDR",
      metadata: {
        asset_from: assetFrom.code || "XLM",
        asset_to: assetTo.code || "XLM",
        amount_in: sendAmount,
        min_out: minOut,
        network: "Mainnet"
      },
      severity: "info",
    });

    // Return the XDR in base64 format for the frontend to sign with Freighter/Albedo/WalletConnect
    return Response.json({ 
      success: true,
      xdr: tx.toEnvelope().toXDR("base64"),
      network: "public",
      desc: `Swap ${sendAmount} ${assetFrom.code || 'XLM'} for at least ${minOut} ${assetTo.code || 'XLM'}`
    });

  } catch (error) {
    console.error(`[XDR Build Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});