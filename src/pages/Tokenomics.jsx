/**
 * THE FORTRESS - PAGE 41: Tokenomics
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/Tokenomics.js
 * Logic: Economic model, supply distribution, and vesting schedule.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - High-contrast data visualization for economic transparency.
 * - Pure JavaScript Migration // Fortress UI Standardization.
 */

import React from "react";
import { ArrowLeft, PieChart, Info, ShieldCheck, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { PieChart as RechartsChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function Tokenomics() {
  const allocationData = [
    { name: "Community & Liquidity", value: 35, color: "#66fcf1" }, // Fortress Cyan
    { name: "Team & Advisors", value: 20, color: "#45a29e" },      // Fortress Teal
    { name: "Reserve Fund", value: 20, color: "#10b981" },         // Emerald
    { name: "Early Supporters", value: 15, color: "#f59e0b" },     // Amber
    { name: "Treasury", value: 10, color: "#1f2833" },            // Surface Dark
  ];

  const supplyData = [
    { label: "Total Fixed Supply", value: "50,000,000 CVT", icon: ShieldCheck },
    { label: "Circulating (Genesis)", value: "12,500,000 CVT", sub: "25% of Total" },
    { label: "Vesting Architecture", value: "48 Months Linear", icon: Info },
    { label: "Economic Model", value: "Deflationary Mechanism", icon: Zap },
  ];

  const stakingRewards = [
    { duration: "30 Days", apy: "12%", multiplier: "1.0x", tier: "Protocol" },
    { duration: "90 Days", apy: "18%", multiplier: "1.5x", tier: "Strategic" },
    { duration: "180 Days", apy: "28%", multiplier: "2.3x", tier: "Sovereign" },
    { duration: "365 Days", apy: "42%", multiplier: "3.5x", tier: "Citadel" },
  ];

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <div className="max-w-5xl mx-auto px-6 pt-32 pb-20">
        
        {/* Back navigation */}
        <Link to="/" className="inline-flex items-center gap-2 text-[#45a29e] hover:text-[#66fcf1] mb-10 transition-all group font-black uppercase text-[10px] tracking-widest">
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Protocol Home
        </Link>

        {/* Hardened Header */}
        <div className="mb-16 space-y-2 border-b border-[#45a29e]/30 pb-10">
          <div className="flex items-center gap-3 mb-2">
            <PieChart className="w-5 h-5 text-[#66fcf1]" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#66fcf1]">Economic Manifest</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic text-white">CVT Tokenomics</h1>
          <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">Supply Distribution · Vesting Nodes · Incentive Structure</p>
        </div>

        {/* Token Supply Metrics */}
        <section className="mb-20 space-y-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#45a29e]">Supply Reconciliation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supplyData.map((item) => (
              <div key={item.label} className="bg-[#1f2833] border border-[#45a29e]/20 rounded-2xl p-6 shadow-lg">
                <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest mb-1 opacity-60">{item.label}</p>
                <p className="text-white font-black text-xl tracking-tight uppercase">{item.value}</p>
                {item.sub && <p className="text-[#66fcf1] text-[10px] font-bold mt-1 uppercase tracking-widest">{item.sub}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* Allocation Visualization */}
        <section className="mb-20 space-y-8">
          <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#45a29e]">Distribution Protocol</h2>
          <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                <PieChart className="w-64 h-64 text-white" />
            </div>
            <div className="grid md:grid-cols-2 items-center gap-10">
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                    <RechartsChart>
                        <Pie
                        data={allocationData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                        >
                        {allocationData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: '#0b0c10', border: '1px solid rgba(69,162,158,0.3)', borderRadius: '12px', fontSize: '10px', color: '#fff' }} />
                    </RechartsChart>
                    </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                    {allocationData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between p-4 bg-[#0b0c10]/40 rounded-2xl border border-[#45a29e]/10 hover:border-[#66fcf1]/30 transition-colors shadow-inner">
                        <div className="flex items-center gap-4">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-white font-black text-[10px] uppercase tracking-widest">{item.name}</span>
                        </div>
                        <span className="text-[#66fcf1] font-black text-sm">{item.value}%</span>
                    </div>
                    ))}
                </div>
            </div>
          </div>
        </section>

        {/* Staking Tiers */}
        <section className="mb-20 space-y-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#45a29e]">Incentive Tiers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stakingRewards.map((tier) => (
              <div key={tier.duration} className="bg-[#1f2833] border border-[#45a29e]/20 rounded-[2rem] p-6 space-y-4 transition-all hover:bg-[#1f2833]/80 hover:border-[#66fcf1]/50 shadow-md">
                <p className="text-[#66fcf1] font-black text-[9px] uppercase tracking-[0.3em]">{tier.tier}</p>
                <div>
                  <p className="text-white text-3xl font-black tracking-tighter">{tier.apy}</p>
                  <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest opacity-60">Yield APY</p>
                </div>
                <div className="pt-4 border-t border-[#45a29e]/10 flex justify-between items-center">
                  <span className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest">{tier.duration}</span>
                  <span className="text-[#66fcf1] font-black text-[10px] tracking-widest">{tier.multiplier}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Fee Architecture */}
        <section className="mb-20 space-y-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#45a29e]">Protocol Fees</h2>
          <div className="grid gap-3">
            {[
              { label: "Spot Trading Execution", value: "0.30%" },
              { label: "LP Contribution Split", value: "100% to Liquidity Providers" },
              { label: "Security Exit Penalty (Vesting)", value: "5.0% — 25.0%" },
            ].map((fee) => (
              <div key={fee.label} className="flex justify-between items-center p-6 bg-[#1f2833]/40 border border-[#45a29e]/10 rounded-2xl hover:bg-[#1f2833] transition-colors shadow-inner">
                <span className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest">{fee.label}</span>
                <span className="text-white font-black text-sm tracking-tight">{fee.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA Manifest */}
        <div className="flex flex-col sm:flex-row gap-4 pt-10">
          <Link to="/trade" className="flex-1 flex items-center justify-center gap-3 bg-[#66fcf1] hover:bg-[#45a29e] text-[#0b0c10] font-black text-[11px] uppercase tracking-[0.2em] py-5 rounded-2xl transition-all shadow-lg shadow-[#66fcf1]/10">
            Initialize Trade
          </Link>
          <Link to="/whitepaper" className="flex-1 flex items-center justify-center gap-3 bg-[#1f2833] hover:bg-[#1f2833]/80 text-[#c5c6c7] font-black text-[11px] uppercase tracking-[0.2em] py-5 rounded-2xl transition-all border border-[#45a29e]/30">
            Audit Whitepaper
          </Link>
        </div>

        <div className="text-center pt-20">
          <p className="text-[#45a29e] opacity-30 text-[8px] font-black uppercase tracking-[0.4em]">
            Economic Protocol Finalized · Reconciled via September 2015 Mainnet · Lambert Tech LLC
          </p>
        </div>

      </div>
    </div>
  );
}