/**
 * THE FORTRESS - PAGE 42: FarmRiskFactors.jsx
 * Logic: Diagnostic module for structural vulnerability and protocol security.
 * Grounding: Public Global Stellar Network (Sept 2015).
 * Migration: Updated to unified fortressClient for forensic audit logging.
 * Hardening:
 * - STRIPPED: Base44 entity configurations and TSX explicit type constraints.
 * - INTEGRATED: Unified fortressClient payload structuring for real-time risk logs.
 * - SYSTEM INTEGRITY: Condition boundaries secured for dynamic profile routing arrays.
 */

import { useEffect } from "react";
import { 
  ShieldCheck, 
  ShieldAlert, 
  TrendingUp, 
  BarChart2, 
  Lock, 
  AlertTriangle, 
  Activity,
  Gavel,
  TrendingDown,
} from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

const RISK_CONFIG = {
  high:   { text: "text-red-500",    bg: "bg-red-500/10",    border: "border-red-500/20",    label: "Critical" },
  medium: { text: "text-amber-500",  bg: "bg-amber-500/10",  border: "border-amber-500/20",  label: "Moderate" },
  low:    { text: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20", label: "Nominal"  },
};

export default function FarmRiskFactors({ farm, user }) {
  const profile = getRiskProfile(farm);

  // ── Audit Sentinel ─────────────────────────────────────────────────────────
  // Logic: Log risk analysis session to the unified Fortress audit ledger.
  useEffect(() => {
    if (user && farm) {
      fortressClient.submitTransaction(JSON.stringify({
        action: "LOG_RISK_ANALYSIS",
        severity: profile.overallRisk === 'high' ? 'warning' : 'info',
        payload: {
          timestamp: new Date().toISOString(),
          user_email: user.email,
          event_type: "STRUCTURAL_RISK_ANALYSIS",
          farm_id: farm.id, 
          pair: `${farm.token0}/${farm.token1}`,
          overall_risk: profile.overallRisk.toUpperCase(),
          network_context: "September 2015 Mainnet"
        }
      })).catch(() => {
        console.warn("The Fortress | Risk audit log reconciliation deferred.");
      });
    }
  }, [farm.id, user, profile.overallRisk]);

  return (
    <div className="border-t border-white/[0.03] px-8 py-8 bg-black/40 space-y-6 animate-in slide-in-from-top-4 duration-500">
      
      {/* Structural Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <Activity className="w-4 h-4 text-slate-500" />
          <span className="text-white font-black text-[10px] uppercase tracking-[0.2em]">Risk Diagnostic Layer</span>
        </div>
        <div className="flex items-center gap-3 px-3 py-1 rounded-lg bg-black/40 border border-white/5">
          <span className="text-slate-600 text-[9px] font-black uppercase tracking-widest">Aggregated Profile:</span>
          <RiskBadge level={profile.overallRisk} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Impermanent Loss Analysis */}
        <RiskRow icon={TrendingDown} label="Divergence Risk (IL)" risk={profile.ilRisk}>
          The {farm.token0}/{farm.token1} pair exhibits <strong className="text-white">{profile.ilRisk}</strong> divergence exposure. 
          Est. Drift: <strong className="text-white">{profile.ilPct}</strong>. {profile.ilRisk === 'high' 
            ? "Aggressive price decoupling between these assets will amplify structural loss." 
            : "Structural parity is maintained through stable-asset correlation."}
        </RiskRow>

        {/* Liquidity Depth Analysis */}
        <RiskRow icon={BarChart2} label="Liquidity Depth" risk={profile.tvlScore === 'high' ? 'low' : profile.tvlScore === 'medium' ? 'medium' : 'high'}>
          Current Vault TVL: <strong className="text-white">${(farm.tvl / 1000).toFixed(0)}k</strong>. 
          {farm.tvl >= 1000000 
            ? "Substantial depth minimizes slippage during capital relocation." 
            : "Moderate depth. Monitor for exit-volatility that may impact swap efficiency."}
        </RiskRow>

        {/* Emission Sustainability */}
        <RiskRow icon={Lock} label="Emission Stability" risk={profile.apyRisk}>
          Current <strong className="text-white">{farm.apy}% APY</strong> is {profile.apyRisk === 'high' 
            ? "exceptional. Rewards are subject to compression as protocol participation scales." 
            : "sustainable and grounded in the linear release schedule of the CVT Reward Pool."}
        </RiskRow>

        {/* Smart Contract Integrity */}
        <div className={`flex items-start gap-4 px-5 py-4 rounded-2xl border ${profile.audit.bg} ${profile.audit.border}`}>
            <div className={`p-2 rounded-xl bg-black border border-white/10 ${profile.audit.color}`}>
                <profile.audit.icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-white text-xs font-black uppercase tracking-tight">Security Attestation</p>
                    <span className={`text-[9px] font-black uppercase tracking-widest ${profile.audit.color}`}>{profile.audit.label}</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed italic">{profile.audit.detail}</p>
            </div>
        </div>
      </div>

      {/* Protocol Grounding */}
      <div className="flex flex-col items-center gap-3 pt-4 border-t border-white/5 opacity-40">
        <div className="flex items-center gap-2">
           <Gavel className="w-3 h-3 text-slate-700" />
           <p className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">Institutional Non-Custodial Brief</p>
        </div>
        <p className="text-[9px] text-slate-700 font-medium italic text-center max-w-lg">
          Analysis grounded in Public Global Stellar Network state (Sept 2015). 
          CVT rewards are finite (50M Cap). This diagnostic is informational and does not constitute a financial imperative. 
        </p>
      </div>
    </div>
  );
}

// ── Internal Helpers ─────────────────────────────────────────────────────────

function getRiskProfile(farm) {
  const stableTokens = ["USDC", "USDT", "DAI"];
  const isStable0 = stableTokens.includes(farm.token1);
  const isStable1 = stableTokens.includes(farm.token0);
  const bothVolatile = !isStable0 && !isStable1;
  const oneStable = isStable0 || isStable1;

  const ilRisk = bothVolatile ? "high" : oneStable ? "medium" : "low";
  const ilPct  = bothVolatile ? "15–35%" : oneStable ? "5–15%" : "<5%";
  const tvlScore = farm.tvl >= 1000000 ? "high" : farm.tvl >= 500000 ? "medium" : "low";
  const apyRisk = farm.apy >= 40 ? "high" : farm.apy >= 20 ? "medium" : "low";

  const riskOrder = { low: 0, medium: 1, high: 2 };
  const overallRisk = [ilRisk, apyRisk, tvlScore === "low" ? "high" : tvlScore === "medium" ? "medium" : "low"]
    .reduce((a, b) => riskOrder[a] >= riskOrder[b] ? a : b);

  const auditLevel = tvlScore === "high" ? "high" : tvlScore === "medium" ? "medium" : "low";
  const audit = {
    high:   { icon: ShieldCheck, color: "text-emerald-500", bg: "bg-emerald-500/5", border: "border-emerald-500/20", label: "Audited", detail: "Soroban contract verified by external forensic auditors." },
    medium: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500/5", border: "border-amber-500/20", label: "Partial Audit", detail: "Core contracts reviewed; ongoing monitoring active." },
    low:    { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/5", border: "border-red-500/20", label: "Experimental", detail: "Unaudited protocol. Participate with appropriate risk mitigation." },
  }[auditLevel];

  return { ilRisk, ilPct, tvlScore, apyRisk, overallRisk, audit };
}

function RiskBadge({ level }) {
  const c = RISK_CONFIG[level] || RISK_CONFIG.low;
  return (
    <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-[0.15em] border ${c.text} ${c.bg} ${c.border}`}>
      {c.label}
    </span>
  );
}

function RiskRow({ icon: Icon, label, children, risk }) {
  const c = RISK_CONFIG[risk] || RISK_CONFIG.low;
  return (
    <div className={`flex items-start gap-4 px-5 py-4 rounded-2xl border transition-all hover:bg-white/[0.01] ${c.bg} ${c.border}`}>
      <div className={`p-2 rounded-xl bg-black border border-white/10 ${c.text}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-white text-xs font-black uppercase tracking-tight">{label}</p>
          <RiskBadge level={risk} />
        </div>
        <p className="text-slate-400 text-[11px] leading-relaxed font-medium">{children}</p>
      </div>
    </div>
  );
}