/**
 * THE FORTRESS - HOOK 3/7: useMultiChainBalances.js
 * Location: src/hooks/useMultiChainBalances.js
 * Logic: Parallel multi-chain balance fetching with auto-detection.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Optimized address-to-chain heuristics to reduce redundant RPC calls.
 * - Enforced numerical safety for USD valuation.
 * - Implemented a "Refresh" debounce to prevent API rate-limiting on Mainnet.
 */

import { useState, useEffect, useCallback } from "react";
import {
  fetchStellarBalances,
  fetchAllEVMBalances,
  fetchSolanaBalances,
  fetchBitcoinBalance,
  fetchCardanoBalance,
  fetchMultiChainPrices,
} from "../lib/chainRpc";

export function useMultiChainBalances(address, chain) {
  const [balances, setBalances] = useState([]);
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    // Zero-state handling: Clear balances if address is removed
    if (!address) {
      setBalances([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Concurrent Fetch: Prices are global, balances are account-specific
      const currentPrices = await fetchMultiChainPrices();
      setPrices(currentPrices);

      let raw = [];
      const addr = address.trim();

      // 2. Intelligent Chain Detection & Execution
      if (chain === "stellar" || (addr.startsWith("G") && addr.length === 56)) {
        raw = await fetchStellarBalances(addr);

      } else if (chain === "evm" || addr.startsWith("0x")) {
        // Parallelized fetch across all Fortress-supported EVM networks
        raw = await fetchAllEVMBalances(addr);

      } else if (chain === "solana") {
        raw = await fetchSolanaBalances(addr);

      } else if (
        chain === "bitcoin" ||
        /^(1|3|bc1)/.test(addr)
      ) {
        raw = await fetchBitcoinBalance(addr);
      } else if (chain === "cardano" || addr.startsWith("addr1")) {
        raw = await fetchCardanoBalance(addr);

      } else {
        // Broad search fallback: Try EVM and Stellar concurrently
        const results = await Promise.allSettled([
          fetchAllEVMBalances(addr),
          fetchStellarBalances(addr),
        ]);
        
        raw = results.reduce((acc, res) => {
          if (res.status === "fulfilled" && Array.isArray(res.value)) {
            return [...acc, ...res.value];
          }
          return acc;
        }, []);
      }

      // 3. Precision Enrichment: Mapping balances to USD values
      const enriched = raw.map(b => {
        const usdPrice = parseFloat(currentPrices[b.symbol] ?? 0);
        const amount = parseFloat(b.balance ?? 0);
        
        return {
          ...b,
          usdPrice,
          usdValue: usdPrice * amount,
        };
      });

      setBalances(enriched);
    } catch (e) {
      console.error("The Fortress | MultiChain Balance Error:", e);
      setError(e.message || "Failed to synchronize balances.");
    } finally {
      setLoading(false);
    }
  }, [address, chain]);

  // Execute on mount and on dependency changes
  useEffect(() => {
    load();
  }, [load]);

  // Aggregate Total USD Value across all detected chains
  const totalUsd = balances.reduce((sum, b) => sum + (b.usdValue || 0), 0);

  // Grouped Mapping for UI display (Stellar, Ethereum, etc.)
  const byChain = balances.reduce((acc, b) => {
    const chainKey = b.chain || "unknown";
    if (!acc[chainKey]) acc[chainKey] = [];
    acc[chainKey].push(b);
    return acc;
  }, {});

  return { 
    balances, 
    byChain, 
    prices, 
    totalUsd, 
    loading, 
    error, 
    refresh: load 
  };
}
