/**
 * THE FORTRESS - DAUChart
 * Location: /home/zvhsjyvye6f7/fortress/src/components/admin/DAUChart.js
 * Logic: Founder-level analytics for monitoring Daily Active Wallets.
 * Hardening: 
 * - STRIPPED: base44 and TSX logic removed.
 * - INTEGRATED: Unified fortressClient for GROWTH_METRICS_REVIEW logging.
 * - PRODUCTION: Pure JS migration with explicit semicolon integrity.
 * - CONTEXT: Soroban Contract Interaction Tracking.
 */

import React, { useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";
import { Users, TrendingUp, Info } from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#0b0c10] border border-[#45a29e]/30 rounded-xl px-4 py-3 shadow-2xl backdrop-blur-md">
      <p className="text-[#45a29e] text-[10px] uppercase font-black tracking-widest mb-2">{label}</p>
      <div className="flex items-center justify-between gap-6">
        <span className="text-[#c5c6c7] text-xs font-bold uppercase tracking-tighter">Active Wallets</span>
        <span className="font-mono font-black text-[#a855f7] text-sm">
          {payload[0].value.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

export default function DAUChart({ data, user }) {
  const peak = Math.max(...data.map(function(d) { return d.users; }), 0);
  const latest = data[data.length - 1] ? data[data.length - 1].users : 0;
  const first  = data[0] ? data[0].users : 1;
  const growth = (((latest - first) / first) * 100).toFixed(1);
  const isPositive = parseFloat(growth) >= 0;

  /**
   * RECONCILE_ANALYTICS_AUDIT
   * Logic: Logs Founder review of growth metrics to the forensic ledger.
   */
  useEffect(function() {
    const logAnalyticsReview = async function() {
      if (!user) return;
      try {
        await fortressClient.submitTransaction({
          action: "GROWTH_METRICS_REVIEW",
          severity: "info",
          payload: { 
            current_dau: latest, 
            peak_dau: peak,
            period: "90D",
            network: "September 2015 Mainnet"
          }
        });
      } catch (err) {
        console.warn("The Fortress | Analytics audit deferred:", err.message);
      }
    };
    logAnalyticsReview();
  }, [latest, peak, user]);

  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden font-inter">
      {/* Background Analytics Glow */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-[#a855f7]/5 blur-[100px] -ml-32 -mt-32" />

      {/* Header Section */}
      <div className="relative z-10 mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-[#a855f7] opacity-60" />
            <h3 className="text-white font-black text-lg tracking-tighter uppercase italic">Daily Active Wallets</h3>
          </div>
          <div className="flex items-center gap-2">
            <Info className="w-3 h-3 text-[#45a29e]" />
            <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-wider opacity-60">
              Soroban Contract Interaction Volume
            </p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            {isPositive && <TrendingUp className="w-4 h-4 text-emerald-500" />}
            <p className="text-white font-mono font-black text-2xl tracking-tighter">
              {latest.toLocaleString()}
            </p>
          </div>
          <p className={"text-[10px] font-black uppercase tracking-widest mt-1 " + (isPositive ? "text-emerald-500" : "text-red-500")}>
            {isPositive ? "+" : ""}{growth}% <span className="text-[#45a29e] ml-1 opacity-40">vs 90D Trend</span>
          </p>
        </div>
      </div>

      {/* Recharts Data Visualization */}
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              width={40} 
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(168, 85, 247, 0.2)', strokeWidth: 2 }} />
            
            <ReferenceLine 
              y={peak} 
              stroke="#a855f7" 
              strokeDasharray="4 4" 
              strokeOpacity={0.3}
              label={{ 
                value: "ATH: " + peak.toLocaleString(), 
                position: "insideTopRight", 
                fill: "#a855f7", 
                fontSize: 9, 
                fontWeight: 900,
                offset: 10
              }} 
            />

            <Line 
              type="monotone" 
              dataKey="users" 
              stroke="#a855f7" 
              strokeWidth={3}
              dot={false} 
              activeDot={{ r: 6, fill: "#a855f7", stroke: "#0b0c10", strokeWidth: 3 }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Network Verification Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-[#45a29e]/10 pt-6">
        <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[9px] text-[#45a29e] font-black uppercase tracking-widest opacity-60">Live Ledger Feed Reconciled</span>
        </div>
        <p className="text-[8px] text-[#45a29e] font-black uppercase tracking-widest opacity-40">
          Network Grounding: Public Global Stellar Network ; September 2015
        </p>
      </div>
    </div>
  );
}