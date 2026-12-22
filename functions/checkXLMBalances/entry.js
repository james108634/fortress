/**
 * getWalletBalances
 * Fetches real-time XLM and CVT balances for a list of Stellar addresses.
 * Network: Public Global Stellar Network ; September 2015
 * * Expected payload:
 * {
 * "addresses": ["G...", "G..."]
 * }
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const HORIZON_URL = "https://horizon.stellar.org";
const CVT_ISSUER = "GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO"; // Conviction by James Lambert

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Security: Ensure the caller is an authenticated member of The Fortress
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { addresses } = body;

    if (!Array.isArray(addresses) || addresses.length === 0) {
      return Response.json({ error: "A non-empty addresses array is required." }, { status: 400 });
    }

    const results = [];
    const now = new Date().toISOString();

    for (const address of addresses) {
      try {
        // Fetch account data from Stellar Mainnet (September 2015)
        const res = await fetch(`${HORIZON_URL}/accounts/${address}`, {
          signal: AbortSignal.timeout(5000) // 5-second timeout for production reliability
        });

        if (!res.ok) {
          results.push({ 
            address, 
            xlm_balance: 0, 
            cvt_balance: 0, 
            active: false,
            error: res.status === 404 ? "Account not funded/found" : `Horizon Error: ${res.status}` 
          });
          continue;
        }

        const data = await res.json();

        // Extract Native XLM
        const xlmBalanceStr = data.balances?.find((b) => b.asset_type === "native")?.balance || "0";
        
        // Extract CVT Balance
        const cvtBalanceStr = data.balances?.find((b) => 
          b.asset_code === "CVT" && b.asset_issuer === CVT_ISSUER
        )?.balance || "0";

        results.push({
          address,
          xlm_balance: parseFloat(xlmBalanceStr),
          cvt_balance: parseFloat(cvtBalanceStr),
          active: true,
          subentry_count: data.subentry_count, // Useful for checking trustline/offer capacity
          last_modified_ledger: data.last_modified_ledger
        });

      } catch (err) {
        results.push({ 
          address, 
          xlm_balance: null, 
          cvt_balance: null, 
          error: err.name === "TimeoutError" ? "Request timed out" : err.message 
        });
      }
    }

    // Log the batch check to our hardened AuditLog
    await base44.asServiceRole.entities.AuditLog.create({
      timestamp: now,
      user_email: user.email,
      event_type: "api_call",
      action: "WALLET_BALANCE_CHECK",
      metadata: {
        address_count: addresses.length,
        network: "Public Global Stellar Network ; September 2015",
        results_summary: results.map(r => ({ addr: r.address ? r.address.slice(0, 8) : "", xlm: r.xlm_balance }))
      },
      severity: "info"
    });

    return Response.json({ 
      success: true,
      network: "Public Global Stellar Network ; September 2015",
      results 
    });

  } catch (error) {
    console.error(`[Balance Check Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});