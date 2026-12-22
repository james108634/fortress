/**
 * verifyContractDeployment
 * Health-check engine for The Fortress smart contract infrastructure.
 * Network: Public Global Stellar Network ; September 2015
 * * This script verifies that the contract IDs set in the environment 
 * are active and recognized by the Soroban RPC.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

// Production RPC Endpoint
const SOROBAN_RPC_URL = "https://mainnet.stellar.validationcloud.io/v1/stellar";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    const now = new Date().toISOString();

    // 1. Hardened Security: Admin Only
    if (!user || user.role !== 'admin') {
      await base44.asServiceRole.entities.AuditLog.create({
        timestamp: now,
        user_email: user?.email || "anonymous",
        event_type: "suspicious",
        action: "UNAUTHORIZED_CONTRACT_VERIFICATION_ATTEMPT",
        severity: "critical",
        flagged: true,
        flag_reason: "Non-admin attempted to access the contract health dashboard."
      });
      return Response.json({ error: 'Forbidden: Admin access required.' }, { status: 403 });
    }

    const contracts = {
      CVT_TOKEN: Deno.env.get('CVT_TOKEN_CONTRACT'),
      AMM_POOL: Deno.env.get('AMM_POOL_CONTRACT'),
      STAKING: Deno.env.get('STAKING_CONTRACT'),
      BOND: Deno.env.get('BOND_CONTRACT'),
    };

    const results = {};

    for (const [name, contractId] of Object.entries(contracts)) {
      if (!contractId) {
        results[name] = { 
          deployed: false, 
          address: null, 
          error: 'Contract ID missing from environment secrets.' 
        };
        continue;
      }

      try {
        /**
         * 2. Robust Verification Logic
         * Instead of a generic Horizon check, we use the Soroban RPC to fetch the 
         * ledger entry for the contract. This is the definitive proof of deployment.
         */
        const rpcResponse = await fetch(SOROBAN_RPC_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "getLedgerEntries",
            params: {
              keys: [
                // We check for the ContractCode entry to see if the logic is on-chain
                {
                  contractCode: {
                    hash: contractId // This assumes the ID is the contract's hash/address
                  }
                }
              ]
            }
          })
        });

        if (rpcResponse.ok) {
          const data = await rpcResponse.json();
          const exists = data.result?.entries && data.result.entries.length > 0;

          results[name] = {
            deployed: exists,
            address: contractId,
            status: exists ? "ACTIVE" : "NOT_FOUND",
            verified_at: now
          };
        } else {
          results[name] = {
            deployed: false,
            address: contractId,
            error: `RPC Error: ${rpcResponse.status}`
          };
        }
      } catch (e) {
        results[name] = {
          deployed: false,
          address: contractId,
          error: e.message
        };
      }
    }

    // 3. Log the Health Check to The Fortress Audit Trail
    await base44.asServiceRole.entities.AuditLog.create({
      timestamp: now,
      user_email: user.email,
      event_type: "admin_action",
      action: "CONTRACT_HEALTH_CHECK",
      metadata: { 
        summary: results,
        network: "Public Global Stellar Network ; September 2015",
        concierge: "A.L.F.R.E.D. Reporting"
      },
      severity: "info"
    });

    return Response.json({ 
      success: true,
      network: "Stellar Mainnet (September 2015)",
      contracts: results, 
      verified_at: now 
    });

  } catch (error) {
    console.error(`[Health Check Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});