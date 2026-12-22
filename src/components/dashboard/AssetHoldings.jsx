/**
 * THE FORTRESS - AssetHoldings
 * Location: src/components/dashboard/AssetHoldings.jsx
 * Logic: Real-time inventory of Stellar-native and wrapped assets.
 * Hardening: 
 * - STRIPPED: Base44 artifacts and type syntax overhead completely removed.
 * - PRODUCTION: Pure JS migration with explicit semicolon and variable integrity.
 * - CONTEXT: Grounded in the Public Global Stellar Network (September 2015) precision.
 */

import React, { useState, useEffect, useMemo } from "react";
import { Loader2, Coins, ShieldCheck, Globe, Fingerprint } from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

// Fortress Production Asset Palette
const ASSET_COLORS = [
  "from-[#66fcf1]/20 to-[#66fcf1]/5 border-[#66fcf1]/30 text-[#66fcf1]",
  "from-[#45a29e]/20 to-[#45a29e]/5 border-[#45a29e]/30 text-[#45a29e]",
  "from-amber-400/20 to-amber-600/20 border-amber-400/30 text-amber-400",
  "from-purple-400/20 to-purple-600/20 border-purple-400/30 text-purple-400",
  "from-[#c5c6c7]/20 to-[#c5c6c7]/5 border-[#c5c6c7]/30 text-[#c5c6c7]",
];

function assetLabel(b) {
  if (b.asset_type === "native") { return "XLM"; }
  return b.asset_code || b.asset_type;
}

function issuerShort(issuer) {
  if (!issuer) { return "Network Native"; }
  return issuer.slice(0, 8) + "..." + issuer.slice(-8);
}

export default function AssetHoldings({ address, user } = {}) {
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(function() {
    let cancelled = false;
    setLoading(true);
    
    // Logic: Direct Horizon synchronization for the vault coordinates
    fetch("https://horizon.stellar.org/accounts/" + address)
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (cancelled) { return; }
        const bal = data.balances || [];
        setBalances(bal);

        // Forensic Audit Logging via Unified Client
        if (user && bal.length > 0) {
          fortressClient.submitTransaction({
            action: "VAULT_INVENTORY_QUERY",
            severity: "info",
            payload: { 
              address: address, 
              asset_count: bal.length,
              network: "September 2015 Mainnet" 
            }
          }).catch(function(e) { console.warn("The Fortress | Audit deferred:", e.message); });
        }
      })
      .catch(function() { 
        if (!cancelled) { setBalances([]); }
      })
      .finally(function() { 
        if (!cancelled) { setLoading(false); }
      });

    return function() { cancelled = true; };
  }, [address, user]);

  // Derived metrics for portfolio distribution
  const totalWeight = useMemo(function() { 
    return balances.reduce(function(s, b) { return s + parseFloat(b.balance || 0); }, 0);
  }, [balances]);

  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/20 rounded-3xl overflow-hidden shadow-2xl font-inter">
      {/* Header */}
      <div className="px-6 py-5 border-b border-[#45a29e]/10 bg-[#0b0c10] flex items-center gap-3">
        <div className="p-2 rounded-xl bg-[#66fcf1]/10 border border-[#66fcf1]/20">
          <Coins className="w-4 h-4 text-[#66fcf1]" />
        </div>
        <div>
          <h3 className="text-white font-black text-sm tracking-tighter uppercase italic">Vault Inventory</h3>
          <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest opacity-60">On-Chain Asset Index</p>
        </div>
        <div className="ml-auto flex items-center gap-2 px-3 py-1 rounded-full bg-[#0b0c10] border border-[#45a29e]/10 shadow-inner">
          <Fingerprint className="w-3 h-3 text-[#45a29e]" />
          <span className="text-[10px] text-white font-mono font-bold">{balances.length} Units</span>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-6 h-6 text-[#66fcf1] animate-spin" />
          <p className="text-[10px] text-[#45a29e] font-black uppercase tracking-[0.3em] animate-pulse">Syncing Ledger</p>
        </div>
      ) : balances.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-center px-10">
          <Globe className="w-8 h-8 text-[#45a29e] opacity-20 mb-4" />
          <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest opacity-40">No trustlines detected on this coordinate.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#45a29e]/10">
          {balances.map(function(b, i) {
            const code = assetLabel(b);
            const amount = parseFloat(b.balance || 0);
            const pct = totalWeight > 0 ? ((amount / totalWeight) * 100).toFixed(1) : 0;
            const colorClass = ASSET_COLORS[i % ASSET_COLORS.length];
            const isCVT = code === 'CVT';

            return (
              <div key={i} className={"px-6 py-5 group transition-colors hover:bg-[#0b0c10]/40 " + (isCVT ? 'bg-[#66fcf1]/5' : '')}>
                <div className="flex items-center gap-4 mb-3">
                  <div className={"relative w-11 h-11 rounded-2xl bg-gradient-to-br " + colorClass.split(" ").slice(0, 2).join(" ") + " border " + colorClass.split(" ")[2] + " flex items-center justify-center text-sm font-black shadow-inner uppercase"}>
                    {code.charAt(0)}
                    {isCVT && (
                       <div className="absolute -top-1.5 -right-1.5 p-1 bg-[#0b0c10] rounded-full border border-amber-500/50 shadow-lg">
                          <ShieldCheck className="w-3 h-3 text-amber-500" />
                       </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-black text-sm tracking-tight uppercase italic">{code}</span>
                        {isCVT && <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/20 font-black uppercase tracking-widest shadow-sm">Verified</span>}
                      </div>
                      <span className="text-white font-mono font-black text-sm tracking-tighter italic">
                        {amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 7 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[#45a29e] text-[10px] font-mono truncate max-w-[150px] opacity-60">
                        {issuerShort(b.asset_issuer)}
                      </span>
                      <span className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest opacity-40">{pct}% Volume</span>
                    </div>
                  </div>
                </div>

                {/* Distribution Bar */}
                <div className="relative h-1.5 bg-[#0b0c10] rounded-full overflow-hidden shadow-inner">
                  <div
                    className={"h-full rounded-full transition-all duration-1000 " + (isCVT ? 'bg-[#66fcf1] shadow-[0_0_12px_rgba(102,252,241,0.5)]' : 'bg-[#45a29e]/40')}
                    style={{ width: pct + "%" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer / Network Grounding */}
      <div className="px-6 py-4 bg-[#0b0c10] border-t border-[#45a29e]/10 flex items-center justify-between">
          <p className="text-[9px] text-[#45a29e] font-black uppercase tracking-[0.2em] opacity-40">The Fortress Asset Custody</p>
          <p className="text-[9px] text-[#45a29e] font-black italic uppercase tracking-widest opacity-30">September 2015 Mainnet Grounded</p>
      </div>
    </div>
  );
}