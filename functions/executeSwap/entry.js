/**
 * buildSwapTransaction
 * Generates an unsigned XDR for a PathPaymentStrictSend operation.
 * Network: Public Global Stellar Network ; September 2015
 * * This allows users to trade a fixed amount of a source asset (e.g., XLM) 
 * for a minimum amount of a destination asset (e.g., CVT).
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import * as StellarSdk from 'npm:@stellar/stellar-sdk@12.3.0';

const HORIZON_URL = "https://horizon.stellar.org";
const server = new StellarSdk.Horizon.Server(HORIZON_URL);

// Grounded in the correct September 2015 Mainnet Passphrase
const NETWORK_PASSPHRASE = StellarSdk.Networks.PUBLIC; 

/**
 * Utility to ensure asset code/issuer combinations are valid for Mainnet
 */
function buildAsset(code, issuer) {
  if (!code || code === "XLM" || !issuer) return StellarSdk.Asset.native();
  return new StellarSdk.Asset(code, issuer);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Security: Authenticated Fortress users only
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await req.json();
    const { from_asset, to_asset, from_amount, min_received, path, source_account } = payload;

    // Hardened Input Validation
    if (!from_asset || !to_asset || !from_amount) {
      return Response.json({ 
        error: "Missing parameters: from_asset, to_asset, and from_amount are mandatory." 
      }, { status: 400 });
    }

    const sendAsset = buildAsset(from_asset.code, from_asset.issuer);
    const destAsset = buildAsset(to_asset.code,   to_asset.issuer);

    // Map the trade path (Max 5 intermediate assets allowed by Stellar)
    const pathAssets = (path || []).map((p) => buildAsset(p.asset_code, p.asset_issuer));

    // The account address must be provided by the frontend (Freighter/Albedo address)
    const accountAddress = source_account;
    if (!accountAddress) {
      return Response.json({ error: "source_account (G-Address) is required." }, { status: 400 });
    }

    let account;
    try {
      // Fetch account state from Mainnet
      account = await server.loadAccount(accountAddress);
    } catch {
      return Response.json({
        success: false,
        error: "Source account not found on Stellar Mainnet. Ensure the wallet is funded.",
        swap_details: { from_asset, to_asset, from_amount, min_received },
      }, { status: 422 });
    }

    // Dynamic Fee Hardening: Fetch current network base fee and add a buffer for surge pricing
    const networkFee = await server.fetchBaseFee();
    const hardenedFee = String(networkFee * 10); // Buffer to ensure inclusion during high congestion

    const transaction = new StellarSdk.TransactionBuilder(account, {
      fee: hardenedFee,
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        StellarSdk.Operation.pathPaymentStrictSend({
          sendAsset,
          sendAmount:   String(from_amount),
          destination:  accountAddress, // Swapped assets arrive in the sender's wallet
          destAsset,
          destMin:      min_received || "0.0000001",
          path:         pathAssets,
        })
      )
      .setTimeout(180) // 3-minute window for the user to review and sign in their wallet app
      .build();

    const xdr = transaction.toXDR();

    // Log the event to our hardened AuditLog (using the JSON Object metadata)
    await base44.asServiceRole.entities.AuditLog.create({
      timestamp: new Date().toISOString(),
      user_email:  user.email,
      user_id:     user.id,
      event_type:  "transaction_attempt",
      action:      "BUILD_SWAP_XDR",
      metadata: { 
        from: from_asset.code, 
        to: to_asset.code, 
        amount: from_amount, 
        min_out: min_received,
        network: "Public Global Stellar Network ; September 2015"
      },
      severity:    "info"
    });

    return Response.json({
      success: true,
      unsigned_xdr: xdr,
      message: "Swap transaction prepared for signing.",
      network: "public",
      swap_details: { from_asset, to_asset, from_amount, min_received },
    });

  } catch (error) {
    console.error(`[Swap Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});