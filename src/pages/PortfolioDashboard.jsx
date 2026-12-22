/**
 * THE FORTRESS - PAGE: Portfolio Intelligence
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/PortfolioDashboard.js
 * Logic: Aggregated performance metrics and asset allocation visualization.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for live ledger data.
 * - Standardized to #0b0c10 high-integrity aesthetic.
 */

import { useState, useEffect, useMemo, useCallback } from "react";
import Navbar from "../components/home/Navbar";
import {
  AreaChart, Area, PieChart, Pie, Cell, 
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Wallet, DollarSign, BarChart2, PieChart as PieIcon, RefreshCw } from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { fortressClient } from "../api/fortressClient";
import { useAuth } from "../lib/AuthContext";

// ── Asset Definitions ─────────────────────────────────────────────────────────
const ASSET_CONFIG = [
  { symbol: "XLM",  name: "Stellar Lumens",  emoji: "✦", color: "#66fcf1" },
  { symbol: "USDC", name: "USD Coin",        emoji: "💵", color: "#10b981" },
  { symbol: "CVT",  name: "Conviction",      emoji: "🛡️", color: "#f59e0b" },
  { symbol: "AQUA", name: "Aquarius",        emoji: "🌊", color: "#45a29e" },
  { symbol: "yXLM", name: "Ultra-Liquid",    emoji: "💧", color: "#8b5cf6" },
];

function fmt$(n) {
  return n >= 1000 ? `$${(n / 1000).toFixed(2)}k` : `$${n.toFixed(2)}`;
}

// ── Sub components ────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, color, bg }) {
  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/20 rounded-2xl p-5 hover:border-[#66fcf1]/30 transition-all shadow-[0_4px_15px_rgba(0,0,0,0.4)]">
      <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <p className="text-2xl font-black text-white tracking-tighter">{value}</p>
      <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest mt-1">{label}</p>
      {sub && <p className="text-[10px] mt-1 font-bold text-[#c5c6c7] opacity-60">{sub}</p>}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function PortfolioDashboard() {
  const wallet = useWallet();
  const { user } = useAuth();
  
  const [range, setRange] = useState("1M");
  const [loading, setLoading] = useState(false);
  const [liveHoldings, setLiveHoldings] = useState([]);
  const [history, setHistory] = useState([]);

  /**
   * RECONCILE_PERFORMANCE_METRICS
   * Logic: Parallel audit of holdings and historical performance via unified gateway.
   */
  const loadPerformanceData = useCallback(async () => {
    setLoading(true);
    try {
      const stats = await fortressClient.getExchangeStats();
      
      const holdings = (stats.holdings || []).map((h) => ({
        ...h,
        ...ASSET_CONFIG.find(c => c.symbol === h.symbol)
      }));
      
      setLiveHoldings(holdings);
      setHistory(stats.performanceHistory?.[range] || []);
    } catch (e) {
      console.warn("The Fortress | Performance reconciliation deferred.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadPerformanceData();
  }, [loadPerformanceData]);

  const enriched = useMemo(() => {
    if (liveHoldings.length === 0) return [];
    const total = liveHoldings.reduce((s, h) => s + h.amount * h.price, 0);
    return liveHoldings.map(h => {
      const value = h.amount * h.price;
      const costVal = h.amount * h.costBasis;
      return { 
        ...h, 
        value, 
        costVal, 
        allocPct: (value / total) * 100, 
        plUsd: value - costVal,
        plPct: ((h.price - h.costBasis) / h.costBasis) * 100
      };
    });
  }, [liveHoldings]);

  const totalValue = enriched.reduce((s, h) => s + h.value, 0);
  const totalCost = enriched.reduce((s, h) => s + h.costVal, 0);
  const totalPL = totalValue - totalCost;
  const isProfit = totalPL >= 0;

  const pieData = enriched.map(h => ({ 
    name: h.symbol, 
    value: parseFloat(h.allocPct.toFixed(1)), 
    color: h.color 
  }));

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      <div className="pt-24 pb-20 px-6">
        <div className="max-w-7xl mx-auto space-y-8">

          {/* Hardened Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white">Intelligence</h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                {wallet.address ? `BearTrap wallet: ${wallet.address.slice(0,8)}...` : "BearTrap wallet not provisioned"}
              </p>
            </div>
            <button 
              onClick={loadPerformanceData} 
              className="p-3 bg-[#1f2833] rounded-2xl border border-[#45a29e]/30 hover:border-[#66fcf1] transition-all"
            >
              <RefreshCw className={`w-5 h-5 text-[#66fcf1] ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Net Worth" value={fmt$(totalValue)} icon={Wallet} color="text-[#66fcf1]" bg="bg-[#66fcf1]/10" />
            <StatCard label="Total Invested" value={fmt$(totalCost)} icon={DollarSign} color="text-[#45a29e]" bg="bg-[#45a29e]/10" />
            <StatCard label="Total P&L" value={`${isProfit ? "+" : ""}${fmt$(totalPL)}`} icon={isProfit ? TrendingUp : TrendingDown} color={isProfit ? "text-emerald-400" : "text-red-400"} bg={isProfit ? "bg-emerald-500/10" : "bg-red-500/10"} />
            <StatCard label="Asset Count" value={enriched.length} icon={BarChart2} color="text-amber-400" bg="bg-amber-400/10" />
          </div>

          {/* Main Chart Logic */}
          <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-8">
               <span className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">Net Worth Over Time</span>
               <div className="flex gap-1.5 p-1 bg-[#0b0c10] rounded-xl border border-[#45a29e]/20">
                {["7D","1M","3M","1Y"].map(r => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${range === r ? "bg-[#66fcf1] text-[#0b0c10]" : "text-[#45a29e] hover:text-white"}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#66fcf1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#66fcf1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#66fcf1" strokeWidth={3} fill="url(#netWorthGradient)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Allocation & P&L Breakdown */}
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* Allocation */}
            <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              <div className="flex items-center gap-3 mb-8">
                <PieIcon className="w-4 h-4 text-[#66fcf1]" />
                <span className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">Asset Allocation</span>
              </div>
              <div className="flex items-center gap-8">
                <ResponsiveContainer width={180} height={180}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-3">
                  {enriched.map(h => (
                    <div key={h.symbol} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: h.color }} />
                        <span className="text-[11px] font-bold text-[#c5c6c7]">{h.symbol}</span>
                      </div>
                      <span className="text-[11px] font-black text-white">{h.allocPct.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Profit/Loss Feed */}
            <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              <div className="flex items-center gap-3 mb-8">
                <BarChart2 className="w-4 h-4 text-emerald-400" />
                <span className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">P&L Breakdown</span>
              </div>
              <div className="space-y-4">
                {enriched.map(h => (
                  <div key={h.symbol} className="flex items-center justify-between p-4 bg-[#0b0c10]/40 border border-[#45a29e]/10 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{h.emoji}</span>
                      <span className="text-xs font-black text-white">{h.symbol}</span>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs font-black ${h.plUsd >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {h.plUsd >= 0 ? '+' : ''}{fmt$(h.plUsd)}
                      </p>
                      <p className="text-[9px] font-bold text-[#45a29e] uppercase tracking-widest opacity-60">
                        Basis: ${h.costBasis.toFixed(3)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="text-center pt-10 pb-10">
            <p className="text-[#45a29e] opacity-40 text-[8px] font-black uppercase tracking-[0.4em]">
              Performance Audit Reconciled via Fortress Sentinel · Ledger Entry: September 2015
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
