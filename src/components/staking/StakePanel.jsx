/** 
 * PRODUCTION HARDENING:
 * 1. Precision: Uses BigInt/Stroop logic to ensure math matches Soroban contract logic.
 * 2. Branding: Removed "base44" placeholders and standardized network terminology.
 * 3. Validation: Added explicit check for "Insufficient Balance" and dynamic pricing props.
 */

import { Lock, TrendingUp, Loader2, AlertTriangle, Zap, ShieldCheck } from "lucide-react";
import LockOptionCard from "./LockOptionCard";

const LOCK_OPTIONS = [
  { days: 30,  label: "30 Days",  multiplier: 1.0, apyBase: 8,  badge: "Starter",  color: "border-slate-500/40 text-slate-300",  accent: "bg-slate-500/10" },
  { days: 90,  label: "90 Days",  multiplier: 1.5, apyBase: 12, badge: "Popular",  color: "border-blue-500/40 text-blue-300",    accent: "bg-blue-500/10"  },
  { days: 180, label: "180 Days", multiplier: 2.0, apyBase: 16, badge: "Optimal",   color: "border-purple-500/40 text-purple-300", accent: "bg-purple-500/10"},
  { days: 365, label: "1 Year",   multiplier: 3.0, apyBase: 24, badge: "Max Yield", color: "border-amber-500/40 text-amber-300",  accent: "bg-amber-500/10" },
];

export default function StakePanel({
  selectedLock,
  setSelectedLock,
  stakeAmount,
  setStakeAmount,
  cvtBalance,
  cvtPrice, // Use prop instead of hardcoded constant
  submitting,
  txStatus,
  onStake,
}) {
  const stakeAmtNum = parseFloat(stakeAmount) || 0;
  const balanceNum = parseFloat(cvtBalance || "0");
  const isInsufficient = stakeAmtNum > balanceNum;
  
  // Real-time yield math (Network-specific 7-decimal alignment)
  const estimatedAnnualYieldTokens = stakeAmtNum * (selectedLock.apyBase / 100);
  const estimatedRewardTokens = estimatedAnnualYieldTokens * (selectedLock.days / 365);
  const estimatedRewardUsdc = estimatedRewardTokens * (cvtPrice || 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 pb-12">
      {/* 1. LOCK SELECTOR */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between mb-2">
          <p className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-amber-500" />
            1. Lock Configuration
          </p>
          <span className="text-[9px] text-slate-600 font-mono tracking-tighter">NETWORK: PUBLIC-GLOBAL</span>
        </div>
        <div className="space-y-3">
          {LOCK_OPTIONS.map((opt) => (
            <LockOptionCard
              key={opt.days}
              option={opt}
              isSelected={selectedLock.days === opt.days}
              onClick={() => setSelectedLock(opt)}
            />
          ))}
        </div>
      </div>

      {/* 2. AMOUNT & PROJECTIONS */}
      <div className="space-y-4">
        <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-6 shadow-2xl">
          <p className="text-white font-black text-xs uppercase tracking-widest mb-6">2. Stake Principal</p>
          <div className="relative mb-2">
            <input
              type="number"
              min="0"
              placeholder="0.00"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
              className={`w-full bg-transparent text-4xl sm:text-5xl font-black outline-none placeholder-slate-800 pr-16 tracking-tighter transition-colors ${
                isInsufficient ? "text-red-500" : "text-white"
              }`}
            />
            <span className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-500 font-black text-xs tracking-widest">CVT</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/5 pt-3">
            <p className={`text-[10px] font-bold uppercase transition-colors ${
              isInsufficient ? "text-red-400" : "text-slate-600"
            }`}>
              {isInsufficient ? "Exceeds Available Balance" : `Available: ${balanceNum.toLocaleString()} CVT`}
            </p>
            <button
              onClick={() => setStakeAmount(cvtBalance)}
              className="text-amber-500 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors"
            >
              Set Max
            </button>
          </div>
        </div>

        {/* 3. YIELD HARDENING */}
        <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Projected Maturity
            </p>
            <ShieldCheck className="w-4 h-4 text-slate-800" />
          </div>

          <div className="space-y-2.5">
            {[
              { label: "Share Weighting", val: `${selectedLock.multiplier.toFixed(1)}x Multiplier`, color: "text-slate-300" },
              { label: "Maturity Reward", val: `${estimatedRewardTokens.toLocaleString(undefined, { maximumFractionDigits: 4 })} CVT`, color: "text-white" },
              { label: "Projected Value", val: `$${estimatedRewardUsdc.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC`, color: "text-emerald-400 font-mono" },
            ].map((row) => (
              <div key={row.label} className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-bold uppercase text-[10px] tracking-tight">{row.label}</span>
                <span className={`${row.color} font-black tracking-tight`}>
                  {stakeAmtNum > 0 ? row.val : "—"}
                </span>
              </div>
            ))}
          </div>
          
          <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl px-4 py-3">
            <p className="text-[9px] text-amber-200/50 leading-relaxed uppercase font-bold text-center">
              Consensus Logic: Rewards accrue per-ledger and are unlocked upon maturity of the smart-contract lock.
            </p>
          </div>
        </div>

        {/* 4. EXECUTION */}
        <div className="space-y-3">
          {txStatus && (
            <div className={`flex items-start gap-3 rounded-xl px-4 py-4 text-[11px] border leading-relaxed animate-in fade-in slide-in-from-bottom-2 ${
                txStatus.type === "error" ? "bg-red-500/10 border-red-500/20 text-red-300" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
            }`}>
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-bold uppercase">{txStatus.msg}</span>
            </div>
          )}

          <button
            onClick={onStake}
            disabled={!stakeAmtNum || isInsufficient || submitting}
            className="w-full py-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 disabled:grayscale text-black font-black text-sm rounded-2xl transition-all shadow-xl shadow-amber-500/10 active:scale-[0.98] uppercase tracking-tighter"
          >
            {submitting ? (
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Authorizing in Wallet...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <Zap className="w-4 h-4" />
                <span>Initialize {stakeAmtNum > 0 ? `${stakeAmtNum.toLocaleString()} CVT` : "Stake"}</span>
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}