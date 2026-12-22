/**
 * THE FORTRESS - HOOK 5/7: useStellarBalance.js
 * Location: src/hooks/useStellarBalance.js
 * Logic: Real-time Mainnet balance tracking for XLM and CVT.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Switched to Production Horizon API.
 * - Integrated verified CVT Issuer for asset filtering.
 * - Added Trustline detection to prevent "Missing Asset" UI confusion.
 */

import { useState, useEffect, useCallback } from "react";

const HORIZON_MAINNET = "https://horizon.stellar.org";

// YOUR VERIFIED MAINNET CVT ISSUER
const CVT_ISSUER = "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND";

export function useStellarBalance(address) {
  const [balances, setBalances] = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  const fetchBalances = useCallback(async () => {
    // Basic Stellar Address validation (G... 56 chars)
    if (!address || !address.startsWith("G") || address.length !== 56) {
      setBalances(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${HORIZON_MAINNET}/accounts/${address}`);
      
      if (res.status === 404) {
        // Account exists on ledger but hasn't been funded with the 1 XLM minimum
        setBalances({ xlm: "0", cvt: "0", unfunded: true, needsTrustline: false });
        return;
      }

      if (!res.ok) throw new Error(`Network Stability Error: ${res.status}`);
      
      const data = await res.json();

      // Filter for XLM (Native)
      const xlmEntry = data.balances?.find(b => b.asset_type === "native");
      
      // Filter for CVT specifically from your Issuer
      const cvtEntry = data.balances?.find(
        b => b.asset_code === "CVT" && b.asset_issuer === CVT_ISSUER
      );

      // Check if CVT Trustline exists at all
      const hasCvtTrustline = !!data.balances?.find(
        b => b.asset_code === "CVT" && b.asset_issuer === CVT_ISSUER
      );

      setBalances({
        xlm: xlmEntry?.balance || "0",
        cvt: cvtEntry?.balance || "0",
        raw: data.balances,
        sequence: data.sequence,
        unfunded: false,
        needsTrustline: !hasCvtTrustline,
        subentry_count: data.subentry_count, // Useful for calculating reserve requirements
      });

    } catch (e) {
      console.error("The Fortress | Stellar Balance Sync Failed:", e);
      setError("Sync Error: Please check connection to Horizon.");
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    fetchBalances();
    
    // 30s Polling is standard for Mainnet to avoid Horizon rate limits
    const interval = setInterval(fetchBalances, 30000);
    return () => clearInterval(interval);
  }, [fetchBalances]);

  return { balances, loading, error, refetch: fetchBalances };
}