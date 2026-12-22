/**
 * THE FORTRESS - COMPONENT: BondMaturityCard.js
 * Location: /home/zvhsjyvye6f7/fortress/src/components/cards/BondMaturityCard.js
 * Logic: Visual representation of time-locked liquidity and yield vesting.
 * Hardening: 
 * - STRIPPED: TSX logic and base44 legacy markers.
 * - PRODUCTION: Pure JS migration with explicit semicolon integrity.
 * - CONTEXT: Grounded in September 2015 Mainnet precision.
 */

import React, { useEffect } from "react";
import { Calendar, CheckCircle2, Lock, Scroll, ShieldCheck, Zap } from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

// 7-decimal precision for Stellar assets (Stroop handling)
function fmt(n, d) {
  if (d === undefined) { d = 7; }
  return parseFloat(String(n || 0)).toLocaleString(undefined, { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: d 
  });
}

export default function BondMaturityCard({ bond, user }) {
  const {
    id: bondId, principal, apy, label, badge, color, accent, text,
    yield: yieldAmt, matured, daysLeft, pct,
    issued_at, maturity_at, claimed,
  } = bond;

  /**
   * RECONCILE_BOND_AUDIT
   * Logic: Logs bond inspection events to the unified Fortress audit ledger.
   */
  useEffect(function() {
    const logBondInspection = async function() {
      if (!user) return;
      try {
        await fortressClient.submitTransaction({
          action: "BOND_MATURITY_INSPECTION",
          severity: "info",
          payload: { 
            bond_id: bondId, 
            matured: matured, 
            principal: principal, 
            network: "September 2015 Mainnet" 
          }
        });
      } catch (err) {
        console.warn("The Fortress | Bond audit deferred:", err.message);
      }
    };
    logBondInspection();
  }, [bondId, user, matured, principal]);

  return (
    <div className={"group relative bg-[#0b0c10] border rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-[#66fcf1]/5 " + color}>
      {/* Background Visual Depth Accent */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-[#66fcf1]/5 blur-[50px] -ml-16 -mt-16 pointer-events-none" />

      {/* Header Section */}
      <div className={accent + " border-b border-[#45a29e]/10 px-6 py-5 flex items-center justify-between flex-wrap gap-4 relative z-10"}>
        <div className="flex items-center gap-4">
          <div className={"w-10 h-10 rounded-xl " + accent + " border " + color + " flex items-center justify-center shadow-inner"}>
            <Scroll className={"w-4 h-4 " + text} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className={"font-black text-sm uppercase tracking-tighter italic " + text}>
                Fortress Bond #{String(bondId).padStart(6, "0")}
              </p>
              <ShieldCheck className="w-3 h-3 text-[#45a29e] opacity-40" />
            </div>
            <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest mt-0.5 opacity-60">
              {label} // {apy}% Fixed APY // {badge}
            </p>
          </div>
        </div>

        {/* Dynamic Status Badge */}
        {claimed ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1f2833] border border-[#45a29e]/20">
            <span className="text-[9px] font-black uppercase text-[#45a29e] tracking-widest">Protocol Settled</span>
          </div>
        ) : matured ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#10b981]/10 border border-[#10b981]/40 animate-pulse shadow-lg shadow-[#10b981]/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
            <span className="text-[9px] font-black uppercase text-[#10b981] tracking-widest">Maturity Reached</span>
          </div>
        ) : (
          <div className={"flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-sm " + color + " " + accent}>
            <Lock className="w-3 h-3 opacity-60" />
            <span className="text-[9px] font-black uppercase tracking-widest">{daysLeft} Days Locked</span>
          </div>
        )}
      </div>

      {/* Asset Body */}
      <div className="px-7 py-6 space-y-6 relative z-10 font-inter">
        {/* Core Financials */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#0b0c10] border border-[#45a29e]/10 rounded-2xl p-4 transition-colors group-hover:border-[#45a29e]/30">
            <p className="text-white font-mono font-black text-lg">${fmt(principal, 2)}</p>
            <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest mt-1 opacity-60">Principal (USDC)</p>
          </div>
          <div className="bg-[#0b0c10] border border-[#45a29e]/10 rounded-2xl p-4 transition-colors group-hover:border-[#45a29e]/30">
            <p className="text-[#66fcf1] font-mono font-black text-lg">{fmt(yieldAmt, 4)}</p>
            <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest mt-1 opacity-60">CVT Reward</p>
          </div>
          <div className="bg-[#0b0c10] border border-[#45a29e]/10 rounded-2xl p-4 transition-colors group-hover:border-[#45a29e]/30">
            <p className={"font-mono font-black text-lg " + text}>{apy}%</p>
            <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest mt-1 opacity-60">Fixed APY</p>
          </div>
        </div>

        {/* Progress Logic */}
        <div className="space-y-3">
          <div className="flex justify-between items-end">
             <div className="space-y-1">
                <p className="text-[9px] text-[#45a29e] font-black uppercase tracking-widest opacity-40">Issuance Date</p>
                <div className="flex items-center gap-1.5 text-white text-xs font-mono font-bold">
                  <Calendar className="w-3 h-3 opacity-40" />
                  {new Date(issued_at).toLocaleDateString()}
                </div>
             </div>
             <div className="text-right space-y-1">
                <p className="text-[9px] text-[#45a29e] font-black uppercase tracking-widest opacity-40">Maturity Date</p>
                <div className="flex items-center justify-end gap-1.5 text-white text-xs font-mono font-bold">
                  {new Date(maturity_at).toLocaleDateString()}
                  <Calendar className="w-3 h-3 opacity-40" />
                </div>
             </div>
          </div>

          <div className="relative h-2.5 w-full bg-[#1f2833] rounded-full overflow-hidden border border-[#45a29e]/10 shadow-inner">
            <div
              className={"h-full rounded-full transition-all duration-1000 shadow-lg " + (
                matured ? "bg-[#10b981]" : "bg-gradient-to-r from-[#45a29e] to-[#66fcf1]"
              )}
              style={{ width: pct + "%" }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest italic">
            <span className="text-[#45a29e]">{pct.toFixed(1)}% Vested</span>
            <span className={matured ? "text-[#10b981]" : "text-[#45a29e] opacity-40"}>
                {matured ? "Claim Authorized" : (100 - pct).toFixed(1) + "% Remaining"}
            </span>
          </div>
        </div>

        {/* Claiming Logic / Concierge Insight */}
        <div className={"flex items-start gap-4 rounded-2xl px-5 py-4 border backdrop-blur-sm transition-all " + (
          matured ? "bg-[#10b981]/5 border-[#10b981]/20" : "bg-[#1f2833]/20 border-[#45a29e]/10"
        )}>
          <div className={"mt-1 p-2 rounded-lg bg-[#0b0c10] border border-[#45a29e]/10 " + (matured ? "text-[#10b981]" : "text-[#45a29e] opacity-40")}>
            {matured ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </div>
          <div className="flex-1">
            <p className={"text-sm font-black tracking-tight uppercase italic " + (matured ? "text-[#10b981]" : "text-[#c5c6c7]")}>
              {matured ? "Capital Release Authorized" : "Continuous Vesting: " + fmt(yieldAmt * (pct / 100), 4) + " CVT"}
            </p>
            <p className="text-[10px] text-[#45a29e] leading-relaxed mt-1 font-bold uppercase opacity-60">
              {matured
                ? "Proceed to claim $" + fmt(principal, 2) + " USDC + your " + fmt(yieldAmt, 4) + " CVT dividend."
                : "Full dividend yield of " + fmt(yieldAmt, 4) + " CVT will be available upon ledger maturity."}
            </p>
          </div>
          <div className="text-right">
             <p className="text-white font-mono font-black text-sm">{fmt(yieldAmt, 2)}</p>
             <p className="text-[9px] text-[#45a29e] font-black uppercase tracking-widest opacity-40">CVT Yield</p>
          </div>
        </div>
      </div>

      {/* Footer / Branding */}
      <div className="px-6 py-4 bg-[#1f2833]/40 border-t border-[#45a29e]/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-[#45a29e] opacity-40" />
            <span className="text-[9px] text-[#45a29e] font-black uppercase tracking-[0.2em] opacity-40">The Fortress Bond Protocol</span>
          </div>
          <p className="text-[9px] text-[#45a29e] font-black italic uppercase tracking-widest opacity-30">September 2015 Mainnet Grounded</p>
      </div>
    </div>
  );
}