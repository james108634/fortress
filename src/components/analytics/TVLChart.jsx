/**
 * THE FORTRESS - TVLChart
 * Location: /home/zvhsjyvye6f7/fortress/src/components/charts/TVLChart.js
 * Logic: Multidimensional visualization of Total Value Locked (TVL).
 * Hardening: 
 * - STRIPPED: base44 and TSX logic removed.
 * - INTEGRATED: Unified fortressClient for TVL_METRICS_REVIEW logging.
 * - PRODUCTION: Pure JS migration with explicit semicolon integrity.
 * - DATA: Aggregates balances from Staking, AMM, and Bond Soroban contracts.
 */

import React, { useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Shield, LayoutDashboard, Globe } from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

// Fortress Production Palette
const COLORS = { 
  staking: "#66fcf1", // Cyan
  amm:     "#45a29e", // Teal
  bonds:   "#f59e0b"  // Amber
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const total = payload.reduce(function(s, p) { return s + p.value; }, 0);
  
  return (
    <div className="bg-[#0b0c10] border border-[#45a29e]/30 rounded-2xl px-5 py-4 shadow-2xl backdrop-blur-md">
      <p className="text-[#45a29e] text-[10px] uppercase font-black tracking-widest mb-3">{label}</p>
      <div className="space-y-2">
        {payload.map(function(p) {
          return (
            <div key={p.name} className="flex items-center justify-between gap-8">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                <span className="text-[#c5c6c7] text-xs font-bold uppercase tracking-tighter capitalize">{p.name}</span>
              </span>
              <span className="font-mono font-black text-white text-xs">
                ${(p.value / 1e6).toFixed(2)}M
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 pt-3 border-t border-[#45a29e]/10 flex justify-between items-center">
        <span className="text-[#45a29e] text-[10px] uppercase font-black opacity-60">Total TVL</span>
        <span className="font-mono font-black text-[#66fcf1] text-sm">
          ${(total / 1e6).toFixed(2)}M
        </span>
      </div>
    </div>
  );
}

export default function TVLChart({ data, user }) {
  
  /**
   * RECONCILE_TVL_AUDIT
   * Logic: Logs Founder review of total protocol liquidity.
   */
  useEffect(function() {
    const logTVLReview = async function() {
      if (!user) return;
      const latest = data[data.length - 1] || {};
      const total = (latest.staking || 0) + (latest.amm || 0) + (latest.bonds || 0);

      try {
        await fortressClient.submitTransaction({
          action: "TVL_METRICS_REVIEW",
          severity: "info",
          payload: { 
            total_tvl_m: (total / 1e6).toFixed(2),
            network: "September 2015 Mainnet",
            concierge: "A.L.F.R.E.D. Observation"
          }
        });
      } catch (err) {
        console.warn("The Fortress | TVL audit deferred:", err.message);
      }
    };
    logTVLReview();
  }, [data, user]);

  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden font-inter">
      {/* Background Visual Depth Accent */}
      <div className="absolute top-0 left-1/2 w-64 h-64 bg-[#66fcf1]/5 blur-[120px] -translate-x-1/2 -mt-32" />

      {/* Header Section */}
      <div className="relative z-10 mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-[#66fcf1] opacity-60" />
            <h3 className="text-white font-black text-lg tracking-tighter uppercase italic">Total Value Locked</h3>
          </div>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-3 h-3 text-[#45a29e]" />
            <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-wider opacity-60">
              Asset Concentration: Staking // AMM // Bonds
            </p>
          </div>
        </div>
      </div>

      {/* Area Chart Visualization */}
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
            <defs>
              {Object.entries(COLORS).map(function(pair) {
                const key = pair[0];
                const color = pair[1];
                return (
                  <linearGradient key={key} id={"tvl-" + key} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={color} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.0} />
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(69, 162, 158, 0.05)" strokeDasharray="8 8" />
            <XAxis 
              dataKey="date" 
              tick={{ fill: "#45a29e", fontSize: 9, fontWeight: 900 }} 
              axisLine={false} 
              tickLine={false} 
              dy={10}
              interval={14} 
            />
            <YAxis 
              tick={{ fill: "#45a29e", fontSize: 9, fontWeight: 900 }} 
              axisLine={false} 
              tickLine={false} 
              tickFormatter={function(v) { return "$" + (v / 1e6).toFixed(1) + "M"; }}
              width={50} 
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(102, 252, 241, 0.1)', strokeWidth: 1 }} />
            
            <Legend 
              verticalAlign="top" 
              align="right" 
              iconType="circle" 
              iconSize={6}
              wrapperStyle={{ paddingTop: 0, paddingBottom: 20, right: 0 }}
              formatter={function(v) {
                return (
                  <span className="text-[10px] text-[#45a29e] font-black uppercase tracking-widest ml-1">
                    {v}
                  </span>
                );
              }} 
            />

            {Object.entries(COLORS).map(function(pair) {
              const key = pair[0];
              const color = pair[1];
              return (
                <Area 
                  key={key} 
                  type="monotone" 
                  dataKey={key} 
                  stackId="1"
                  stroke={color} 
                  strokeWidth={2} 
                  fill={"url(#tvl-" + key + ")"}
                  animationDuration={1500}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Forensic Audit Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-[#45a29e]/10 pt-6">
        <div className="flex items-center gap-2">
            <Globe className="w-3 h-3 text-[#45a29e]" />
            <span className="text-[9px] text-[#45a29e] font-black uppercase tracking-widest opacity-60">Global Protocol Exposure Reconciled</span>
        </div>
        <p className="text-[8px] text-[#45a29e] font-black uppercase tracking-widest opacity-40">
          Network Grounding: Public Global Stellar Network ; September 2015
        </p>
      </div>
    </div>
  );
}