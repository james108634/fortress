/**
 * THE FORTRESS - HOOK 2/7: useAccountMonitor.js
 * Location: src/hooks/useAccountMonitor.js
 * Logic: Multi-chain monitor for yield thresholds and price volatility.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Added comprehensive dependency tracking to prevent stale closures.
 * - Implemented a re-arming mechanism for alerts to prevent notification spam.
 * - Enforced safe numerical parsing for price calculations.
 */

import { useEffect, useRef } from "react";
import { fetchAllBalances, fetchMultiChainPrices } from "../lib/chainRpc";

const POLL_MS = 60000;
const YIELD_SYMBOLS = ["yXLM", "AQUA", "SHX", "XLMX"];

// Native tokens to monitor per chain for volatility
const WATCH_SYMBOL = { 
  stellar: "XLM", 
  evm: "ETH", 
  solana: "SOL", 
  bitcoin: "BTC" 
};

export function useAccountMonitor({ address, chain, thresholds, addNotification }) {
  const prevPrices = useRef({});
  const alerted = useRef({ yield: {}, volatility: {} });

  useEffect(() => {
    // Immediate exit if core dependencies are missing
    if (!address || !addNotification) return;

    // Reset alert states when switching accounts or chains
    alerted.current = { yield: {}, volatility: {} };
    prevPrices.current = {};

    const activeChain = chain || "stellar";

    async function poll() {
      try {
        const [balances, prices] = await Promise.all([
          fetchAllBalances(address, activeChain),
          fetchMultiChainPrices(),
        ]);

        if (!balances || !prices) return;

        // 1. Yield Threshold Logic (Focused on Stellar Ecosystem)
        if (activeChain === "stellar") {
          for (const b of balances) {
            if (!YIELD_SYMBOLS.includes(b.symbol)) continue;

            const price = parseFloat(prices[b.symbol] || prices.XLM || 0);
            const usdVal = price * parseFloat(b.balance);
            const minUsd = thresholds.yieldMinUsd ?? 10;

            if (usdVal > 0 && usdVal < minUsd && !alerted.current.yield[b.symbol]) {
              alerted.current.yield[b.symbol] = true;
              addNotification({
                type: "yield_warning",
                title: `Low Yield Balance: ${b.symbol}`,
                body: `Your ${b.symbol} balance is $${usdVal.toFixed(2)}, below the $${minUsd} threshold.`,
              });
            } else if (usdVal >= minUsd) {
              // Reset alert if balance is replenished
              alerted.current.yield[b.symbol] = false;
            }
          }
        }

        // 2. Price Volatility Engine
        const watchSym = WATCH_SYMBOL[activeChain] || "XLM";
        const currentPrice = parseFloat(prices[watchSym]);
        const prevPrice = prevPrices.current[watchSym];

        if (currentPrice && prevPrice) {
          const movePct = Math.abs((currentPrice - prevPrice) / prevPrice) * 100;
          const threshold = thresholds.volatilityPct ?? 5;

          if (movePct >= threshold && !alerted.current.volatility[watchSym]) {
            alerted.current.volatility[watchSym] = true;
            const direction = currentPrice > prevPrice ? "▲ surged" : "▼ dropped";
            
            addNotification({
              type: "volatility",
              title: `${watchSym} Price Alert`,
              body: `${watchSym} has ${direction} ${movePct.toFixed(2)}% (Current: $${currentPrice.toFixed(4)}).`,
            });

            // Re-arm after 10 minutes to maintain "Fortress" quietude
            setTimeout(() => { 
              if (alerted.current) alerted.current.volatility[watchSym] = false; 
            }, 10 * 60000);
          }
        }

        // Always update the reference price for the next comparison
        if (currentPrice) {
          prevPrices.current[watchSym] = currentPrice;
        }

      } catch (error) {
        // Silently log for development, but keep dashboard stable
        console.error("The Fortress | Account Monitor Error:", error);
      }
    }

    // Execution Schedule: Staggered start to prevent load spikes
    const timer = setTimeout(poll, 5000); 
    const interval = setInterval(poll, POLL_MS);

    return () => { 
      clearTimeout(timer); 
      clearInterval(interval); 
    };
  }, [address, chain, thresholds, addNotification]);
}