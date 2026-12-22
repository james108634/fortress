/**
 * THE FORTRESS - COMPONENT: RoutePath.jsx
 * Location: src/components/amm/RoutePath.jsx
 * Logic: Intermediary asset pathfinding visualization and execution fee math analytics.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript boundaries to ensure seamless remote execution.
 */

import { ArrowRight, Zap, AlertTriangle, ShieldCheck } from "lucide-react";
import { STELLAR_ASSETS } from "../../lib/horizonDex";

function resolveAsset(codeOrNative) {
  if (!codeOrNative || codeOrNative === "native" || codeOrNative === "XLM") return STELLAR_ASSETS.XLM;
  // Hardened to handle alphanum12 asset codes
  return Object.values(STELLAR_ASSETS).find(a => a.symbol === codeOrNative) || {
    symbol: codeOrNative, emoji: "⬡", color: "text-slate-300",
    bg: "bg-slate-500/10", border: "border-slate-500/30",
  };
}

function HopBadge({ asset }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ${asset.bg} border ${asset.border} min-w-0 shadow-lg`}>
      <span className="text-base leading-none select-none">{asset.emoji}</span>
      <span className={`text-[11px] font-black uppercase tracking-tighter ${asset.color} whitespace-nowrap`}>
        {asset.symbol}
      </span>
    </div>
  );
}

function Connector({ label }) {
  return (
    <div className="flex flex-col items-center gap-0.5 mx-1.5 shrink-0">
      <div className="flex items-center gap-0.5 text-slate-700">
        <div className="w-4 h-[1px] bg-white/10" />
        <ArrowRight className="w-3 h-3 text-slate-500" />
      </div>
      {label && (
        <span className="text-[8px] text-slate-600 font-black uppercase tracking-widest">{label}</span>
      )}
    </div>
  );
}

export default function RoutePath({ tokenIn, tokenOut, rawPath, amountIn, amountOut, slippage }) {
  const intermediates = (rawPath || []).map(p =>
    p.asset_type === "native" ? resolveAsset("XLM") : resolveAsset(p.asset_code)
  );
  const hops = [tokenIn, ...intermediates, tokenOut];
  const hopCount = hops.length - 1;
  const isDirect = intermediates.length === 0;

  const feePerHop = 0.003; // Standard 0.3% Stellar Fee
  const totalFeePct = (1 - Math.pow(1 - feePerHop, hopCount)) * 100;
  
  // High-value precision formatting
  const totalFeeAmt = amountIn ? (amountIn * (totalFeePct / 100)) : 0;

  const priceImpact = amountIn && amountOut && amountIn > 0
    ? Math.max(0, ((amountIn - amountOut) / amountIn) * 100)
    : null;
    
  const impactColor =
    priceImpact === null  ? "text-slate-500" :
    priceImpact < 0.5     ? "text-emerald-400" :
    priceImpact < 2       ? "text-amber-500"   : "text-red-500";

  return (
    <div className="bg-[#0e0e16]/60 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white/[0.02] border-b border-white/5">
        <div className="flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-white font-black text-[10px] uppercase tracking-widest">
            {isDirect ? "Direct Execution" : `Atomic Route · ${hopCount} Hops`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {priceImpact !== null && (
            <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-tighter ${impactColor}`}>
              {priceImpact >= 2 && <AlertTriangle className="w-3 h-3 animate-pulse" />}
              {priceImpact.toFixed(3)}% Impact
            </div>
          )}
        </div>
      </div>

      {/* Visual Execution Path */}
      <div className="px-5 py-6 flex items-center justify-center overflow-x-auto no-scrollbar">
        <div className="flex items-center flex-nowrap min-w-max">
          {hops.map((asset, i) => (
            <div key={i} className="flex items-center">
              <HopBadge asset={asset} />
              {i < hops.length - 1 && (
                <Connector label="0.30%" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Path Economics */}
      <div className="border-t border-white/5 px-4 py-4 grid grid-cols-3 gap-4 bg-black/20">
        <div className="text-center">
          <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-1">Stellar Fee</p>
          <p className="text-xs font-black text-white font-mono tracking-tighter">{totalFeePct.toFixed(2)}%</p>
          {amountIn > 0 && (
            <p className="text-[8px] text-slate-700 font-bold uppercase mt-1">
              {totalFeeAmt.toFixed(4)} {tokenIn.symbol}
            </p>
          )}
        </div>
        <div className="text-center border-x border-white/5">
          <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-1">Maturity</p>
          <p className="text-xs font-black text-white uppercase tracking-tighter">Instant</p>
          <p className="text-[8px] text-slate-700 font-bold uppercase mt-1">Ledger Confirmed</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-1">Slippage</p>
          <p className={`text-xs font-black font-mono tracking-tighter ${parseFloat(slippage) > 1 ? "text-amber-500" : "text-emerald-400"}`}>
            {slippage}%
          </p>
          <p className="text-[8px] text-slate-700 font-bold uppercase mt-1">Tolerance</p>
        </div>
      </div>

      {/* Identity Footer */}
      <div className="flex flex-col items-center gap-1 opacity-20 py-2.5 bg-black/40">
         <div className="flex items-center gap-2">
            <ShieldCheck className="w-3 h-3 text-white" />
            <span className="text-[7px] text-white font-black uppercase tracking-[0.3em]">The Fortress Pathfinding Algorithm</span>
         </div>
         <p className="text-[8px] text-slate-700 font-mono font-bold uppercase tracking-tight">Public Global Stellar Network ; September 2015</p>
      </div>
    </div>
  );
}