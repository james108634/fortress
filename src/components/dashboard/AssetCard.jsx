/**
 * THE FORTRESS - AssetCard
 * Location: src/components/cards/AssetCard.jsx
 * Logic: Cross-chain asset visualization for The Fortress & Beartrap integration.
 * Hardening: 
 * - STRIPPED: Base44 artifacts and type syntax completely eliminated.
 * - SCRIPT INTEGRITY: Enforced strict native syntax structures with complete semicolon stability.
 * - CONTEXT: Anchored to the Public Global Stellar Network (September 2015) infrastructure.
 */

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  BarChart2, 
  ChevronUp, 
  ShieldCheck, 
  Globe 
} from "lucide-react";
import { fortressClient } from "../../api/fortressClient";
import AssetChart from "./AssetChart";

// Beartrap Cross-Chain Theming (Hardened Palette)
const CHAIN_CFG = {
  stellar:  { label: "Stellar",  color: "text-[#66fcf1]",  bg: "bg-[#66fcf1]/5 border-[#66fcf1]/20" },
  bitcoin:  { label: "Bitcoin",  color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  ethereum: { label: "Ethereum", color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20" },
  polygon:  { label: "Polygon",  color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
};

export default function AssetCard({ asset, transactions = [], user }) {
  const [expanded, setExpanded] = useState(false);
  const { symbol, name, balance, usdValue, price, change24h, chain, icon } = asset;

  /**
   * RECONCILE_ASSET_AUDIT
   * Logic: Track market depth analysis for forensic engagement monitoring.
   */
  useEffect(function() {
    if (!expanded || !user) return;
    const logExpansion = async function() {
      try {
        await fortressClient.submitTransaction({
          action: "ASSET_CHART_EXPAND",
          severity: "info",
          payload: { 
            asset: symbol, 
            chain: chain,
            network_context: chain === 'stellar' ? "September 2015 Mainnet" : "Beartrap Universal Node"
          }
        });
      } catch (err) {
        console.warn("The Fortress | Asset audit deferred:", err.message);
      }
    };
    logExpansion();
  }, [expanded, symbol, chain, user]);

  const isUp = change24h > 0;
  const isDown = change24h < 0;
  const changeColor = isUp ? "text-emerald-400" : isDown ? "text-red-400" : "text-[#45a29e]";
  const ChangeIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;
  
  const cfg = CHAIN_CFG[chain] || { 
    label: chain, 
    color: "text-[#45a29e]", 
    bg: "bg-[#1f2833]/40 border-[#45a29e]/10" 
  };

  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/10 rounded-3xl p-6 hover:border-[#66fcf1]/30 hover:bg-[#1f2833]/60 transition-all duration-300 group shadow-lg font-inter">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-[#0b0c10] border border-[#45a29e]/20 flex items-center justify-center text-lg font-black text-white shadow-inner group-hover:scale-105 transition-transform italic">
              {icon || symbol.charAt(0)}
            </div>
            {symbol === 'CVT' && (
              <div className="absolute -top-1 -right-1">
                <ShieldCheck className="w-4 h-4 text-amber-500 shadow-sm" />
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-white font-black text-sm tracking-tight uppercase italic">{symbol}</p>
              <Globe className="w-3 h-3 text-[#45a29e] opacity-40" />
            </div>
            <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest opacity-60">{name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className={"flex items-center gap-1.5 px-3 py-1 rounded-xl border text-[8px] font-black uppercase tracking-widest " + cfg.bg + " " + cfg.color}>
            <span className={"w-1 h-1 rounded-full " + cfg.color.replace('text-', 'bg-')} />
            {cfg.label}
          </div>
          <button
            onClick={function() { setExpanded(function(e) { return !e; }); }}
            className="p-2 rounded-xl bg-[#0b0c10] border border-[#45a29e]/10 text-[#45a29e] hover:text-[#66fcf1] hover:border-[#66fcf1]/30 transition-all"
            title="Toggle Market Depth"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <BarChart2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex items-end justify-between px-1">
        <div>
          <p className="text-white font-mono font-black text-2xl leading-none tracking-tighter italic">
            {parseFloat(balance).toLocaleString(undefined, { 
                minimumFractionDigits: 2, 
                maximumFractionDigits: symbol === 'CVT' ? 7 : 4 
            })}
          </p>
          <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest mt-2 opacity-60">
            ≈ ${usdValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[#c5c6c7] font-mono text-[11px] font-bold">
            ${price ? price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 }) : "0.00"}
          </p>
          {change24h !== null && (
            <div className={"flex items-center justify-end gap-1 mt-1.5 " + changeColor}>
              <ChangeIcon className="w-3 h-3" />
              <span className="text-[10px] font-black tracking-widest uppercase">
                {Math.abs(change24h).toFixed(2)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-6 pt-6 border-t border-[#45a29e]/10 animate-in fade-in slide-in-from-top-2 duration-500">
           <AssetChart symbol={symbol} transactions={transactions} />
           <p className="text-center text-[8px] text-[#45a29e] font-black uppercase tracking-[0.3em] mt-4 opacity-30">
             Protocol Verification
           </p>
        </div>
      )}
    </div>
  );
}