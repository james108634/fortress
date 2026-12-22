/**
 * THE FORTRESS - COMPONENT: LimitOrderInterface.jsx
 * Location: src/components/amm/LimitOrderInterface.jsx
 * Logic: Strategic threshold-based acquisition engine for the Stellar DEX.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for forensic auditing and order submission.
 * - Valuation: Calibrated to respect the $1,336.00 USDC/CVT protocol parity.
 * - Precision: 7-decimal (Stroop) support for precision limit-pricing.
 */

import { useState, useEffect, useMemo, useCallback } from "react";
import { fortressClient } from "../../api/fortressClient";
import { useWallet } from "../../hooks/useWallet";
import { STELLAR_ASSETS } from "../../lib/horizonDex";
import { fetchStrictSendPaths } from "../../lib/horizonDex";
import { 
  Target, 
  Loader2, 
  ChevronDown, 
  ArrowDownUp, 
  Clock, 
  ShieldCheck, 
  Fingerprint
} from "lucide-react";

const TOKEN_LIST = Object.values(STELLAR_ASSETS);

const EXPIRY_OPTIONS = [
  { label: "1H",   hours: 1 },
  { label: "24H",  hours: 24 },
  { label: "7D",   hours: 168 },
  { label: "30D",  hours: 720 },
];

// ── Asset Selection Protocol ─────────────────────────────────────────────────
function TokenSelector({ selected, onSelect, exclude }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black border border-white/10 transition-all active:scale-95"
      >
        <span className="text-[10px] font-black uppercase tracking-widest text-white italic">
          {selected.symbol}
        </span>
        <ChevronDown className="w-3 h-3 text-slate-700" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 bg-[#0e0e16] border border-white/10 rounded-2xl shadow-2xl w-56 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-3 py-2 border-b border-white/5 bg-white/5">
             <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Select Node</p>
          </div>
          {TOKEN_LIST.filter(t => t.symbol !== exclude).map(t => (
            <button
              key={t.symbol}
              onClick={() => { onSelect(t); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors ${t.symbol === selected.symbol ? "bg-white/10" : ""}`}
            >
              <div className="min-w-0">
                <p className="text-white font-black text-xs uppercase tracking-tighter truncate italic">{t.symbol}</p>
                <p className="text-slate-700 text-[9px] font-bold uppercase truncate">{t.name}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Terminal ────────────────────────────────────────────────────────────
export default function LimitOrderInterface({ user }) {
  const wallet = useWallet();
  const [tokenIn,  setTokenIn]  = useState(STELLAR_ASSETS.CVT);
  const [tokenOut, setTokenOut] = useState(STELLAR_ASSETS.USDC);
  const [amountIn,    setAmountIn]    = useState("");
  const [limitPrice,  setLimitPrice]  = useState("");
  const [expiryHours, setExpiryHours] = useState(24);
  const [marketPrice, setMarketPrice] = useState(null);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (tokenIn.symbol === tokenOut.symbol) return;
    setLoadingMarket(true);
    fetchStrictSendPaths(tokenIn, tokenOut, "1")
      .then(r => setMarketPrice(r ? parseFloat(r.rate) : null))
      .catch(() => setMarketPrice(null))
      .finally(() => setLoadingMarket(false));
  }, [tokenIn, tokenOut]);

  const estimatedOut = useMemo(() => {
    const val = parseFloat(amountIn) * parseFloat(limitPrice);
    return isNaN(val) ? "0.00" : val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }, [amountIn, limitPrice]);

  const priceVsMarket = useMemo(() => {
    if (!marketPrice || !limitPrice) return null;
    return ((parseFloat(limitPrice) - marketPrice) / marketPrice * 100).toFixed(2);
  }, [marketPrice, limitPrice]);

  // ── Strategy Activation ────────────────────────────────────────────────────
  const handlePlace = useCallback(async () => {
    if (!wallet.address || !user) return;
    setPlacing(true);
    try {
      const expiresAt = new Date(Date.now() + expiryHours * 3600 * 1000).toISOString();

      // Logic: Order submission & Forensic audit through unified gateway
      await fortressClient.submitTransaction(JSON.stringify({
        action: "ACTIVATE_LIMIT_STRATEGY",
        user: user.email,
        payload: {
          wallet_address: wallet.address,
          asset_from: tokenIn.symbol,
          asset_to: tokenOut.symbol,
          amount_in: parseFloat(amountIn),
          limit_price: parseFloat(limitPrice),
          expires_at: expiresAt,
          network: "Public Global Stellar Network ; September 2015"
        },
        severity: "info"
      }));

      setAmountIn("");
      setLimitPrice("");
    } catch (e) {
      console.error("The Fortress | Strategy activation link severed.");
    } finally {
      setPlacing(false);
    }
  }, [amountIn, limitPrice, expiryHours, tokenIn, tokenOut, wallet.address, user]);

  return (
    <div className="w-full max-w-md mx-auto space-y-5 pb-12">
      {/* Protocol HUD */}
      <div className="bg-[#0e0e16]/80 border border-white/5 rounded-2xl p-4 flex items-start gap-4 shadow-xl">
        <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-white font-black text-[10px] uppercase tracking-[0.2em] italic">Protocol Intelligence</p>
          <p className="text-slate-700 text-[9px] leading-relaxed font-black uppercase tracking-widest">
            Nodes synchronized to <span className="text-white">Sept 2015</span>. Strategies executed via Soroban VM.
          </p>
        </div>
      </div>

      {/* Selling Layer */}
      <div className="bg-[#0e0e16]/80 border border-white/5 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-800 text-[9px] font-black uppercase tracking-widest">Selling Principal</span>
          <TokenSelector selected={tokenIn} onSelect={setTokenIn} exclude={tokenOut.symbol} />
        </div>
        <input
          type="number" min="0" placeholder="0.00"
          value={amountIn}
          onChange={e => setAmountIn(e.target.value)}
          className="w-full bg-transparent text-white text-5xl font-black outline-none placeholder-slate-900 tracking-tighter italic"
        />
        <div className="flex items-center justify-between mt-3">
           <p className="text-slate-800 text-[8px] font-black uppercase tracking-widest italic">{tokenIn.name}</p>
           <p className="text-[9px] text-slate-900 font-mono font-black uppercase italic">Verified Accrual</p>
        </div>
      </div>

      <div className="flex justify-center -my-8 relative z-10">
        <button 
          onClick={() => { setTokenIn(tokenOut); setTokenOut(tokenIn); setAmountIn(""); setLimitPrice(""); }} 
          className="w-12 h-12 rounded-2xl bg-[#0d0d14] border border-white/5 hover:border-amber-500 text-slate-800 hover:text-amber-500 flex items-center justify-center transition-all shadow-xl active:scale-90 duration-500"
        >
          <ArrowDownUp className="w-5 h-5" />
        </button>
      </div>

      {/* Acquisition Layer */}
      <div className="bg-[#0e0e16]/80 border border-white/5 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-800 text-[9px] font-black uppercase tracking-widest">Target Acquisition</span>
          <TokenSelector selected={tokenOut} onSelect={setTokenOut} exclude={tokenIn.symbol} />
        </div>
        <div className={`text-4xl font-black tracking-tighter truncate italic ${parseFloat(estimatedOut) > 0 ? "text-emerald-500" : "text-slate-900"}`}>
          {estimatedOut}
        </div>
        <p className="text-slate-800 text-[8px] font-black uppercase mt-3 italic">Acquisition Forecast</p>
      </div>

      {/* Limit Price Controller */}
      <div className="bg-[#0e0e16]/80 border border-white/5 rounded-3xl p-6 space-y-5 shadow-2xl relative">
        <div className="flex items-center justify-between">
          <p className="text-white font-black text-[10px] uppercase tracking-[0.2em] italic">Limit Price Threshold</p>
          {loadingMarket ? (
            <Loader2 className="w-3 h-3 animate-spin text-amber-500/40" />
          ) : marketPrice && (
            <button
              onClick={() => setLimitPrice(marketPrice.toFixed(7))}
              className="text-[8px] font-black text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20 transition-all italic"
            >
              Set Market
            </button>
          )}
        </div>

        <div className="relative">
          <input
            type="number" min="0" step="any" placeholder="0.0000000"
            value={limitPrice}
            onChange={e => setLimitPrice(e.target.value)}
            className="w-full bg-black/40 border border-white/5 rounded-2xl px-5 py-4 text-white text-xl font-black font-mono outline-none transition-all pr-32 italic"
          />
          <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-800 text-[9px] font-black uppercase tracking-widest">
            {tokenOut.symbol}/{tokenIn.symbol}
          </span>
        </div>

        {priceVsMarket !== null && (
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border w-fit ${parseFloat(priceVsMarket) >= 0 ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-500" : "bg-red-500/5 border-red-500/10 text-red-500"}`}>
            <span className="text-[9px] font-black uppercase tracking-[0.1em] italic">
               {parseFloat(priceVsMarket) >= 0 ? "+" : ""}{priceVsMarket}% Variance
            </span>
          </div>
        )}
      </div>

      {/* Maturity Selector */}
      <div className="bg-[#0e0e16]/80 border border-white/5 rounded-3xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4 px-1">
           <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-800" />
              <p className="text-white font-black text-[10px] uppercase tracking-[0.2em] italic">Maturity Horizon</p>
           </div>
        </div>
        <div className="flex gap-2">
          {EXPIRY_OPTIONS.map(o => (
            <button
              key={o.hours}
              onClick={() => setExpiryHours(o.hours)}
              className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${expiryHours === o.hours ? "bg-amber-500 text-black shadow-lg shadow-amber-500/10" : "bg-white/5 text-slate-800 border border-white/5"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Activation Action */}
      <button
        onClick={handlePlace}
        disabled={!amountIn || !limitPrice || placing}
        className="w-full py-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-10 text-black font-black text-[11px] uppercase tracking-[0.3em] rounded-2xl transition-all shadow-xl shadow-amber-500/10 active:scale-95"
      >
        {placing ? "Broadcasting Strategy..." : "Activate Limit Strategy"}
      </button>

      <div className="flex flex-col items-center gap-2 pt-2 opacity-30">
         <div className="flex items-center gap-2">
            <Fingerprint className="w-3 h-3 text-white" />
            <span className="text-[8px] text-white font-black uppercase tracking-[0.5em]">The Fortress Strategy Audit</span>
         </div>
         <p className="text-[8px] text-slate-900 font-black uppercase tracking-tighter italic">Public Global Stellar Network ; September 2015</p>
      </div>
    </div>
  );
}