/**
 * THE FORTRESS - COMPONENT: DepthChart.jsx
 * Location: src/components/amm/DepthChart.jsx
 * Logic: Orderbook surveillance depth data compilation and rendering charts.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript references for direct target environment parsing.
 */

import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Loader2, ShieldCheck, Activity } from "lucide-react";

function buildOrderBookUrl(pair) {
  let url = "https://horizon.stellar.org/order_book?limit=50";
  // Hardened asset type check: code length determines type
  const getAssetType = (code) => (code.length > 4 ? "credit_alphanum12" : "credit_alphanum4");

  url += pair.base.issuer
    ? `&selling_asset_type=${getAssetType(pair.base.code)}&selling_asset_code=${pair.base.code}&selling_asset_issuer=${pair.base.issuer}`
    : "&selling_asset_type=native";
  url += pair.counter.issuer
    ? `&buying_asset_type=${getAssetType(pair.counter.code)}&buying_asset_code=${pair.counter.code}&buying_asset_issuer=${pair.counter.issuer}`
    : "&buying_asset_type=native";
  return url;
}

function buildDepthData(bids, asks) {
  let bidCum = 0;
  const bidData = [...bids]
    .sort((a, b) => parseFloat(b.price) - parseFloat(a.price))
    .map((b) => {
      bidCum += parseFloat(b.amount);
      return { 
        price: parseFloat(b.price), 
        displayPrice: parseFloat(b.price).toLocaleString(undefined, { minimumFractionDigits: 2 }),
        bid: parseFloat(bidCum.toFixed(7)) // Stellar Stroop precision
      };
    });

  let askCum = 0;
  const askData = [...asks]
    .sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
    .map((a) => {
      askCum += parseFloat(a.amount);
      return { 
        price: parseFloat(a.price), 
        displayPrice: parseFloat(a.price).toLocaleString(undefined, { minimumFractionDigits: 2 }),
        ask: parseFloat(askCum.toFixed(7)) 
      };
    });

  // PRODUCTION HARDENING: Sorting is critical for the Area 'step' types to render correctly
  return [...bidData.reverse(), ...askData];
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-[#0e0e16] border border-white/10 rounded-xl p-3 shadow-2xl">
      <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2 border-b border-white/5 pb-1">Market Depth</div>
      <div className="text-white font-mono text-xs font-black mb-1">Price</div>
      {payload.map((p) => (
        p.value !== undefined && (
          <div key={p.dataKey} className={`text-[11px] font-black ${p.dataKey === 'bid' ? 'text-emerald-400' : 'text-red-400'}`}>
            {p.dataKey === 'bid' ? 'Cumulative Buy' : 'Cumulative Sell'}
          </div>
        )
      ))}
    </div>
  );
};

export default function DepthChart({ pair }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    
    fetch(buildOrderBookUrl(pair))
      .then((r) => r.json())
      .then((json) => {
        if (isMounted) {
          setData(buildDepthData(json.bids ?? [], json.asks ?? []));
        }
      })
      .catch(() => isMounted && setData([]))
      .finally(() => isMounted && setLoading(false));

    return () => { isMounted = false; };
  }, [pair]);

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-amber-500" />
          <h3 className="text-white font-black text-xs uppercase tracking-widest">Liquidity Depth</h3>
        </div>
        <span className="text-[9px] text-slate-700 font-mono font-bold">SEP-2015-MAINNET</span>
      </div>

      {loading ? (
        <div className="h-44 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Reading Orderbook...</p>
        </div>
      ) : (
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: -25 }}>
              <defs>
                <linearGradient id="colorBid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorAsk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis 
                dataKey="displayPrice" 
                tick={{ fill: "#475569", fontSize: 9, fontWeight: 'bold' }} 
                axisLine={false} 
                tickLine={false} 
                interval="preserveStartEnd" 
              />
              <YAxis 
                tick={{ fill: "#475569", fontSize: 9, fontWeight: 'bold' }} 
                axisLine={false} 
                tickLine={false} 
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <Area 
                type="stepAfter" 
                dataKey="bid" 
                stroke="#10b981" 
                fill="url(#colorBid)" 
                strokeWidth={2} 
                connectNulls={false} 
                animationDuration={1000}
              />
              <Area 
                type="stepBefore" 
                dataKey="ask" 
                stroke="#ef4444" 
                fill="url(#colorAsk)" 
                strokeWidth={2} 
                connectNulls={false} 
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Production Identity Footer */}
      <div className="flex items-center justify-center gap-2 pt-4 border-t border-white/[0.02] mt-2 opacity-30">
        <ShieldCheck className="w-3 h-3 text-white" />
        <span className="text-[8px] text-white font-black uppercase tracking-[0.3em]">The Fortress Live Ledger Feed</span>
      </div>
    </div>
  );
}