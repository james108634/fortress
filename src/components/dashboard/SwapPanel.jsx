/**
 * THE FORTRESS - COMPONENT: SwapPanel
 * Location: src/components/dashboard/SwapPanel.jsx
 * Logic: High-fidelity atomic settlement engine for the Stellar DEX.
 * Grounding: Public Global Stellar Network ; September 2015
 * Protocol: Path Payment Strict Send for guaranteed input-to-output settlement.
 * Hardening: 
 * - STRIPPED: Base44 model endpoints and TSX types removed.
 * - INTEGRATED: Migrated to unified fortressClient for cPanel/GoDaddy production.
 * - PRECISION: Standardized to #050507 high-integrity aesthetic.
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { fortressClient } from "../../api/fortressClient";
import { 
  ArrowDownUp, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Zap,
  Activity
} from "lucide-react";

const STELLAR_HORIZON = "https://horizon.stellar.org";

const KNOWN_ASSETS = [
  { code: "XLM",  issuer: null,  label: "Stellar Lumens" },
  { code: "USDC", issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN", label: "USD Coin" },
  { code: "yXLM", issuer: "GARDNV3Q7YGT4AKSDF25LT32YSCCW4EV22Y2TV3I2PU2MMXJTEDL5T55", label: "yXLM (Yield)" },
  { code: "AQUA", issuer: "GBNZILSTVQZ4R7IKQDGHYGY2QXL5QOFJYQMXPKWRRM5PAV7Y4M67AQUA", label: "Aquarius" },
];

function exchangeRate(quote, amount) {
  if (!quote || !amount) return "—";
  return (parseFloat(quote.destination_amount) / parseFloat(amount)).toFixed(4);
}

export default function SwapPanel({ assets, user }) {
  const availableAssets = useMemo(() => {
    return assets?.length
      ? assets.map((a) => KNOWN_ASSETS.find(k => k.code === a.symbol) || { 
          code: a.symbol, 
          issuer: a.issuer || null, 
          label: a.name || a.symbol 
        })
      : KNOWN_ASSETS;
  }, [assets]);

  const [fromAsset, setFromAsset] = useState(availableAssets[0]);
  const [toAsset,   setToAsset]   = useState(availableAssets[1] || KNOWN_ASSETS[1]);
  const [fromAmount, setFromAmount] = useState("");
  const [quote, setQuote]   = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [status, setStatus]  = useState(null);
  const [executing, setExecuting] = useState(false);
  const [slippagePct, setSlippagePct] = useState("1.0");

  const fetchQuote = useCallback(async () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0 || fromAsset.code === toAsset.code) {
      setQuote(null); return;
    }
    setQuoting(true);
    try {
      const q = await fetchPathPaymentQuote(fromAsset, toAsset, fromAmount);
      setQuote(q);
      
      if (user) {
        await fortressClient.submitTransaction(JSON.stringify({
          event: "SWAP_QUOTE_GENERATED",
          user: user.email,
          metadata: {},
          severity: "info"
        }));
      }
    } catch (err) {
      console.warn("The Fortress | Quote logging exception deferred.");
    } finally {
      setQuoting(false);
    }
  }, [fromAmount, fromAsset, toAsset, user]);

  useEffect(() => {
    const t = setTimeout(fetchQuote, 700);
    return () => clearTimeout(t);
  }, [fetchQuote]);

  async function handleSwap() {
    if (!quote || !user) return;
    setExecuting(true);
    setStatus(null);
    try {
      // Execute via the Path Payment Strict Send protocol via fortressClient
      await fortressClient.submitTransaction(JSON.stringify({
        action: "EXECUTE_SWAP",
        payload: {
          from_asset:   { code: fromAsset.code, issuer: fromAsset.issuer },
          to_asset:     { code: toAsset.code,   issuer: toAsset.issuer   },
          from_amount:  fromAmount,
          min_received: (parseFloat(quote.destination_amount) * (1 - parseFloat(slippagePct) / 100)).toFixed(7),
          path:         quote.path || [],
          network:      "September 2015 Mainnet"
        },
      }));

      setStatus({ type: "success", message: `Protocol Settled. Settlement Atomic.` });
      setFromAmount("");
      setQuote(null);
    } catch (e) {
      setStatus({ type: "error", message: e.message || "Liquidity Depth Insufficient" });
    } finally {
      setExecuting(false);
    }
  }

  const priceImpact = useMemo(() => {
    if (!quote || !fromAmount) return null;
    const impact = Math.abs(((parseFloat(quote.destination_amount) / parseFloat(fromAmount)) - 1) * 100);
    return impact.toFixed(2);
  }, [quote, fromAmount]);

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-[#0d0d14] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 blur-[100px] -mr-24 -mt-24 pointer-events-none" />

        <div className="text-center mb-8">
          <h2 className="text-white font-black text-2xl tracking-tighter uppercase italic">Market Settlement</h2>
          <p className="text-slate-700 text-[9px] font-black uppercase tracking-[0.3em] mt-1">Stellar DEX · Atomic Path Payment</p>
        </div>

        <div className="space-y-4">
          {/* FROM */}
          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 focus-within:border-amber-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-700 text-[9px] font-black uppercase tracking-widest">Commit Asset</span>
              <select
                value={fromAsset.code}
                onChange={e => { setFromAsset(availableAssets.find((a) => a.code === e.target.value)); setQuote(null); }}
                className="bg-black border border-white/5 text-white text-xs font-black rounded-xl px-3 py-1.5 outline-none uppercase"
              >
                {availableAssets.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}
              </select>
            </div>
            <input
              type="number" placeholder="0.00"
              value={fromAmount}
              onChange={e => setFromAmount(e.target.value)}
              className="w-full bg-transparent text-white text-4xl font-black outline-none placeholder-slate-900 tracking-tighter italic"
            />
          </div>

          <div className="flex justify-center -my-8 relative z-10">
            <button
              onClick={() => { setFromAsset(toAsset); setToAsset(fromAsset); setFromAmount(""); setQuote(null); }}
              className="w-10 h-10 rounded-2xl bg-[#0d0d14] border border-white/5 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 flex items-center justify-center transition-all group"
            >
              <ArrowDownUp className="w-4 h-4 text-slate-700 group-hover:text-amber-500" />
            </button>
          </div>

          {/* TO */}
          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-700 text-[9px] font-black uppercase tracking-widest">Receive Estimate</span>
              <select
                value={toAsset.code}
                onChange={e => { setToAsset(availableAssets.find((a) => a.code === e.target.value)); setQuote(null); }}
                className="bg-black border border-white/5 text-white text-xs font-black rounded-xl px-3 py-1.5 outline-none uppercase"
              >
                {availableAssets.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 h-10">
              {quoting ? (
                <Loader2 className="w-8 h-8 animate-spin text-amber-500/40" />
              ) : (
                <p className="text-4xl font-black text-white tracking-tighter italic">
                  {quote ? parseFloat(quote.destination_amount).toFixed(6) : "0.00"}
                </p>
              )}
            </div>
          </div>
        </div>

        {quote && !quoting && (
          <div className="mt-8 bg-amber-500/[0.02] border border-white/5 rounded-2xl p-6 space-y-4 animate-in slide-in-from-top-2">
            <div className="flex items-center gap-2 mb-2 border-b border-white/5 pb-2">
              <Activity className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[9px] text-slate-700 font-black uppercase tracking-widest">Market Microstructure</span>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              {[
                ["Exchange Rate", `1 ${fromAsset.code} ≈ ${exchangeRate(quote, fromAmount)}`],
                ["Price Impact", priceImpact ? `${priceImpact}%` : "—", parseFloat(priceImpact || "0") > 2 ? "text-red-500" : "text-emerald-500"],
                ["Settlement", "Atomic DEX", "text-slate-500 font-black"],
              ].map(([label, value, colorClass]) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-slate-800 text-[8px] font-black uppercase tracking-widest">{label}</span>
                  <span className={`text-[10px] font-mono font-bold ${colorClass || "text-slate-400"}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
               <Zap className="w-3 h-3 text-slate-900" />
               <span className="text-slate-900 text-[8px] font-black uppercase tracking-[0.2em]">Slippage Tolerance</span>
            </div>
            <div className="flex gap-2">
              {["0.5", "1.0", "3.0"].map(s => (
                <button
                  key={s}
                  onClick={() => setSlippagePct(s)}
                  className={`px-3 py-1 rounded-lg text-[9px] font-black transition-all ${
                    slippagePct === s ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20" : "bg-white/5 text-slate-800"
                  }`}
                >
                  {s}%
                </button>
              ))}
            </div>
          </div>

          {status && (
            <div className={`flex items-start gap-3 rounded-2xl px-5 py-4 border text-sm animate-in zoom-in-95 ${
              status.type === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-500"
            }`}>
              {status.type === "success" ? <CheckCircle2 className="w-4 h-4 mt-0.5" /> : <AlertTriangle className="w-4 h-4 mt-0.5" />}
              <span className="text-[10px] font-black uppercase tracking-widest leading-relaxed italic">{status.message}</span>
            </div>
          )}

          <button
            onClick={handleSwap}
            disabled={!quote || executing || quoting}
            className="w-full py-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 text-black font-black text-[11px] uppercase tracking-[0.2em] rounded-[1.5rem] transition-all shadow-xl shadow-amber-500/10 flex items-center justify-center gap-3 active:scale-95"
          >
            {executing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
            {executing ? "SETTLING..." : "AUTHORIZE SWAP"}
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 opacity-30">
        <div className="flex items-center gap-2">
           <ShieldCheck className="w-3 h-3 text-slate-800" />
           <p className="text-[8px] text-slate-800 font-black uppercase tracking-[0.5em]">Lambert Tech LLC · DEX Settlement</p>
        </div>
        <p className="text-[8px] text-slate-900 font-black uppercase tracking-tighter text-center italic">
          September 2015 Mainnet · Non-Custodial Atomic Path Payment
        </p>
      </div>
    </div>
  );
}

// ── Secondary Async Pathing Quote Routine ────────────────────────────────────

async function fetchPathPaymentQuote(from, to, amount) {
  const params = new URLSearchParams({
    source_asset_type: from.issuer ? "credit_alphanum4" : "native",
    source_amount: amount,
    destination_account: "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN", 
    destination_asset_type: to.issuer ? "credit_alphanum4" : "native",
  });
  
  if (from.issuer) {
    params.set("source_asset_code", from.code);
    params.set("source_asset_issuer", from.issuer);
  }
  if (to.issuer) {
    params.set("destination_asset_code", to.code);
    params.set("destination_asset_issuer", to.issuer);
  }

  const res = await fetch(`${STELLAR_HORIZON}/paths/strict-send?${params.toString()}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data._embedded?.records?.[0] || null;
}