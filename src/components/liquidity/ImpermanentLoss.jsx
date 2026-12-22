/**
 * THE FORTRESS - COMPONENT: ImpermanentLoss.jsx
 * Location: src/components/amm/ImpermanentLoss.jsx
 * Logic: Constant Product AMM Impermanent Loss Risk Simulator.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript type constraints for flawless target runtime parsing.
 */

import { useState, useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { Info, TrendingDown } from "lucide-react";

// PRODUCTION HARDENING: 1 CVT = 1,336.00 USDC Spot Price Logic
function calcIL(priceRatio) {
  if (priceRatio <= 0) return 0;
  // IL = 2*sqrt(r)/(1+r) - 1
  return (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1;
}

function buildChartData() {
  const ratios = [];
  // Hardened curve: shows loss from 25% price to 400% price change
  for (let i = 25; i <= 400; i += 25) {
    const r = i / 100;
    ratios.push({
      ratio: `${i}%`,
      il: parseFloat((calcIL(r) * 100).toFixed(4)),
    });
  }
  return ratios;
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0e0e16] border border-white/10 rounded-xl p-3 text-[10px] shadow-2xl">
      <div className="text-slate-400 mb-1">Price change: <span className="text-white font-bold">{payload[0]?.payload?.ratio}</span></div>
      <div className="text-red-400 font-bold uppercase tracking-tighter">Value Loss%</div>
    </div>
  );
};

export default function ImpermanentLoss() {
  // Set default entry to your current production spot price
  const [entryA, setEntryA] = useState(""); 
  const [currentA, setCurrentA] = useState("");
  const [depositA, setDepositA] = useState(""); 
  const [depositB, setDepositB] = useState(""); 

  const chartData = useMemo(() => buildChartData(), []);

  const result = useMemo(() => {
    const ep = parseFloat(entryA);
    const cp = parseFloat(currentA);
    const dA = parseFloat(depositA);
    const dB = parseFloat(depositB);
    if (!ep || !cp || ep <= 0) return null;

    const r = cp / ep;
    const il = calcIL(r);
    const ilPct = (il * 100).toFixed(2);

    // Initial and HODL values in USDC terms
    const hodlValue = dA * cp + dB;

    // AMM value at current price (Standard Constant Product k = x * y)
    const k = dA * dB; 
    if (isNaN(k) || k <= 0) return { ilPct, hodlValue: "0.00", ammValue: "0.00", lostUsd: "0.00" };

    const newA = Math.sqrt(k / cp);
    const newB = newA * cp;
    const ammValue = (newA * cp) + newB;
    const lostUsd = hodlValue - ammValue;

    return { 
      ilPct, 
      hodlValue: hodlValue.toFixed(2), 
      ammValue: ammValue.toFixed(2), 
      lostUsd: lostUsd.toFixed(2) 
    };
  }, [entryA, currentA, depositA, depositB]);

  return (
    <div className="space-y-6 max-w-full overflow-hidden pb-10">
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-amber-400" />
            <h3 className="text-white font-black uppercase text-xs tracking-widest">IL Risk Simulator</h3>
          </div>
          <span className="text-[9px] text-slate-500 font-mono">STLR-MAINNET</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter ml-1">CVT Entry Price (USDC)</label>
            <input
              type="number" value={entryA} onChange={(e) => setEntryA(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:border-amber-500/50 outline-none transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter ml-1">CVT Current Price (USDC)</label>
            <input
              type="number" value={currentA} onChange={(e) => setCurrentA(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:border-amber-500/50 outline-none transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter ml-1">Deposit Amount (CVT)</label>
            <input
              type="number" value={depositA} onChange={(e) => setDepositA(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:border-amber-500/50 outline-none transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter ml-1">Deposit Amount (USDC)</label>
            <input
              type="number" value={depositB} onChange={(e) => setDepositB(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:border-amber-500/50 outline-none transition-all"
            />
          </div>
        </div>

        {result && depositA && depositB && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex flex-col items-center justify-center">
              <div className="text-red-400 font-black text-2xl">{result.ilPct}%</div>
              <div className="text-[10px] text-red-300/60 uppercase font-bold mt-1">Total IL</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-white font-bold text-base font-mono">${result.hodlValue}</div>
              <div className="text-[10px] text-slate-500 uppercase font-bold mt-1">If HODL'd</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-white font-bold text-base font-mono">${result.ammValue}</div>
              <div className="text-[10px] text-slate-500 uppercase font-bold mt-1">AMM Value</div>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
              <div className="text-red-400 font-bold text-base font-mono">-${result.lostUsd}</div>
              <div className="text-[10px] text-red-300/60 uppercase font-bold mt-1">Net Loss</div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <Info className="w-4 h-4 text-slate-500" />
          <h3 className="text-white font-bold text-xs uppercase tracking-widest">Projected IL Curve</h3>
        </div>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="ratio" tick={{ fill: "#475569", fontSize: 9 }} axisLine={false} tickLine={false} interval={1} />
              <YAxis tick={{ fill: "#475569", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <ReferenceLine x="100%" stroke="#fbbf24" strokeDasharray="5 5" label={{ value: 'Entry', fill: '#fbbf24', fontSize: 10, position: 'top' }} />
              <Area type="monotone" dataKey="il" stroke="#ef4444" fill="url(#colorIl)" strokeWidth={2} dot={false} />
              <defs>
                <linearGradient id="colorIl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="text-[10px] text-slate-600 mt-4 text-center italic">
          Ratio divergence in either direction causes IL. Calculated for Constant Product Pools on Mainnet.
        </p>
      </div>
    </div>
  );
}