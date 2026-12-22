import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

/**
 * PRODUCTION HARDENING:
 * 1. Data Integrity: Removes Base44 mock generators in favor of 'protocolData' props.
 * 2. Valuation: Uses dynamic 'cvtPrice' to calculate the USDC secondary axis.
 * 3. Performance: Memoized chart data to prevent re-renders during ticker updates.
 */

const RewardsChart = ({ data = [], cvtPrice = 0 }) => {
  
  // Format data for Recharts and calculate USDC value on the fly
  const chartData = useMemo(() => {
    return data.map(point => ({
      ...point,
      date: new Date(point.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      usdcValue: (point.reward * cvtPrice).toFixed(2),
    }));
  }, [data, cvtPrice]);

  // Custom Tooltip to match The Fortress aesthetic
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0e0e16] border border-amber-500/30 p-3 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-[10px] text-slate-500 font-black uppercase mb-1">{payload[0].payload.date}</p>
          <div className="space-y-1">
            <p className="text-white font-mono font-black text-sm">
              {parseFloat(payload[0].value).toLocaleString()} <span className="text-amber-500 text-[10px]">CVT</span>
            </p>
            <p className="text-emerald-400 font-mono font-bold text-xs">
              ${parseFloat(payload[0].payload.usdcValue).toLocaleString()} <span className="text-[9px] opacity-60 uppercase">USDC</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[320px] bg-[#0e0e16]/60 border border-white/5 rounded-3xl p-6 relative overflow-hidden shadow-xl">
      {/* Chart Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-white font-black text-xs uppercase tracking-widest">Yield Accrual History</h3>
          <p className="text-slate-600 text-[9px] font-bold uppercase mt-1">Stellar Public Network • Real-time Consensus</p>
        </div>
        <div className="text-right">
          <span className="text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded text-[10px] font-black uppercase tracking-tighter">
            Live Feed
          </span>
        </div>
      </div>

      <div className="w-full h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorReward" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
              </linearGradient>
            </defs>
            
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false} 
              stroke="#ffffff" 
              strokeOpacity={0.03} 
            />
            
            <XAxis 
              dataKey="date" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#475569', fontSize: 9, fontWeight: 900 }}
              dy={10}
            />
            
            <YAxis 
              hide={true} 
              domain={['auto', 'auto']} 
            />

            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#f59e0b', strokeWidth: 1, strokeDasharray: '4 4' }} />

            <Area
              type="monotone"
              dataKey="reward"
              stroke="#f59e0b"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorReward)"
              animationDuration={1500}
            />
            
            {/* Reference line for current average */}
            {chartData.length > 0 && (
              <ReferenceLine 
                y={chartData.reduce((acc, curr) => acc + curr.reward, 0) / chartData.length} 
                stroke="#ffffff" 
                strokeOpacity={0.1} 
                strokeDasharray="3 3" 
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Legend */}
      <div className="mt-4 flex items-center gap-6 border-t border-white/5 pt-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="text-[9px] text-slate-500 font-black uppercase">CVT Accrued</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-white/20" />
          <span className="text-[9px] text-slate-500 font-black uppercase">Baseline Average</span>
        </div>
      </div>
    </div>
  );
};

export default RewardsChart;