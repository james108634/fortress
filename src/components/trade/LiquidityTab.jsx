/**
 * THE FORTRESS - COMPONENT: LiquidityTab.jsx
 * Location: src/components/amm/LiquidityTab.jsx
 * Logic: Live on-chain DEX orderbook surveillance and liquidity monitoring vectors.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript references for clean remote execution.
 */

import { useEffect, useState, useCallback } from "react";
import { useWallet } from "../../hooks/useWallet";
import { fetchOrderBook, STELLAR_ASSETS } from "../../lib/horizonDex";
import { Droplets, Loader2, AlertTriangle, RefreshCw, ExternalLink, ShieldCheck } from "lucide-react";

function fmt(n, d = 4) {
  const num = parseFloat(n);
  if (isNaN(num)) return "—";
  return num.toLocaleString(undefined, { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: d 
  });
}

export default function LiquidityTab() {
  const wallet = useWallet();
  const [orderBook, setOrderBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadOrderBook = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Hardened to fetch the primary CVT/USDC liquidity pair
      const data = await fetchOrderBook(STELLAR_ASSETS.CVT, STELLAR_ASSETS.USDC);
      setOrderBook(data);
    } catch (e) {
      setError("Mainnet Sync Error: " + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadOrderBook(); }, [loadOrderBook]);

  const bestBid = orderBook?.bids?.[0];
  const bestAsk = orderBook?.asks?.[0];
  const spread = bestBid && bestAsk
    ? ((parseFloat(bestAsk.price) - parseFloat(bestBid.price)) / parseFloat(bestAsk.price) * 100).toFixed(4)
    : null;

  return (
    <div className="w-full max-w-md mx-auto space-y-5 pb-12">

      {/* Protocol Intelligence Header */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-blue-500/20 rounded-3xl px-6 py-5 shadow-2xl space-y-3">
        <div className="flex items-center gap-2">
          <div className="bg-blue-500/20 p-1.5 rounded-lg">
            <Droplets className="w-4 h-4 text-blue-400" />
          </div>
          <span className="text-white font-black text-xs uppercase tracking-widest">Global DEX Liquidity</span>
        </div>
        <p className="text-slate-500 text-[11px] leading-relaxed font-medium uppercase tracking-tight">
          The Fortress operates on the <span className="text-slate-300">September 2015</span> native exchange. Liquidity is held in on-chain pools, ensuring <span className="text-emerald-500">Atomic Settlement</span> without intermediary smart contract risk.
        </p>
      </div>

      {/* Live Order Book - Hardened UI */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.03] bg-white/[0.02]">
          <div className="flex flex-col">
            <span className="text-white font-black text-[10px] uppercase tracking-[0.2em]">CVT / USDC Book</span>
            <span className="text-[9px] text-emerald-500 font-mono font-bold uppercase tracking-tighter">Live Mainnet Feed</span>
          </div>
          <button 
            onClick={loadOrderBook} 
            disabled={loading} 
            className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all active:rotate-180"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-amber-500" : ""}`} />
          </button>
        </div>

        {error && (
          <div className="px-5 py-4 bg-red-500/5 text-red-400 text-[10px] font-bold uppercase flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {error}
          </div>
        )}

        {loading && !orderBook && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
            <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Polling Ledger...</p>
          </div>
        )}

        {!loading && orderBook && (
          <div className="grid grid-cols-1 xs:grid-cols-2 divide-y xs:divide-y-0 xs:divide-x divide-white/[0.03]">
            {/* Asks (Sells) */}
            <div className="min-w-0">
              <p className="text-red-500 text-[9px] font-black uppercase tracking-[0.2em] px-5 py-3 border-b border-white/[0.02] bg-red-500/5">Asks (Sell)</p>
              <div className="py-2">
                {[...orderBook.asks].slice(0, 8).reverse().map((a, i) => (
                  <div key={i} className="relative flex justify-between px-5 py-1.5 text-[10px] hover:bg-red-500/10 transition-colors">
                    <div
                      className="absolute inset-y-0 right-0 bg-red-500/10 transition-all duration-700"
                      style={{ width: `${Math.min(parseFloat(a.amount) / 1000 * 100, 100)}%` }}
                    />
                    <span className="text-red-400 font-mono font-bold relative z-10">{parseFloat(a.price).toFixed(2)}</span>
                    <span className="text-slate-500 font-mono font-bold relative z-10">{parseFloat(a.amount).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Bids (Buys) */}
            <div className="min-w-0">
              <p className="text-emerald-500 text-[9px] font-black uppercase tracking-[0.2em] px-5 py-3 border-b border-white/[0.02] bg-emerald-500/5">Bids (Buy)</p>
              <div className="py-2">
                {orderBook.bids.slice(0, 8).map((b, i) => (
                  <div key={i} className="relative flex justify-between px-5 py-1.5 text-[10px] hover:bg-emerald-500/10 transition-colors">
                    <div
                      className="absolute inset-y-0 left-0 bg-emerald-500/10 transition-all duration-700"
                      style={{ width: `${Math.min(parseFloat(b.amount) / 1000 * 100, 100)}%` }}
                    />
                    <span className="text-emerald-400 font-mono font-bold relative z-10">{parseFloat(b.price).toFixed(2)}</span>
                    <span className="text-slate-500 font-mono font-bold relative z-10">{parseFloat(b.amount).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {spread && (
          <div className="border-t border-white/[0.03] px-5 py-3.5 flex justify-between items-center bg-black/40">
            <span className="text-slate-600 text-[10px] font-black uppercase tracking-widest">Market Spread</span>
            <span className="text-white font-mono font-black text-[11px]">{spread}%</span>
          </div>
        )}
      </div>

      {/* Provisioning Links */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/5 rounded-3xl px-6 py-5 space-y-4 shadow-xl">
        <p className="text-white font-black text-xs uppercase tracking-widest">Mainnet Liquidity Gateways</p>
        <div className="space-y-2">
          {[
            { name: "AQUA Network",   desc: "Yield Incentive Management",      url: "https://aqua.network/pools",    color: "text-cyan-400"    },
            { name: "StellarX",       desc: "Native AMM Provisioning",         url: "https://www.stellarx.com",      color: "text-blue-400"    },
            { name: "LOBSTR",         desc: "Mobile Ledger Custody",            url: "https://lobstr.co",             color: "text-emerald-400" },
          ].map(p => (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all group"
            >
              <div className="min-w-0">
                <p className={`text-[11px] font-black uppercase tracking-tighter ${p.color}`}>{p.name}</p>
                <p className="text-slate-600 text-[10px] font-bold truncate uppercase">{p.desc}</p>
              </div>
              <ExternalLink className="w-3 h-3 text-slate-700 group-hover:text-white transition-colors shrink-0" />
            </a>
          ))}
        </div>
      </div>

      {/* Production Verification Footer */}
      <div className="flex flex-col items-center gap-1.5 opacity-30 pt-2">
         <div className="flex items-center gap-2">
            <ShieldCheck className="w-3 h-3 text-white" />
            <span className="text-[8px] text-white font-black uppercase tracking-[0.3em]">The Fortress Protocol Analysis</span>
         </div>
         <p className="text-[9px] text-slate-700 font-mono font-bold uppercase tracking-tight">
            Public Global Stellar Network ; September 2015
         </p>
      </div>
    </div>
  );
}