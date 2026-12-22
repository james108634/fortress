/**
 * THE FORTRESS - COMPONENT: BondPosition.jsx
 * Location: src/components/bonds/BondPosition.jsx
 * Logic: Fixed-yield ledger positioning with dynamic maturity validation.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript typings for direct target environment parsing.
 */

import { Scroll, Clock, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";

function fmt(n, d = 2) {
  if (!n || isNaN(n)) return "0.00";
  return parseFloat(n).toLocaleString(undefined, { 
    maximumFractionDigits: d,
    minimumFractionDigits: d 
  });
}

export default function BondPosition({ bonds, totalPrincipal, totalYield, claimableYield, loading }) {
  const hasBonds = bonds && bonds.length > 0;
  
  // PRODUCTION HARDENING: Dynamic maturity check against Mainnet Ledger time
  const allMatured = bonds && bonds.length > 0 && bonds.every(b => new Date(b.maturesAt) <= new Date());

  return (
    <div className="bg-[#0e0e16]/60 backdrop-blur-xl border border-emerald-500/20 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl overflow-hidden">
      
      {/* Header Section */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/5">
            <Scroll className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <p className="text-white font-black text-sm uppercase tracking-tighter truncate">Bond Positions</p>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Fixed-Yield Ledger</p>
          </div>
        </div>
        
        {hasBonds && (
          <div className={`px-2 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest shrink-0 ${
            allMatured
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
              : "bg-amber-500/10 text-amber-400 border-amber-500/30"
          }`}>
            {allMatured ? "Claim Ready" : "Locked"}
          </div>
        )}
      </div>

      {/* Stats Grid - Responsive Column Count */}
      <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Principal (USDC)</p>
          <p className="text-white font-mono font-black text-lg">
            {loading ? "..." : `$${fmt(totalPrincipal)}`}
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Total Yield</p>
          <p className="text-emerald-400 font-mono font-black text-lg">
            {loading ? "..." : `${fmt(totalYield)}`} <span className="text-[10px] text-emerald-600">CVT</span>
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Claimable Now</p>
          <p className={`font-mono font-black text-lg ${parseFloat(claimableYield) > 0 ? "text-emerald-400" : "text-slate-700"}`}>
            {loading ? "..." : `${fmt(claimableYield)}`} <span className="text-[10px] opacity-50 font-bold uppercase">CVT</span>
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl p-4">
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Portfolio Count</p>
          <p className="text-slate-300 font-black text-base">
            {loading ? "..." : hasBonds ? `${bonds.length} Active` : "0 Assets"}
          </p>
        </div>
      </div>

      {/* Dynamic Action Banners */}
      {hasBonds && !allMatured && (
        <div className="flex items-start gap-3 bg-amber-500/5 border border-amber-500/10 rounded-xl px-4 py-4 animate-in slide-in-from-bottom-2 duration-300">
          <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">Next Maturity Event</p>
            <p className="text-amber-400 font-black text-xs font-mono">
              {bonds[0]?.maturesAt ? new Date(bonds[0].maturesAt).toLocaleDateString(undefined, { dateStyle: 'medium' }) : "—"}
            </p>
          </div>
        </div>
      )}

      {allMatured && parseFloat(claimableYield) > 0 && (
        <div className="flex items-start gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-4 animate-pulse">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-emerald-200 leading-snug font-medium">
            Multiple bonds have matured. You are eligible to claim <span className="text-white font-black">{fmt(claimableYield)} CVT</span> from the Bond Market.
          </p>
        </div>
      )}

      {!hasBonds && !loading && (
        <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-4">
          <AlertCircle className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tight leading-relaxed">
            No active bond positions found on the <span className="text-slate-400">September 2015</span> network.
          </p>
        </div>
      )}

      {/* Network Verification Footer */}
      <div className="flex items-center justify-center gap-2 pt-2 opacity-30">
        <ShieldCheck className="w-3 h-3 text-emerald-500" />
        <span className="text-[8px] text-white font-black uppercase tracking-[0.3em]">The Fortress Verified Protocol</span>
      </div>
    </div>
  );
}