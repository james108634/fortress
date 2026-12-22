/**
 * THE FORTRESS - COMPONENT: LPPosition.jsx
 * Location: src/components/amm/LPPosition.jsx
 * Logic: Liquidity pool ownership mapping and performance calculation vectors.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript references for direct runtime execution.
 */

import { Droplets, TrendingUp, BarChart3, Percent, ShieldCheck } from "lucide-react";

function fmt(n, d = 2) {
  if (n === undefined || n === null || isNaN(n)) return "0.00";
  return parseFloat(n).toLocaleString(undefined, { 
    maximumFractionDigits: d,
    minimumFractionDigits: d 
  });
}

export default function LPPosition({ shareValue, shareCount, poolTVL, feesEarned, apy, loading }) {
  const hasLP = shareCount && parseFloat(shareCount) > 0;

  // Safe percentage calculation for Mainnet reserves
  const sharePct = poolTVL > 0 && shareValue 
    ? ((parseFloat(shareValue) / parseFloat(poolTVL)) * 100).toFixed(3) 
    : "0.000";

  return (
    <div className="bg-[#0e0e16]/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 shadow-lg shadow-purple-500/5">
            <Droplets className="w-5 h-5 text-purple-400" />
          </div>
          <div className="min-w-0">
            <p className="text-white font-black text-sm uppercase tracking-tighter truncate">AMM LP Position</p>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Liquidity Pool Share</p>
          </div>
        </div>
        {hasLP && (
          <span className="text-[9px] font-black px-2 py-1 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/30 uppercase tracking-widest">
            Active
          </span>
        )}
      </div>

      {/* Stats Grid - Responsive Column Handling */}
      <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Position Value</p>
          <p className="text-purple-400 font-mono font-black text-lg">
            {loading ? "..." : `$${fmt(shareValue)}`}
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">LP Units</p>
          <p className="text-slate-300 font-mono font-black text-base truncate">
            {loading ? "..." : `${fmt(shareCount, 0)}`} <span className="text-[10px] text-slate-600 font-bold">LP</span>
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1 flex items-center gap-1">
            <Percent className="w-3 h-3" /> Ownership
          </p>
          <p className="text-slate-300 font-mono font-black text-base">
            {loading ? "..." : `${sharePct}%`}
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">30D Fees</p>
          <p className="text-emerald-400 font-mono font-black text-base">
            {loading ? "..." : `$${fmt(feesEarned)}`}
          </p>
        </div>
      </div>

      {/* APY & Network Banner */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-purple-500/5 border border-purple-500/10 rounded-xl px-4 py-4">
        <div className="flex items-center gap-3 flex-1">
          <BarChart3 className="w-5 h-5 text-purple-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">Est. Performance</p>
            <p className="text-purple-400 font-black text-xs">
              {apy}% APY <span className="text-slate-600 mx-1">|</span> TVL: ${fmt(poolTVL / 1e6, 2)}M
            </p>
          </div>
        </div>
        <TrendingUp className="hidden sm:block w-4 h-4 text-emerald-500/50" />
      </div>

      {/* Production Identity Footer */}
      <div className="flex items-center justify-center gap-2 pt-2 opacity-30">
        <ShieldCheck className="w-3 h-3 text-purple-500" />
        <span className="text-[8px] text-white font-black uppercase tracking-[0.3em]">The Fortress Secure Liquidity</span>
      </div>
      
      <div className="text-center">
        <p className="text-[9px] text-slate-700 font-mono font-bold uppercase tracking-tight">
          Public Global Stellar Network ; September 2015
        </p>
      </div>
    </div>
  );
}