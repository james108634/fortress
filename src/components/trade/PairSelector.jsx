/**
 * THE FORTRESS - COMPONENT: PairSelector.jsx
 * Location: src/components/dex/PairSelector.jsx
 * Logic: Horizon trade aggregation data fetcher and dynamic pair controller.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript references for raw deployment layout processing.
 */

import { useState, useEffect } from "react";
import { ChevronDown, TrendingUp, TrendingDown, ShieldCheck } from "lucide-react";

const POPULAR_PAIRS = [
  {
    label: "CVT/USDC",
    base: { code: "CVT", issuer: "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND" },
    counter: { code: "USDC", issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN" }
  },
  {
    label: "XLM/USDC",
    base: { code: "XLM", issuer: null },
    counter: { code: "USDC", issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN" }
  },
];

export default function PairSelector({ pair, onChange }) {
  const [ticker, setTicker] = useState(null);
  const [open, setOpen] = useState(false);

  const currentLabel =
    POPULAR_PAIRS.find(
      (p) => p.base.code === pair.base.code && p.counter.code === pair.counter.code
    )?.label ?? `${pair.base.code}/${pair.counter.code}`;

  useEffect(() => {
    // Hardened asset type check: code length determines type
    const getAssetType = (asset) => (!asset.issuer ? "native" : asset.code.length > 4 ? "credit_alphanum12" : "credit_alphanum4");

    const baseType = getAssetType(pair.base);
    const counterType = getAssetType(pair.counter);

    fetch(
      `https://horizon.stellar.org/trade_aggregations?base_asset_type=${baseType}&base_asset_code=${pair.base.code}&base_asset_issuer=${pair.base.issuer ?? ""}&counter_asset_type=${counterType}&counter_asset_code=${pair.counter.code}&counter_asset_issuer=${pair.counter.issuer ?? ""}&resolution=3600000&limit=2&order=desc`
    )
      .then((r) => r.json())
      .then((data) => {
        const records = data?._embedded?.records;
        if (records && records.length >= 2) {
          const latest = parseFloat(records[0].close);
          const prev = parseFloat(records[1].close);
          const change = (((latest - prev) / prev) * 100).toFixed(2);
          setTicker({ 
            price: latest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 }), 
            change, 
            up: latest >= prev, 
            volume: records[0].base_volume 
          });
        }
      })
      .catch(() => {});
  }, [pair]);

  return (
    <div className="flex flex-wrap items-center gap-4 sm:gap-8 bg-[#0e0e16]/60 backdrop-blur-md p-3 rounded-2xl border border-white/5 shadow-xl">
      {/* Pair Dropdown */}
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-3 bg-black/40 hover:bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-white font-black text-base sm:text-lg transition-all active:scale-95"
        >
          <span className="tracking-tighter uppercase">{currentLabel}</span>
          <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        
        {open && (
          <div className="absolute top-full left-0 mt-3 bg-[#13131a] border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-[100] min-w-[220px] animate-in fade-in slide-in-from-top-2">
            <div className="px-4 py-2 border-b border-white/5 bg-white/5">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Market Pairs</p>
            </div>
            {POPULAR_PAIRS.map((p) => (
              <button
                key={p.label}
                onClick={() => { onChange(p); setOpen(false); }}
                className="w-full text-left px-5 py-4 text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-white/5 hover:text-amber-500 transition-all border-b border-white/[0.02] last:border-0"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Ticker Stats */}
      {ticker ? (
        <div className="flex items-center gap-5 sm:gap-8 min-w-0">
          <div className="flex flex-col">
            <span className="text-slate-600 text-[9px] font-black uppercase tracking-widest leading-none mb-1">Spot Price</span>
            <span className="text-white font-mono font-black text-lg sm:text-xl leading-none tracking-tighter">
              {ticker.price} <span className="text-[10px] text-slate-600">USDC</span>
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-slate-600 text-[9px] font-black uppercase tracking-widest leading-none mb-1">24h Change</span>
            <div className={`flex items-center gap-1 text-sm font-black tracking-tighter leading-none ${ticker.up ? "text-emerald-400" : "text-red-400"}`}>
              {ticker.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {ticker.change}%
            </div>
          </div>

          <div className="hidden xs:flex flex-col">
            <span className="text-slate-600 text-[9px] font-black uppercase tracking-widest leading-none mb-1">Base Volume</span>
            <span className="text-slate-300 font-mono font-bold text-xs leading-none">
              {parseFloat(ticker.volume).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-slate-800 animate-pulse" />
          <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest italic">Syncing Ledger...</span>
        </div>
      )}

      {/* Network Verification */}
      <div className="ml-auto hidden md:flex items-center gap-2 border-l border-white/5 pl-8">
        <ShieldCheck className="w-4 h-4 text-white opacity-20" />
        <div className="flex flex-col items-end">
           <span className="text-[8px] text-white/30 font-black uppercase tracking-widest">Mainnet Consensus</span>
           <span className="text-[8px] text-slate-700 font-mono font-bold uppercase tracking-tighter">September 2015</span>
        </div>
      </div>
    </div>
  );
}