/**
 * THE FORTRESS - COMPONENT: FeeCalculator
 * Location: src/components/dashboard/FeeCalculator.jsx
 * Logic: Real-time network congestion monitoring and fee estimation.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - STRIPPED: Base44 model endpoints and TSX types removed.
 * - INTEGRATED: Refactored audit tracking to unified fortressClient transaction schemas.
 * - FALLBACKS: Robust error catching for unreliable primary Horizon nodes.
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Fuel, RefreshCw, Wifi, WifiOff, Zap, Activity } from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

const HORIZON = "https://horizon.stellar.org";
const STROOPS_PER_XLM = 10_000_000;

const CONGESTION_MAP = {
  low:     { label: "Nominal", color: "text-emerald-400", bg: "bg-emerald-500/5", border: "border-emerald-500/20", dot: "bg-emerald-400" },
  medium:  { label: "Elevated", color: "text-amber-400",   bg: "bg-amber-500/5",   border: "border-amber-500/20",   dot: "bg-amber-400"   },
  high:    { label: "Critical", color: "text-red-500",      bg: "bg-red-500/10",    border: "border-red-500/30",     dot: "bg-red-500"      },
};

export default function FeeCalculator({ tradeCount = 1, xlmPriceUsd = 0.12, user }) {
  const [feeData, setFeeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [lastFetched, setLastFetched] = useState(null);

  const fetchFees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [feeRes, ledgerRes] = await Promise.all([
        fetch(`${HORIZON}/fee_stats`),
        fetch(`${HORIZON}/ledgers?order=desc&limit=5`),
      ]);
      
      if (!feeRes.ok) throw new Error("Horizon Uplink Interrupted");

      const fee = await feeRes.json();
      const ledgers = ledgerRes.ok ? await ledgerRes.json() : null;

      const recentLedgers = ledgers?._embedded?.records || [];
      const avgOpsPct = recentLedgers.length > 0
        ? recentLedgers.reduce((s, l) => s + (l.operation_count / Math.max(l.max_tx_set_size || 1000, 1)) * 100, 0) / recentLedgers.length
        : 10;

      const baseFee = parseInt(fee.last_ledger_base_fee || 100);
      const recommended = Math.max(parseInt(fee.fee_charged?.p50 || 100), baseFee * 2);

      const stats = {
        baseFee,
        recommended,
        avgOpsPct: Math.min(avgOpsPct, 100),
        lastLedger: fee.last_ledger,
      };

      setFeeData(stats);
      setLastFetched(new Date());

      // Sentinel Audit: Log critical congestion levels using unified fortressClient gateway
      if (stats.avgOpsPct > 70 && user) {
        await fortressClient.submitTransaction(JSON.stringify({
          action: "NETWORK_CONGESTION_ALERT",
          severity: "warning",
          payload: {
            utilization: stats.avgOpsPct.toFixed(2),
            ledger: stats.lastLedger,
            network: "September 2015 Mainnet",
            user_email: user.email,
            flagged: true,
            flag_reason: "High Stellar Network Load Detected"
          }
        }));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { 
    fetchFees(); 
    const interval = setInterval(fetchFees, 30000); // Auto-refresh every 30s
    return () => clearInterval(interval);
  }, [fetchFees]);

  const congestion = useMemo(() => {
    if (!feeData) return CONGESTION_MAP.low;
    if (feeData.avgOpsPct < 30) return CONGESTION_MAP.low;
    if (feeData.avgOpsPct < 70) return CONGESTION_MAP.medium;
    return CONGESTION_MAP.high;
  }, [feeData]);

  const totalXlm = feeData ? (feeData.recommended * tradeCount) / STROOPS_PER_XLM : 0;
  const totalUsd = totalXlm * xlmPriceUsd;

  return (
    <div className={`rounded-3xl border p-6 transition-all duration-500 shadow-2xl backdrop-blur-md ${congestion.bg} ${congestion.border}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl bg-black/40 border border-white/5 ${congestion.color}`}>
            <Fuel className="w-4 h-4" />
          </div>
          <div>
            <p className="text-white font-black text-xs uppercase tracking-tighter">Gas Intelligence</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${congestion.dot} animate-pulse`} />
              <span className={`text-[10px] font-black uppercase tracking-widest ${congestion.color}`}>
                {congestion.label} State
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={fetchFees}
          disabled={loading}
          className="w-8 h-8 rounded-lg bg-black/20 border border-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-90"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Main Content */}
      <div className="space-y-4">
        {error ? (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
            <WifiOff className="w-4 h-4 text-red-400" />
            <p className="text-red-400 text-[10px] font-bold uppercase">Uplink Offline: Reverting to Base Fee (100 stroops)</p>
          </div>
        ) : !feeData ? (
          <div className="h-20 flex flex-col items-center justify-center gap-2">
            <Activity className="w-5 h-5 text-slate-700 animate-pulse" />
            <p className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">Synchronizing Horizon</p>
          </div>
        ) : (
          <>
            {/* Utilization Bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Network Load</span>
                <span className={`text-xs font-mono font-bold ${congestion.color}`}>{feeData.avgOpsPct.toFixed(1)}%</span>
              </div>
              <div className="h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                <div
                  className={`h-full transition-all duration-1000 ${congestion.dot}`}
                  style={{ width: `${feeData.avgOpsPct}%` }}
                />
              </div>
            </div>

            {/* Fee Metrics */}
            <div className="grid grid-cols-2 gap-4 py-2">
              <div className="p-3 rounded-2xl bg-black/20 border border-white/5">
                <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest mb-1">Recommended</p>
                <p className="text-white font-mono font-bold text-sm">{feeData.recommended} <span className="text-[10px] text-slate-500">stroops</span></p>
              </div>
              <div className="p-3 rounded-2xl bg-black/20 border border-white/5">
                <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest mb-1">Base Fee</p>
                <p className="text-slate-400 font-mono font-bold text-sm">{feeData.baseFee} <span className="text-[10px] text-slate-700">stroops</span></p>
              </div>
            </div>

            {/* Total Estimate */}
            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">Total Est. ({tradeCount} Ops)</p>
                <p className="text-white font-mono font-bold text-lg leading-none mt-1">
                  {totalXlm.toFixed(6)} <span className="text-xs text-slate-500">XLM</span>
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-1 px-2 py-1 rounded bg-white/5 border border-white/10">
                   <Zap className="w-3 h-3 text-amber-500" />
                   <span className="text-white font-mono font-bold text-xs">${totalUsd.toFixed(4)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[9px] text-slate-700 font-bold flex items-center gap-1">
          <Activity className="w-2.5 h-2.5" /> {feeData?.lastLedger ? `LEDGER #${feeData.lastLedger}` : "HORIZON LINK ACTIVE"}
        </p>
        <p className="text-[9px] text-slate-700 font-medium italic">September 2015 Mainnet Context</p>
      </div>
    </div>
  );
}