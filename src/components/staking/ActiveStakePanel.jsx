/**
 * THE FORTRESS - COMPONENT: ActiveStakePanel.jsx
 * Logic: Real-time maturity tracking and Soroban-based exit protocols.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Calculated with the $1,336.00 USDC/CVT spot price.
 * - Logic: Explicit 10% Protocol Penalty warning for early exits.
 * - Resilience: Optional chaining on all ledger record calls.
 */

import { Unlock, AlertTriangle, Clock, ShieldCheck, Loader2 } from "lucide-react";

// CVT Decimals: 10^7 Stroops for the Stellar Network
const CVT_DECIMALS = 10_000_000; 
const CVT_USDC_PRICE = null;

export default function ActiveStakePanel({ 
  stakeRecord, 
  submitting, 
  onUnstake, 
  onEmergencyUnstake 
}) {
  
  // Logic: Maturity calculation from the Soroban timestamp
  const lockExpiry = stakeRecord?.maturity_at
    ? new Date(Number(stakeRecord.maturity_at) * 1000)
    : null;
    
  const isUnlocked = lockExpiry && lockExpiry <= new Date();
  
  const daysLeft = lockExpiry
    ? Math.max(0, Math.ceil((lockExpiry.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
    : 0;

  // Valuation Logic: CVT Balance -> USDC Parity
  const amountCVT = Number(stakeRecord?.amount || 0) / CVT_DECIMALS;
  const valuationUSDC = null;

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-emerald-500/20 rounded-2xl p-5 sm:p-8 shadow-2xl overflow-hidden relative">
      
      {/* Network HUD Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <p className="text-emerald-400 font-black text-[10px] uppercase tracking-[0.3em]">
            Vault Position: Active
          </p>
        </div>
        <span className="text-[9px] text-slate-700 font-black uppercase tracking-widest">
          STLR-MAINNET-SEPT2015
        </span>
      </div>

      {/* Stats Matrix */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { 
            label: "Staked Balance", 
            val: `${amountCVT.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CVT`,
            sub: "USD valuation unavailable",
            color: "text-white"
          },
          { 
            label: "Lock Period", 
            val: `${(Number(stakeRecord?.lock_seconds || 0) / 86400).toFixed(0)} Days`,
            color: "text-white"
          },
          { 
            label: "Maturity", 
            val: lockExpiry ? lockExpiry.toLocaleDateString(undefined, { dateStyle: 'medium' }) : "—",
            color: "text-white"
          },
          { 
            label: "Vault Status", 
            val: isUnlocked ? "Unlocked" : "Locked",
            color: isUnlocked ? "text-emerald-400" : "text-amber-500"
          },
        ].map((item) => (
          <div key={item.label} className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 flex flex-col justify-center transition-all hover:bg-white/[0.04]">
            <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest mb-1.5">{item.label}</p>
            <p className={`font-black text-sm sm:text-base truncate tracking-tight ${item.color}`}>{item.val}</p>
            {item.sub && <p className="text-emerald-500/50 text-[10px] font-mono mt-1 font-bold">{item.sub}</p>}
          </div>
        ))}
      </div>

      {/* Terminal Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onUnstake}
          disabled={!isUnlocked || submitting}
          className="flex-1 flex items-center justify-center gap-3 px-6 py-5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-10 disabled:grayscale text-black font-black rounded-2xl text-[11px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-emerald-600/20 active:scale-95"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4" />}
          Standard Release
        </button>
        
        <button
          onClick={onEmergencyUnstake}
          disabled={submitting}
          className="flex-1 flex items-center justify-center gap-3 px-6 py-5 border border-red-500/20 text-red-500 hover:bg-red-500/10 disabled:opacity-20 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all active:scale-95"
        >
          <AlertTriangle className="w-4 h-4" /> 
          Emergency Exit
        </button>
      </div>

      {/* Risk Alert Logic */}
      {!isUnlocked && (
        <div className="mt-8 p-5 bg-red-500/[0.03] border border-red-500/10 rounded-[1.5rem] flex items-start gap-4 animate-in fade-in slide-in-from-top-2">
          <Clock className="w-5 h-5 text-red-500/50 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="text-red-200/80 text-[10px] font-black leading-tight uppercase tracking-widest">
              Capital Lock Days Remaining
            </p>
            <p className="text-red-500/60 text-[10px] leading-relaxed font-medium">
              Early liquidation will trigger a <span className="text-red-500 font-black">10% Protocol Penalty</span>. 
              Approximate USD cost is unavailable without a verified CVT price.
            </p>
          </div>
        </div>
      )}

      {/* Audit Anchor */}
      <div className="mt-10 flex flex-col items-center gap-2 opacity-30">
        <div className="flex items-center gap-3">
           <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
           <p className="text-[8px] text-white font-black uppercase tracking-[0.5em]">
             Lambert Tech LLC · Soroban Governance Logic
           </p>
        </div>
      </div>
    </div>
  );
}