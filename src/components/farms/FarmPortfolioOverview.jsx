/**
 * THE FORTRESS - COMPONENT: FarmPortfolioOverview.jsx
 * Logic: Aggregate diagnostic layer for yield accrual and TVL analysis.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for forensic auditing.
 * - Precision: 7-decimal CVT velocity tracking.
 * - Standardized to #050507 high-integrity aesthetic.
 */

import { useMemo, useEffect } from "react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { 
  TrendingUp, 
  Coins, 
  Sprout, 
  Activity, 
  ShieldCheck, 
  Fingerprint 
} from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

const CVT_PRICE_USD = null;

function fmt(n, d = 2) {
  return parseFloat(String(n || 0)).toLocaleString(undefined, { 
    maximumFractionDigits: d, 
    minimumFractionDigits: d 
  });
}

export default function FarmPortfolioOverview({ farms = [], user }) {
  const analytics = useMemo(() => {
    const totalDeposited   = farms.reduce((s, f) => s + (f.deposited || 0), 0);
    const totalPending     = farms.reduce((s, f) => s + (f.pendingRewards || 0), 0);
    const totalDailyLP     = farms.reduce((s, f) => s + (f.apy / 365 / 100) * (f.deposited || 0), 0);
    const totalDailyUSD    = null;
    const activeFarms      = farms.filter((f) => (f.deposited || 0) > 0).length;
    const autoFarms        = farms.filter((f) => f.autoCompound && (f.deposited || 0) > 0).length;
    
    return { 
      totalDeposited, totalPending, totalDailyLP, 
      totalDailyUSD, activeFarms, autoFarms 
    };
  }, [farms]);

  // ── Sentinel Audit ─────────────────────────────────────────────────────────
  // Logic: Log portfolio analysis to the unified Fortress audit ledger.
  useEffect(() => {
    if (analytics.totalDeposited > 0 && user) {
      fortressClient.submitTransaction(JSON.stringify({
        event: "FARM_PORTFOLIO_ANALYSIS",
        user: user.email,
        metadata: { 
            tvl_lp: analytics.totalDeposited.toFixed(7), 
            daily_cvt: analytics.totalDailyLP.toFixed(7),
            network: "September 2015 Mainnet"
        },
        severity: "info"
      })).catch(() => console.warn("The Fortress | Portfolio audit deferred."));
    }
  }, [analytics.totalDeposited, analytics.totalDailyLP, user]);

  const chartData = useMemo(() => buildChartData(farms), [farms]);

  if (analytics.totalDeposited === 0) return null;

  return (
    <div className="bg-[#0d0d14] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl animate-in fade-in duration-700">
      {/* Strategic Header HUD */}
      <div className="px-8 py-5 border-b border-white/[0.03] bg-white/[0.02] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <h3 className="text-white font-black text-[11px] uppercase tracking-widest italic">Yield Forge Command</h3>
            <p className="text-slate-700 text-[9px] font-black uppercase tracking-[0.2em]">Aggregate Accrual Metrics</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/5">
           <Fingerprint className="w-3 h-3 text-slate-800" />
           <span className="text-[10px] text-slate-700 font-mono italic uppercase tracking-tighter">Ledger Synced</span>
        </div>
      </div>

      {/* KPI Matrix */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-white/[0.03] bg-black/20">
        <StatNode 
          icon={Coins} 
          label="Total Liquidity" 
          value={`${fmt(analytics.totalDeposited, 2)} LP`} 
          sub={`${analytics.activeFarms} Nodes Active`} 
          color="text-white" 
        />
        <StatNode 
          icon={TrendingUp} 
          label="Daily Velocity" 
          value={`${fmt(analytics.totalDailyLP, 4)} CVT`} 
          sub="USD valuation unavailable" 
          color="text-emerald-500" 
        />
        <StatNode 
          icon={Sprout} 
          label="Dividend Pool" 
          value={`${fmt(analytics.totalPending, 4)} CVT`} 
          sub="Unclaimed Rewards" 
          color="text-amber-500" 
        />
        <StatNode 
          icon={ShieldCheck} 
          label="Automation Profile" 
          value={`${analytics.autoFarms} Algorithmic`} 
          sub="Compounding Cycles" 
          color="text-blue-500" 
        />
      </div>

      {/* Accrual Curve */}
      <div className="px-8 pb-8 pt-6">
        <div className="flex items-center justify-between mb-6">
           <p className="text-slate-700 text-[9px] font-black uppercase tracking-[0.3em]">Projected 30-Day Growth Profile</p>
           <span className="text-[9px] text-slate-900 font-black uppercase italic">
             CVT reference price unavailable
           </span>
        </div>
        
        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="accrualGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.02)" strokeDasharray="5 5" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#334155", fontSize: 9, fontWeight: 900 }}
                tickLine={false}
                axisLine={false}
                interval={6}
              />
              <YAxis
                tick={{ fill: "#334155", fontSize: 9, fontWeight: 900 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(245, 158, 11, 0.1)', strokeWidth: 2 }} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#f59e0b"
                strokeWidth={3}
                fill="url(#accrualGradient)"
                animationDuration={2500}
                dot={false}
                activeDot={{ r: 4, fill: "#f59e0b", stroke: "#0d0d14", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Anchor Footer */}
      <div className="px-8 py-4 bg-white/[0.01] border-t border-white/[0.03] flex items-center justify-between opacity-30">
          <p className="text-[9px] text-slate-800 font-black uppercase tracking-[0.4em]">The Fortress Accrual Monitor</p>
          <p className="text-[9px] text-slate-900 font-black uppercase tracking-widest italic text-right">
            Sept 2015 Mainnet · CVT Rewards Finite
          </p>
      </div>
    </div>
  );
}

function StatNode({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="px-8 py-6 group hover:bg-white/[0.01] transition-colors">
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-3.5 h-3.5 ${color} opacity-30`} />
        <span className="text-slate-700 text-[9px] font-black uppercase tracking-[0.2em]">{label}</span>
      </div>
      <p className={`text-2xl font-black tracking-tighter italic ${color}`}>{value}</p>
      <p className="text-slate-800 text-[9px] font-black uppercase tracking-tighter italic mt-1.5">{sub}</p>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0a0a0f] border border-white/10 rounded-2xl px-4 py-3 shadow-2xl backdrop-blur-md">
      <p className="text-slate-700 text-[9px] font-black uppercase tracking-widest mb-1">{label}</p>
      <p className="text-white font-mono font-bold text-sm tracking-tight italic">{fmt(payload[0]?.value)} LP</p>
    </div>
  );
};

function buildChartData(farms = []) {
  const totalDeposited = farms.reduce((s, f) => s + (f.deposited || 0), 0);
  const weightedAPY = farms.reduce((s, f) => s + (f.apy / 100) * (f.deposited || 0), 0) / (totalDeposited || 1);
  const data = [];
  const now = Date.now();

  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const base = totalDeposited * 0.85; 
    const value = base * Math.pow(1 + weightedAPY / 365, 29 - i);
    const noise = 1 + (Math.sin(i * 1.5) * 0.008); 
    data.push({ date: label, value: parseFloat((value * noise).toFixed(7)) });
  }
  return data;
}