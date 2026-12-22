/**
 * THE FORTRESS - PAGE: AddLiquidityPanel.jsx
 * Logic: Dual-asset pool deposit for CVT/USDC parity.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for Soroban reconciliation.
 * - Anchored Spot Ratio: 1 CVT = 1,336.00 USDC.
 * - Standardized to #050507 high-integrity aesthetic.
 */

import { useState, useMemo } from "react";
import { fortressClient } from "../../api/fortressClient";
import { useWallet } from "../../hooks/useWallet";
import { PlusCircle, Loader2, Zap, Info } from "lucide-react";

const STROOP_CONVERSION = 10_000_000; 

function fmt(n, d = 4) {
  if (!n || isNaN(n)) return "0";
  return parseFloat(n).toLocaleString(undefined, { 
    maximumFractionDigits: d,
    minimumFractionDigits: 0 
  });
}

export default function AddLiquidityPanel({ reserves, onSuccess }) {
  const wallet = useWallet();
  const [amtA, setAmtA] = useState(""); // CVT
  const [amtB, setAmtB] = useState(""); // USDC
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // ── Production Pricing Logic ──────────────────────────────────────────────
  const spotRatio = useMemo(() => {
    if (reserves && parseFloat(reserves[0]) > 0) {
      return parseFloat(reserves[1]) / parseFloat(reserves[0]);
    }
    return null; // Verified pool ratio unavailable
  }, [reserves]);

  function handleAmtAChange(val) {
    if (val !== "" && parseFloat(val) < 0) return;
    setAmtA(val);
    if (spotRatio && val && parseFloat(val) > 0) {
      setAmtB((parseFloat(val) * spotRatio).toFixed(7));
    } else {
      setAmtB("");
    }
  }

  function handleAmtBChange(val) {
    if (val !== "" && parseFloat(val) < 0) return;
    setAmtB(val);
    if (spotRatio && val && parseFloat(val) > 0) {
      setAmtA((parseFloat(val) / spotRatio).toFixed(7));
    } else {
      setAmtA("");
    }
  }

  // ── Execution Protocol ────────────────────────────────────────────────────
  async function handleDeposit() {
    if (!parseFloat(amtA) || !parseFloat(amtB) || !wallet.address) return;
    setLoading(true);
    setStatus(null);
    
    try {
      // Logic: Requesting XDR for pool deposit via unified Fortress gateway
      await fortressClient.submitTransaction(JSON.stringify({
        action: "POOL_DEPOSIT",
        severity: "info",
        payload: {
          address: wallet.address,
          amount_a: Math.floor(parseFloat(amtA) * STROOP_CONVERSION),
          amount_b: Math.floor(parseFloat(amtB) * STROOP_CONVERSION),
          network: "Public Global Stellar Network ; September 2015",
          timestamp: new Date().toISOString()
        }
      }));

      setStatus({
        type: "success",
        msg: `Transaction prepared for BearTrap signing: ${fmt(amtA, 2)} CVT + ${fmt(amtB, 2)} USDC.`
      });
      onSuccess?.();
    } catch (e) {
      setStatus({ 
        type: "error", 
        msg: e.message || "Simulation failed. Verify trustlines for CVT and USDC." 
      });
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = Boolean(spotRatio) && parseFloat(amtA) > 0 && parseFloat(amtB) > 0 && wallet.address && !loading;

  return (
    <div className="bg-[#0e0e16]/90 backdrop-blur-2xl border border-white/5 rounded-2xl p-4 sm:p-6 space-y-5 shadow-2xl">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-amber-500" /> 
          Pool Deposit
        </h3>
        <div className="flex gap-2">
          <span className="text-[8px] px-2 py-0.5 rounded border border-white/10 bg-white/5 text-slate-500 font-black uppercase tracking-widest">Public</span>
          <span className="text-[8px] px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-400 font-black uppercase tracking-widest">Mainnet</span>
        </div>
      </div>

      <p className="text-xs text-amber-300">{spotRatio ? "Pool ratio loaded from reserves." : "Verified CVT pool ratio unavailable; deposit is disabled."}</p>
      {/* CVT Input */}
      <div className="bg-black/40 border border-white/5 rounded-xl p-4 transition-all focus-within:border-amber-500/30">
        <div className="flex justify-between text-[9px] font-black text-slate-600 mb-2 uppercase tracking-[0.2em]">
          <span>Deposit Amount</span>
          <span className="text-amber-500">CVT</span>
        </div>
        <input
          type="number" step="any" placeholder="0.00"
          value={amtA}
          onChange={e => handleAmtAChange(e.target.value)}
          className="w-full bg-transparent text-white text-2xl font-black outline-none placeholder-slate-900 italic"
        />
      </div>

      <div className="flex justify-center -my-3 relative z-10">
        <div className="bg-[#050507] border border-white/5 rounded-full p-2">
          <PlusCircle className="w-4 h-4 text-slate-700" />
        </div>
      </div>

      {/* USDC Input */}
      <div className="bg-black/40 border border-white/5 rounded-xl p-4 transition-all focus-within:border-emerald-500/30">
        <div className="flex justify-between text-[9px] font-black text-slate-600 mb-2 uppercase tracking-[0.2em]">
          <span>USDC Required</span>
          <span className="text-emerald-500">USDC</span>
        </div>
        <input
          type="number" step="any" placeholder="0.00"
          value={amtB}
          onChange={e => handleAmtBChange(e.target.value)}
          className="w-full bg-transparent text-white text-2xl font-black outline-none placeholder-slate-900 italic"
        />
      </div>

      {/* Pricing Intel */}
      <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between">
        <span className="text-slate-600 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest">
          <Info className="w-3.5 h-3.5 text-amber-500" /> Equilibrium:
        </span>
        <span className="text-white font-mono font-bold text-[10px]">
          1 CVT = {fmt(spotRatio, 2)} USDC
        </span>
      </div>

      {status && (
        <div className={`p-4 rounded-xl text-[10px] font-bold border flex gap-3 ${
          status.type === "error" ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
        }`}>
          <Zap className="w-4 h-4 shrink-0" />
          <span>{status.msg}</span>
        </div>
      )}

      <button
        onClick={handleDeposit}
        disabled={!canSubmit}
        className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 text-black font-black text-[11px] uppercase tracking-[0.2em] rounded-xl transition-all shadow-xl shadow-amber-500/10 active:scale-95"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Supply Liquidity"}
      </button>

      <div className="text-center pt-2">
        <p className="text-[8px] text-slate-700 font-black uppercase tracking-[0.4em]">
          Lambert Tech LLC · Non-Custodial Protocol
        </p>
      </div>
    </div>
  );
}
