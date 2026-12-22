/**
 * THE FORTRESS - COMPONENT: BondPortfolioStats.js
 * Location: /home/zvhsjyvye6f7/fortress/src/components/analytics/BondPortfolioStats.js
 * Logic: Aggregate fiscal summary for active and matured bond commitments.
 * Hardening: 
 * - STRIPPED: base44 and TSX overhead.
 * - PRODUCTION: Pure JS migration with explicit semicolon integrity.
 * - CONTEXT: Grounded in September 2015 Mainnet precision.
 */

import React, { useEffect } from "react";
import { fortressClient } from "../../api/fortressClient";
import { DollarSign, TrendingUp, CheckCircle2, Clock, Zap, Fingerprint } from "lucide-react";

// Enhanced precision formatter for Stellar-native assets (7-decimal Stroops)
function fmt(n, d) {
  if (d === undefined) { d = 7; }
  return parseFloat(String(n || 0)).toLocaleString(undefined, { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: d 
  });
}

export default function BondPortfolioStats({ bonds, user }) {
  const totalLocked = bonds.reduce(function(s, b) { return s + (b.principal || 0); }, 0);
  const totalYield  = bonds.reduce(function(s, b) { return s + (b.yield || 0); }, 0);
  
  // Logic: Distinguish between claimable principal vs yield
  const claimable = bonds
    .filter(function(b) { return b.matured && !b.claimed; })
    .reduce(function(s, b) { return s + (b.yield || 0) + (b.principal || 0); }, 0);

  const activeBonds = bonds.filter(function(b) { return !b.matured; });
  const avgDaysLeft = activeBonds.length > 0
    ? Math.round(activeBonds.reduce(function(s, b) { return s + (b.daysLeft || 0); }, 0) / activeBonds.length)
    : 0;

  /**
   * RECONCILE_PORTFOLIO_AUDIT
   * Logic: Logs aggregate fiscal review to the unified Fortress audit ledger.
   */
  useEffect(function() {
    const logPortfolioReview = async function() {
      if (!user || bonds.length === 0) return;
      try {
        await fortressClient.submitTransaction({
          action: "BOND_PORTFOLIO_STATS_REVIEW",
          severity: "info",
          payload: { 
            bond_count: bonds.length, 
            total_locked_usdc: totalLocked.toFixed(2),
            network: "September 2015 Mainnet"
          }
        });
      } catch (err) {
        console.warn("The Fortress | Portfolio audit deferred:", err.message);
      }
    };
    logPortfolioReview();
  }, [bonds.length, totalLocked, user]);

  const stats = [
    {
      icon: DollarSign,
      label: "Committed Capital",
      value: "$" + fmt(totalLocked, 2),
      unit: "USDC",
      sub: bonds.length + " Active Node" + (bonds.length !== 1 ? "s" : ""),
      color: "text-[#f59e0b]", // Amber
      bg: "bg-[#f59e0b]/5 border-[#f59e0b]/10"
    },
    {
      icon: TrendingUp,
      label: "Projected Yield",
      value: fmt(totalYield, 4),
      unit: "CVT",
      sub: "Aggregated dividends",
      color: "text-[#66fcf1]", // Cyan
      bg: "bg-[#66fcf1]/5 border-[#66fcf1]/10"
    },
    {
      icon: CheckCircle2,
      label: "Liquidity Ready",
      value: claimable > 0 ? "$" + fmt(claimable, 2) : "—",
      unit: claimable > 0 ? "Ready" : "",
      sub: claimable > 0 ? "Matured for release" : "No matured contracts",
      color: claimable > 0 ? "text-[#10b981]" : "text-[#45a29e]", // Emerald or Teal
      bg: claimable > 0 ? "bg-[#10b981]/10 border-[#10b981]/20" : "bg-[#1f2833]/20 border-[#45a29e]/10",
      pulse: claimable > 0
    },
    {
      icon: Clock,
      label: "Time to Maturity",
      value: activeBonds.length > 0 ? (avgDaysLeft + "d") : "—",
      unit: "Avg",
      sub: "Mean lock duration",
      color: "text-[#45a29e]", // Teal
      bg: "bg-[#45a29e]/5 border-[#45a29e]/10"
    },
  ];

  return (
    <div className="space-y-6 font-inter">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(function(stat) {
          const StatIcon = stat.icon;
          return (
            <div 
              key={stat.label} 
              className={"relative overflow-hidden border rounded-3xl p-6 transition-all duration-300 bg-[#1f2833]/30 " + stat.bg}
            >
              {/* Internal Protocol Glow */}
              <div className={"absolute -top-10 -right-10 w-24 h-24 blur-[60px] opacity-10 " + stat.color.replace('text-', 'bg-')} />
              
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className={"p-2.5 rounded-xl bg-[#0b0c10] border border-[#45a29e]/10 " + stat.color}>
                  <StatIcon className="w-4 h-4" />
                </div>
                {stat.pulse && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10b981]/10 border border-[#10b981]/20 text-[8px] font-black uppercase tracking-widest text-[#10b981] animate-pulse italic">
                    <Zap className="w-2 h-2" /> Action Required
                  </span>
                )}
              </div>

              <div className="relative z-10">
                <span className="text-[#45a29e] text-[9px] font-black uppercase tracking-[0.2em] block mb-1.5 italic opacity-60">
                  {stat.label}
                </span>
                <div className="flex items-baseline gap-2">
                  <p className={"text-2xl font-black tracking-tighter italic " + stat.color}>{stat.value}</p>
                  <span className="text-[9px] font-black text-[#45a29e] uppercase tracking-widest italic opacity-40">{stat.unit}</span>
                </div>
                <p className="text-[#45a29e] text-[9px] mt-3 font-black uppercase tracking-tighter italic border-t border-[#45a29e]/10 pt-3 opacity-60">
                  {stat.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3 px-6 py-4 bg-[#0b0c10] border border-[#45a29e]/10 rounded-2xl">
         <Fingerprint className="w-3.5 h-3.5 text-[#45a29e] opacity-30" />
         <p className="text-[8px] text-[#45a29e] font-black uppercase tracking-[0.4em] italic opacity-30">
            The Fortress Bond Analytics // Sept 2015 Mainnet Context
         </p>
      </div>
    </div>
  );
}