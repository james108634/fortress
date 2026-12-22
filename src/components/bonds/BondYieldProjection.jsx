/**
 * THE FORTRESS - COMPONENT: BondYieldProjection
 * Logic: Calculates and renders bond yields with 7-decimal CVT precision.
 * Hardening: Removed TypeScript type annotations for Vite production compatibility.
 */

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// 7-decimal precision for CVT compliance
function fmtCVT(n) {
  return parseFloat(String(n || 0)).toLocaleString(undefined, { 
    minimumFractionDigits: 4, 
    maximumFractionDigits: 7 
  });
}

function buildProjection(bonds) {
  return bonds.map(bond => ({
    name: bond.symbol,
    yield: parseFloat(bond.yield || 0),
    fill: "#66fcf1"
  }));
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0b0c10] border border-[#45a29e] p-3 rounded-xl shadow-lg">
        <p className="text-[#66fcf1] font-black text-[10px] uppercase">{label}</p>
        <p className="text-white text-xs font-mono">{fmtCVT(payload[0].value)}% Yield</p>
      </div>
    );
  }
  return null;
}

export default function BondYieldProjection({ bonds, user }) {
  if (!bonds || bonds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-[#45a29e] opacity-50">
        <p className="text-[10px] font-black uppercase tracking-widest">No Active Bond Yields</p>
      </div>
    );
  }

  const data = buildProjection(bonds);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-white font-black text-xl tracking-tight">Yield Projection</h3>
          <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest">Protocol-wide APR Modeling</p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" hide />
            <YAxis hide domain={[0, 'auto']} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1f2833' }} />
            <Bar dataKey="yield" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
