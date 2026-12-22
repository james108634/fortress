/**
 * THE FORTRESS - COMPONENT: PortfolioSummary.jsx
 * Location: src/components/dashboard/PortfolioSummary.jsx
 * Logic: Multi-asset net worth evaluation vectors and ledger alignment mapping.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript references for clean remote cPanel execution.
 */

import { TrendingUp, DollarSign, Target, Zap, ShieldCheck } from "lucide-react";

function fmt(n, d = 2) {
  if (n === undefined || n === null || isNaN(n)) return "0.00";
  return parseFloat(n).toLocaleString(undefined, { 
    maximumFractionDigits: d,
    minimumFractionDigits: d 
  });
}

export default function PortfolioSummary({ totalValue, dayChange, allTimeGain, loading }) {
  const dayPct = totalValue > 0 ? ((dayChange / totalValue) * 100).toFixed(2) : "0.00";

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-amber-500/20 rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl pointer-events-none" />
      
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div className="min-w-0 w-full">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Net Worth (USDC)</p>
          <p className="text-4xl sm:text-5xl font-black text-white tracking-tighter truncate">
            {loading ? "..." : `$${fmt(totalValue, 0)}`}
          </p>
        </div>
        <div className="flex flex-col items-start sm:items-end shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className={`text-sm font-black font-mono ${dayChange >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {dayChange >= 0 ? "+" : ""}{fmt(dayChange)} ({dayPct}%)
            </span>
          </div>
          <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">24h Performance</p>
        </div>
      </div>

      {/* Stats Grid - Hardened for 3 columns on small mobile */}
      <div className="grid grid-cols-1 xs:grid-cols-3 gap-3">
        {[
          { icon: DollarSign, label: "Day PNL", value: dayChange >= 0 ? `+$${fmt(dayChange)}` : `-$${fmt(Math.abs(dayChange))}`, color: dayChange >= 0 ? "text-emerald-400" : "text-red-400" },
          { icon: TrendingUp, label: "Total ROI", value: allTimeGain >= 0 ? `+$${fmt(allTimeGain)}` : `-$${fmt(Math.abs(allTimeGain))}`, color: allTimeGain >= 0 ? "text-emerald-400" : "text-red-400" },
          { icon: Target,   label: "Growth %", value: totalValue > 0 ? `${((allTimeGain / totalValue) * 100).toFixed(1)}%` : "0.0%", color: "text-amber-400" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white/[0.03] border border-white/5 rounded-xl p-3 text-center transition-all hover:bg-white/[0.05]">
            <Icon className={`w-3.5 h-3.5 mx-auto mb-2 ${color}`} />
            <p className={`font-black text-xs sm:text-sm font-mono truncate ${color}`}>{value}</p>
            <p className="text-slate-600 text-[9px] font-bold uppercase tracking-tighter mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Allocation & Sync Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-white/5">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Portfolio Allocation</p>
            <p className="text-[10px] text-slate-600 font-mono">CVT / USDC Balanced</p>
          </div>
          <div className="flex h-2 rounded-full overflow-hidden bg-white/5">
             <div className="bg-blue-500 w-[35%] h-full" />
             <div className="bg-purple-500 w-[45%] h-full" />
             <div className="bg-emerald-500 w-[20%] h-full" />
          </div>
          <div className="flex gap-4">
             <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /><span className="text-[10px] text-slate-500 font-bold">Staking 35%</span></div>
             <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-purple-500" /><span className="text-[10px] text-slate-500 font-bold">LP 45%</span></div>
             <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /><span className="text-[10px] text-slate-500 font-bold">Bonds 20%</span></div>
          </div>
        </div>

        <div className="flex flex-col justify-end items-start md:items-end space-y-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-[10px] font-black uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            September 2015 Mainnet Synced
          </div>
          <div className="flex items-center gap-1.5 opacity-30">
            <ShieldCheck className="w-3 h-3 text-white" />
            <span className="text-[8px] text-white font-black uppercase tracking-[0.2em]">The Fortress Secure Vault</span>
          </div>
        </div>
      </div>
    </div>
  );
}