/**
 * THE FORTRESS - PAGE 30: MultiChainPortfolio
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/MultiChainPortfolio.js
 * Logic: Cross-chain asset reconciliation (Pi, Stellar, EVM, Solana, BTC).
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Implemented high-precision multi-chain allocation charting.
 * - Optimized address detection for architectural protocol consistency.
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useMultiChainBalances } from "../hooks/useMultiChainBalances";
import { useWallet } from "../hooks/useWallet";
import Navbar from "../components/home/Navbar";
import { Loader2, Globe, TrendingUp, Coins, ShieldCheck, Search } from "lucide-react";

const CHAIN_META = {
  pi:        { label: "Pi Network",  color: "#a855f7", emoji: "π" },
  stellar:   { label: "Stellar",     color: "#66fcf1", emoji: "✦" },
  solana:    { label: "Solana",      color: "#10b981", emoji: "◎" },
  bitcoin:   { label: "Bitcoin",     color: "#f59e0b", emoji: "₿" },
  ethereum:  { label: "Ethereum",    color: "#6366f1", emoji: "Ξ" },
  bsc:       { label: "BNB Chain",   color: "#eab308", emoji: "⬡" },
  polygon:   { label: "Polygon",     color: "#8b5cf6", emoji: "⬟" },
  arbitrum:  { label: "Arbitrum",    color: "#60a5fa", emoji: "△" },
  avalanche: { label: "Avalanche",   color: "#ef4444", emoji: "▲" },
  base:      { label: "Base",        color: "#2563eb", emoji: "◈" },
  optimism:  { label: "Optimism",    color: "#f97316", emoji: "⬡" },
  unknown:   { label: "Other",       color: "#45a29e", emoji: "?" },
};

function fmt(n, d = 2) {
  return parseFloat(n || 0).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
}

function StatCard({ label, value, sub, icon: Icon, color }) {
  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2rem] p-6 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-lg bg-[#0b0c10] ${color}`}>
            <Icon className="w-4 h-4" />
        </div>
        <span className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
      </div>
      <p className="text-3xl font-black tracking-tighter text-white">{value}</p>
      {sub && <p className="text-[#45a29e] text-[10px] font-bold uppercase tracking-widest mt-2 opacity-60">{sub}</p>}
    </div>
  );
}

export default function MultiChainPortfolio() {
  const wallet = useWallet();
  const [manualAddr, setManualAddr] = useState("");
  const [queryAddr, setQueryAddr] = useState(wallet.address || "");
  const [queryChain, setQueryChain] = useState(wallet.chain || null);

  const { balances, byChain, totalUsd, loading, refresh } = useMultiChainBalances(
    queryAddr,
    queryChain
  );

  const pieData = useMemo(() => {
    return Object.entries(byChain).map(([chain, bals]) => {
      const usd = bals.reduce((s, b) => s + (b.usdValue || 0), 0);
      const meta = CHAIN_META[chain] || CHAIN_META.unknown;
      return { name: meta.label, value: usd, color: meta.color, chain };
    }).filter(d => d.value > 0).sort((a, b) => b.value - a.value);
  }, [byChain]);

  function handleLoad(e) {
    e.preventDefault();
    const addr = manualAddr.trim() || wallet.address;
    if (!addr) return;
    const chain = addr.startsWith("G") ? "stellar" : addr.startsWith("0x") ? "evm" : "solana";
    setQueryAddr(addr);
    setQueryChain(chain);
  }

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto space-y-10">

          {/* Hardened Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                <Globe className="w-9 h-9 text-[#66fcf1] fill-[#66fcf1]/10" />
                Omni-View
              </h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Cross-Chain Reconciliation · Global Liquidity Audit
              </p>
            </div>
          </div>

          {/* Search Terminal */}
          <form onSubmit={handleLoad} className="flex gap-4 p-2 bg-[#1f2833] border border-[#45a29e]/30 rounded-3xl shadow-[0_4px_15px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            <div className="flex-1 flex items-center gap-4 px-6">
                <Search className="w-5 h-5 text-[#45a29e]" />
                <input
                    type="text"
                    value={manualAddr}
                    onChange={e => setManualAddr(e.target.value)}
                    placeholder="Enter Protocol Address (Stellar / EVM / Solana / BTC)..."
                    className="w-full bg-transparent text-white font-mono text-sm outline-none placeholder-[#45a29e]/40"
                />
            </div>
            <button type="submit" className="px-8 py-3 bg-[#66fcf1] hover:bg-[#45a29e] text-[#0b0c10] font-black uppercase tracking-widest text-[11px] rounded-2xl transition-all shadow-xl shadow-[#66fcf1]/10">
                Reconcile
            </button>
          </form>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-6">
                <Loader2 className="w-10 h-10 text-[#66fcf1] animate-spin" />
                <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Syncing All Logic Chains...</p>
            </div>
          ) : queryAddr && balances.length > 0 ? (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                
                {/* KPI Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard label="Consolidated Value" value={`$${fmt(totalUsd)}`} sub={`${balances.length} Instruments Found`} icon={TrendingUp} color="text-[#66fcf1]" />
                    <StatCard label="Active Networks" value={pieData.length} sub="Verified Mainnet Nodes" icon={Globe} color="text-emerald-400" />
                    <StatCard label="Asset Density" value={balances.length} sub="Unique Contract Mints" icon={Coins} color="text-[#45a29e]" />
                </div>

                {/* Allocation Visuals */}
                <div className="grid lg:grid-cols-2 gap-8">
                    <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                        <h3 className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest mb-8">Network Allocation</h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" stroke="none">
                                    {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: '#0b0c10', border: '1px solid rgba(69,162,158,0.3)', borderRadius: '12px', fontSize: '10px', color: '#fff' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 space-y-6 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                        <h3 className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest mb-2">Protocol Breakdown</h3>
                        {pieData.map(d => (
                            <div key={d.chain} className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-black text-white uppercase tracking-tight">{d.name}</span>
                                    <span className="text-xs font-bold text-[#c5c6c7]">${fmt(d.value)}</span>
                                </div>
                                <div className="h-1.5 bg-[#0b0c10] rounded-full overflow-hidden border border-[#45a29e]/10">
                                    <div className="h-full transition-all duration-1000" style={{ width: `${(d.value/totalUsd)*100}%`, backgroundColor: d.color }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Asset Manifest */}
                <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                    <div className="px-8 py-5 border-b border-[#45a29e]/20 bg-[#0b0c10]/30">
                        <span className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">Master Asset Manifest</span>
                    </div>
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[#45a29e]/10 text-[10px] font-black uppercase tracking-widest text-[#45a29e]">
                                <th className="px-8 py-4">Instrument</th>
                                <th className="px-8 py-4">Network</th>
                                <th className="px-8 py-4">Balance</th>
                                <th className="px-8 py-4 text-right">USD Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#45a29e]/10">
                            {balances.sort((a,b) => b.usdValue - a.usdValue).map((b, i) => (
                                <tr key={i} className="hover:bg-[#0b0c10]/40 transition-colors">
                                    <td className="px-8 py-4 font-black text-sm text-white">{b.symbol}</td>
                                    <td className="px-8 py-4 text-[10px] font-bold text-[#45a29e] uppercase tracking-widest">
                                        {CHAIN_META[b.chain]?.label || b.chain}
                                    </td>
                                    <td className="px-8 py-4 font-mono text-xs text-[#c5c6c7]">{fmt(b.balance, 4)}</td>
                                    <td className="px-8 py-4 text-right font-black text-sm text-[#66fcf1]">${fmt(b.usdValue)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
          ) : (
            <div className="py-32 text-center bg-[#1f2833]/30 border border-dashed border-[#45a29e]/30 rounded-[3rem] shadow-inner">
                <ShieldCheck className="w-12 h-12 text-[#45a29e]/20 mx-auto mb-4" />
                <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Awaiting Protocol Reconcilation</p>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}