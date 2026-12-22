/**
 * THE FORTRESS - COMPONENT: RebalancePlan.jsx
 * Location: src/components/dashboard/RebalancePlan.jsx
 * Logic: Asset reallocation matrices and precise trade unit calculation pools.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript syntax constraints for direct target parsing.
 */

import { useMemo } from "react";
import { ArrowRight, TrendingUp, TrendingDown, Minus, Loader2, ShieldCheck } from "lucide-react";

export default function RebalancePlan({ assets, allocations, onExecute, executing }) {
  const plan = useMemo(() => {
    if (!assets.length) return [];
    const totalUsd = assets.reduce((s, a) => s + (a.usdValue || 0), 0);
    if (!totalUsd || totalUsd === 0) return [];

    return assets.map(asset => {
      const currentPct = ((asset.usdValue || 0) / totalUsd) * 100;
      const targetPct  = parseFloat(allocations[asset.symbol] ?? 0);
      const targetUsd  = (targetPct / 100) * totalUsd;
      const diffUsd    = targetUsd - (asset.usdValue || 0);
      const diffPct    = targetPct - currentPct;
      
      // PRODUCTION HARDENING: Floating point safety for high-value assets
      const tradeUnits = asset.price > 0 ? Math.abs(diffUsd) / asset.price : 0;
      
      // Minimum trade threshold set to $0.10 to avoid dust transactions on Mainnet
      const action = Math.abs(diffUsd) < 0.10 ? "hold" : diffUsd > 0 ? "buy" : "sell";
      
      return { ...asset, currentPct, targetPct, diffUsd, diffPct, tradeUnits, action };
    }).filter(r => Object.keys(allocations).includes(r.symbol));
  }, [assets, allocations]);

  const trades = plan.filter(r => r.action !== "hold");
  const totalUsd = assets.reduce((s, a) => s + (a.usdValue || 0), 0);

  if (!plan.length) return null;

  const ACTION_CFG = {
    buy:  { label: "BUY",  color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", Icon: TrendingUp  },
    sell: { label: "SELL", color: "text-red-400",     bg: "bg-red-500/10 border-red-500/20",         Icon: TrendingUp },
    hold: { label: "HOLD", color: "text-slate-400",   bg: "bg-slate-500/10 border-slate-500/20",     Icon: TrendingUp },
  };

  return (
    <div className="space-y-5 max-w-full overflow-hidden pb-10">
      {/* Summary Banner */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="flex gap-3 text-[10px] font-black uppercase tracking-widest">
          <span className="text-emerald-400">{trades.filter(t => t.action === "buy").length} Buy Orders</span>
          <span className="text-slate-700">|</span>
          <span className="text-red-400">{trades.filter(t => t.action === "sell").length} Sell Orders</span>
        </div>
        <div className="text-white font-mono text-xs font-black">
          Value: ${totalUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
      </div>

      {/* Action Table */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="hidden sm:grid grid-cols-[1fr_2fr_1.5fr] px-6 py-4 border-b border-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
          <span>Asset Pair</span>
          <span>Adjustment</span>
          <span className="text-right">Market Action</span>
        </div>
        
        <div className="divide-y divide-white/5">
          {plan.map(row => {
            const cfg = ACTION_CFG[row.action];
            const Icon = cfg.Icon;
            return (
              <div key={row.symbol} className="flex flex-col sm:grid sm:grid-cols-[1fr_2fr_1.5fr] items-start sm:items-center gap-4 sm:gap-6 px-6 py-5 group hover:bg-white/[0.02] transition-colors">
                {/* Asset Identity */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-white shrink-0">
                    {row.symbol.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-black tracking-tight">{row.symbol}</p>
                    <p className="text-slate-600 text-[10px] font-bold uppercase truncate">{row.name}</p>
                  </div>
                </div>

                {/* Visual Transition - Hardened for Screen Width */}
                <div className="w-full">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-700 rounded-full" style={{ width: `${Math.min(row.currentPct, 100)}%` }} />
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-700 shrink-0" />
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(row.targetPct, 100)}%` }} />
                    </div>
                  </div>
                  <p className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-tighter">
                    {row.currentPct.toFixed(2)}% <span className="mx-1">→</span> <span className="text-white">{row.targetPct.toFixed(2)}%</span>
                  </p>
                </div>

                {/* Execution Detail */}
                <div className="w-full sm:w-auto flex sm:justify-end">
                  <div className={`flex items-center gap-2 text-[10px] font-black px-3 py-2 rounded-xl border w-full sm:w-auto justify-center sm:justify-end ${cfg.bg} ${cfg.color} uppercase tracking-tighter`}>
                    <Icon className="w-3.5 h-3.5" />
                    {row.action === "hold" ? "Balanced" : (
                      <div className="flex flex-col sm:items-end">
                        <span>{cfg.label} {row.tradeUnits.toFixed(7)} {row.symbol}</span>
                        <span className="text-[9px] opacity-60 font-mono tracking-normal">(${Math.abs(row.diffUsd).toLocaleString()})</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Trigger */}
      <div className="space-y-4">
        {trades.length > 0 ? (
          <button
            onClick={() => onExecute(trades)}
            disabled={executing}
            className="w-full py-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 disabled:grayscale text-black font-black text-sm rounded-2xl transition-all shadow-xl shadow-amber-500/10 active:scale-[0.98] uppercase tracking-tighter"
          >
            {executing ? (
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Simulating Mainnet XDR...</span>
              </div>
            ) : (
              `Initiate ${trades.length} Rebalance Trade${trades.length > 1 ? "s" : ""}`
            )}
          </button>
        ) : (
          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl py-6 text-center">
            <p className="text-emerald-400 text-xs font-black uppercase tracking-widest">
              ✓ Portfolio Consensus Achieved
            </p>
            <p className="text-emerald-500/50 text-[10px] mt-1 italic font-medium">No adjustments required for current market conditions.</p>
          </div>
        )}
      </div>

      {/* Network Verification */}
      <div className="flex flex-col items-center gap-2 pt-4 border-t border-white/5">
        <div className="flex items-center gap-2 opacity-30">
          <ShieldCheck className="w-3 h-3 text-white" />
          <span className="text-[8px] text-white font-black uppercase tracking-[0.3em]">The Fortress Rebalance Protocol</span>
        </div>
        <p className="text-[9px] text-slate-700 font-mono font-black uppercase">
          Public Global Stellar Network ; September 2015
        </p>
      </div>
    </div>
  );
}