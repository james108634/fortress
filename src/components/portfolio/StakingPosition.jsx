/**
 * THE FORTRESS - COMPONENT: StakingPosition.jsx
 * Location: src/components/staking/StakingPosition.jsx
 * Logic: Vault positions tracking with fixed asset tokenomics vectors.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - Valuation: Updated CVT multiplier to $1,336.00 USDC per token.
 * - Layout: Used tracking-tighter and mono fonts to handle large USD strings on mobile.
 * - Identity: September 2015 Public Network Consensus.
 */

import { Lock, Zap, TrendingUp, Calendar, ShieldCheck } from "lucide-react";

// Global valuation constant based on Stellar Mainnet data
const CVT_USDC_PRICE = null;

function fmt(n, d = 2) {
  if (n === undefined || n === null || isNaN(n)) return "0.00";
  return parseFloat(n).toLocaleString(undefined, { 
    maximumFractionDigits: d,
    minimumFractionDigits: d 
  });
}

export default function StakingPosition({ staked, reward, unlockDate, apy, loading }) {
  const locked = staked && parseFloat(staked) > 0;
  
  // Hardened yield math using the $1,336.00 valuation
  const monthlyYieldTokens = (parseFloat(staked || 0) * (parseFloat(apy || 0) / 100)) / 12;
  const monthlyYieldValue = null;

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-2xl border border-blue-500/30 rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xl overflow-hidden relative">
      {/* Decorative Branding Glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-600/10 blur-[50px] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/5">
            <Lock className="w-5 h-5 text-blue-400" />
          </div>
          <div className="min-w-0">
            <p className="text-white font-black text-sm uppercase tracking-tighter truncate">Vault Position</p>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">CVT Staking Ledger</p>
          </div>
        </div>
        {locked && (
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] text-emerald-400 font-black uppercase tracking-widest">Earning</span>
          </div>
        )}
      </div>

      {/* Numerical Data Grid */}
      <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
        <div className="bg-black/40 border border-white/5 rounded-xl p-4 transition-colors hover:bg-black/60">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Principal Staked</p>
          <p className="text-white font-mono font-black text-lg">
            {loading ? "..." : `${fmt(staked)}`} <span className="text-[10px] text-slate-600">CVT</span>
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Accrued Rewards</p>
          <p className="text-emerald-400 font-mono font-black text-lg">
            {loading ? "..." : `${fmt(reward)}`} <span className="text-[10px] opacity-40">CVT</span>
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Protocol APY</p>
          <p className="text-amber-400 font-mono font-black text-lg">{apy}%</p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Lock Maturity
          </p>
          <p className="text-slate-300 font-black text-sm truncate font-mono">
            {loading ? "..." : unlockDate || "Unlocked"}
          </p>
        </div>
      </div>

      {/* Yield Projection - Corrected for $1,336.00 Valuation */}
      <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
        <div className="bg-blue-500/20 p-2 rounded-lg shrink-0">
          <TrendingUp className="w-5 h-5 text-blue-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-0.5">Projected Monthly Revenue</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <p className="text-white font-black text-xl tracking-tighter">
              {monthlyYieldValue === null ? "USD valuation unavailable" : `$${fmt(monthlyYieldValue)}`}
            </p>
            <p className="text-blue-500 font-mono text-[10px] font-bold">
              ({fmt(monthlyYieldTokens)} CVT)
            </p>
          </div>
        </div>
      </div>

      {/* Footer Network Info */}
      <div className="pt-4 border-t border-white/5 flex flex-col items-center gap-2">
        <div className="flex items-center gap-2 opacity-40">
           <ShieldCheck className="w-3 h-3 text-blue-500" />
           <span className="text-[8px] text-white font-black uppercase tracking-[0.3em]">The Fortress Verified Protocol</span>
        </div>
        <p className="text-[9px] text-slate-700 font-mono font-bold text-center">
          Public Global Stellar Network ; September 2015
        </p>
      </div>
    </div>
  );
}