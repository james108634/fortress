/**
 * THE FORTRESS - COMPONENT: RemoveLiquidityPanel.jsx
 * Logic: Proportional redemption of LP shares for underlying assets.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for Soroban reconciliation.
 * - Integer conversion optimized for Stellar Stroop precision (10^7).
 * - Standardized to #050507 high-integrity aesthetic.
 */

import { useState, useMemo, useCallback } from "react";
import { fortressClient } from "../../api/fortressClient";
import { useWallet } from "../../hooks/useWallet";
import { MinusCircle, Loader2, Zap, ShieldAlert } from "lucide-react";

const STROOP_CONVERSION = 10_000_000;

function fmt(n, d = 4) {
  if (!n || isNaN(n)) return "0";
  return parseFloat(n).toLocaleString(undefined, { 
    maximumFractionDigits: d,
    minimumFractionDigits: 2 
  });
}

export default function RemoveLiquidityPanel({ reserves, userShares, totalShares, onSuccess }) {
  const wallet = useWallet();
  const [pct, setPct] = useState(50);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // ── Redemption Logic ──────────────────────────────────────────────────────
  const sharesToRemove = useMemo(() => {
    return userShares ? (parseFloat(userShares) * pct) / 100 : 0;
  }, [userShares, pct]);

  const receiveA = useMemo(() => {
    if (!reserves || !totalShares || parseFloat(totalShares) === 0) return null;
    return (sharesToRemove / parseFloat(totalShares)) * parseFloat(reserves[0]);
  }, [sharesToRemove, reserves, totalShares]);

  const receiveB = useMemo(() => {
    if (!reserves || !totalShares || parseFloat(totalShares) === 0) return null;
    return (sharesToRemove / parseFloat(totalShares)) * parseFloat(reserves[1]);
  }, [sharesToRemove, reserves, totalShares]);

  // ── Execution Protocol ────────────────────────────────────────────────────
  const handleWithdraw = useCallback(async () => {
    if (!sharesToRemove || !wallet.address) return;
    setLoading(true);
    setStatus(null);
    
    try {
      // Logic: Requesting Soroban XDR via unified Fortress gateway
      await fortressClient.submitTransaction(JSON.stringify({
        action: "POOL_WITHDRAW",
        severity: "info",
        payload: {
          address: wallet.address,
          shares: Math.floor(sharesToRemove * STROOP_CONVERSION),
          network: "Public Global Stellar Network ; September 2015",
          timestamp: new Date().toISOString()
        }
      }));

      setStatus({
        type: "success",
        msg: `Mainnet Tx Prepared: Withdraw ${pct}% of shares. Redemption: ~${receiveA ? fmt(receiveA, 4) : "?"} CVT + ~${receiveB ? fmt(receiveB, 2) : "?"} USDC.`,
      });
      onSuccess?.();
    } catch (e) {
      setStatus({ 
        type: "error", 
        msg: e.message || "Withdrawal failed. Verify you have XLM for network fees." 
      });
    } finally {
      setLoading(false);
    }
  }, [sharesToRemove, wallet.address, pct, receiveA, receiveB, onSuccess]);

  const hasShares = parseFloat(userShares || 0) > 0;

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-4 sm:p-6 space-y-5 shadow-2xl">
      <div className="flex items-center justify-between">
        <p className="text-white font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-2">
          <MinusCircle className="w-4 h-4 text-red-500" /> Remove Liquidity
        </p>
        <div className="px-2 py-0.5 rounded border border-red-500/30 bg-red-500/10 text-[8px] text-red-400 font-black uppercase tracking-widest">
          Withdrawal
        </div>
      </div>

      {!hasShares ? (
        <div className="bg-black/40 border border-white/5 rounded-xl px-4 py-8 text-center flex flex-col items-center gap-2">
          <ShieldAlert className="w-8 h-8 text-slate-800" />
          <p className="text-slate-600 text-[10px] uppercase font-black tracking-widest">No LP shares detected.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <div className="flex justify-between items-end px-1">
              <span className="text-slate-700 text-[9px] font-black uppercase tracking-widest">Withdrawal Ratio</span>
              <span className="text-white font-black text-3xl tracking-tighter italic">{pct}%</span>
            </div>
            
            <input
              type="range" min="1" max="100" step="1"
              value={pct}
              onChange={e => setPct(Number(e.target.value))}
              className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-red-600"
            />
            
            <div className="grid grid-cols-4 gap-2">
              {[25, 50, 75, 100].map(p => (
                <button
                  key={p}
                  onClick={() => setPct(p)}
                  className={`py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    pct === p 
                    ? "bg-red-600 text-white shadow-lg shadow-red-600/20" 
                    : "bg-white/5 text-slate-600 hover:text-white"
                  }`}
                >
                  {p === 100 ? "MAX" : `${p}%`}
                </button>
              ))}
            </div>
          </div>

          {/* Redemption Intel */}
          <div className="bg-black/40 border border-white/5 rounded-xl p-4 space-y-3">
            <p className="text-slate-700 text-[9px] font-black uppercase tracking-widest mb-1 text-center">Estimated Redemption</p>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 text-[10px] font-black uppercase tracking-widest">CVT Dividend</span>
              <span className="text-white font-mono font-bold text-sm italic">{receiveA !== null ? fmt(receiveA, 4) : "—"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 text-[10px] font-black uppercase tracking-widest">USDC Principal</span>
              <span className="text-emerald-500 font-mono font-bold text-sm italic">{receiveB !== null ? fmt(receiveB, 2) : "—"}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-white/5">
              <span className="text-slate-700 text-[9px] font-black uppercase tracking-widest">LP Burn Sequence</span>
              <span className="text-red-500 font-mono font-bold text-[10px] italic">-{fmt(sharesToRemove, 4)} Shares</span>
            </div>
          </div>
        </>
      )}

      {status && (
        <div className={`p-4 rounded-xl text-[10px] font-bold border flex gap-3 ${
          status.type === "error" ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
        }`}>
          <Zap className="w-4 h-4 shrink-0" />
          <span>{status.msg}</span>
        </div>
      )}

      {hasShares && (
        <button
          onClick={handleWithdraw}
          disabled={!wallet.address || loading}
          className="w-full py-4.5 bg-red-600 hover:bg-red-500 disabled:opacity-20 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-xl transition-all shadow-xl shadow-red-600/10 active:scale-95"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : `Remove ${pct}% Liquidity`}
        </button>
      )}

      <div className="text-center pt-2">
        <p className="text-[8px] text-slate-800 font-black uppercase tracking-[0.5em] italic">
          Lambert Tech LLC · Sept 2015 Mainnet
        </p>
      </div>
    </div>
  );
}