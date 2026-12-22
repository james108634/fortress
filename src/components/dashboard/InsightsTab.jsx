/**
 * THE FORTRESS - COMPONENT: InsightsTab
 * Location: src/components/dashboard/InsightsTab.jsx
 * Logic: Generative intelligence module powered by A.L.F.R.E.D.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - STRIPPED: Base44 model endpoints and TSX types removed.
 * - INTEGRATED: Migrated to unified fortressClient for LLM orchestration and auditing.
 * - PRECISION: Anchored on CVT supply (50M) and locked issuer status.
 * - UI: Standardized to #050507 high-integrity aesthetic.
 */

import React, { useState, useCallback } from "react";
import { fortressClient } from "../../api/fortressClient";
import { 
  Shield, 
  RefreshCw, 
  AlertTriangle, 
  TrendingUp, 
  Globe, 
  ChevronDown, 
  ChevronUp,
  Fingerprint,
  Scale,
  Activity
} from "lucide-react";

// ── Intelligence Configuration ───────────────────────────────────────────────

const ALFRED_SYSTEM = `You are A.L.F.R.E.D. — a refined concierge and lead analyst for The Fortress. 
Persona: Public Global Stellar Network analyst (post-Sept 2015).
Protocol Facts:
- Flagship: CONVICTION (CVT)
- Supply: 50,000,000 (Immutable)
- Security: Issuer Account PERMANENTLY LOCKED (Master Weight 0).
- Architect: James Lambert.

Manners: Measured British cadence, expert-level microstructure authority. 
Constraints: NO financial advice. Ending phrase: "At your service."`;

const SECTIONS = [
  { key: "volatility", label: "Volatility Profile", icon: Activity, color: "text-amber-500" },
  { key: "correlations", label: "Network Correlations", icon: Globe, color: "text-blue-500" },
  { key: "regulatory", label: "Regulatory Climate", icon: Scale, color: "text-purple-500" },
  { key: "portfolio_note", label: "Portfolio Dynamics", icon: TrendingUp, color: "text-emerald-500" },
];

const CONFIDENCE_COLORS = {
  High:   "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Low:    "bg-slate-500/10 text-slate-500 border-slate-500/20",
};

// ── Main Component ───────────────────────────────────────────────────────────

export default function InsightsTab({ assets, user }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const holdingsSummary = assets.length
        ? assets.map((a) => `${a.symbol}: ${parseFloat(a.balance).toFixed(7)} units`).join("\n")
        : "Initial protocol observation phase.";

      const totalUsd = assets.reduce((s, a) => s + (a.usdValue || 0), 0);

      // Logic: Requesting Intelligence via unified Fortress gateway
      const result = await fortressClient.submitTransaction(JSON.stringify({
        action: "GENERATE_INSIGHTS",
        payload: {
          system_prompt: ALFRED_SYSTEM,
          user_context: holdingsSummary,
          total_value: totalUsd,
          network: "September 2015 Mainnet"
        }
      }));

      setReport(result);

      // Sentinel Audit: Log the intelligence generation to the Lambert Tech ledger
      await fortressClient.submitTransaction(JSON.stringify({
        event: "ALFRED_INSIGHTS_GENERATED",
        user: user.email,
        metadata: {},
        severity: "info"
      }));

    } catch (e) {
      setError(e.message || "Intelligence link severed.");
    } finally {
      setLoading(false);
    }
  }, [assets, user]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HUD Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#050507] border border-amber-500/20 flex items-center justify-center shadow-lg">
            <Shield className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h2 className="text-white font-black text-xl tracking-tighter uppercase italic">A.L.F.R.E.D. Concierge</h2>
            <p className="text-slate-700 text-[9px] font-black uppercase tracking-[0.3em] mt-1">Intelligence Protocol · Non-Prescriptive</p>
          </div>
        </div>
        <button
          onClick={generateReport}
          disabled={loading}
          className="group flex items-center gap-3 px-6 py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 text-black font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-amber-500/10 active:scale-95"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : "group-hover:rotate-180"} transition-transform duration-700`} />
          {loading ? "Synchronizing..." : "Generate Daily Brief"}
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl px-5 py-4 text-red-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
          <AlertTriangle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {loading && !report && (
        <div className="bg-[#0d0d14] border border-white/5 rounded-[2.5rem] p-16 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-amber-500/5 border border-amber-500/20 flex items-center justify-center mx-auto mb-6">
            <Fingerprint className="w-8 h-8 text-amber-500/30 animate-pulse" />
          </div>
          <p className="text-white font-black text-lg mb-2 tracking-tighter uppercase">Reviewing Ledger State...</p>
          <p className="text-slate-700 text-[10px] font-black uppercase tracking-widest italic">"One moment, if you please. The network data is currently being processed."</p>
        </div>
      )}

      {report && !loading && (
        <div className="space-y-6">
          {/* Executive Summary */}
          <div className="relative overflow-hidden bg-gradient-to-br from-amber-500/[0.03] to-transparent border border-white/5 rounded-[2rem] px-8 py-8 shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-5">
               <Scale className="w-32 h-32 text-amber-500" />
            </div>
            <p className="text-amber-500 text-[9px] font-black uppercase tracking-[0.3em] mb-4">Daily Executive Summary</p>
            <p className="text-white text-lg leading-relaxed font-black tracking-tight max-w-3xl italic">
              "{report.summary}"
            </p>
            <div className="mt-6 flex items-center gap-4 text-[8px] text-slate-800 font-black uppercase tracking-[0.4em]">
              <span>Timestamp</span>
              <span>•</span>
              <span>Sept 2015 Mainnet Context</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {SECTIONS.map(section => (
              <InsightSection key={section.key} section={section} data={report[section.key]} />
            ))}
          </div>
        </div>
      )}

      {/* Protective Footer */}
      <div className="pt-8 border-t border-white/5 flex flex-col items-center gap-4 opacity-40">
        <div className="flex items-center gap-3">
           <Shield className="w-3.5 h-3.5 text-slate-700" />
           <p className="text-[8px] text-slate-700 font-black uppercase tracking-[0.5em]">The Fortress Concierge System</p>
        </div>
        <p className="text-[8px] text-slate-800 font-black uppercase tracking-widest italic text-center max-w-lg leading-relaxed">
          Brief generated for informational purposes only. Non-custodial protocol grounding. Sept 2015 Mainnet.
        </p>
      </div>
    </div>
  );
}

function InsightSection({ section, data }) {
  const [expanded, setExpanded] = useState(true);
  const Icon = section.icon;
  const conf = data?.confidence || "Medium";

  return (
    <div className="bg-[#0d0d14] border border-white/5 rounded-3xl overflow-hidden shadow-lg transition-all hover:bg-white/[0.01]">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-5"
      >
        <div className="flex items-center gap-4">
          <div className={`p-2.5 rounded-xl bg-black border border-white/5 ${section.color}`}>
             <Icon className="w-4 h-4" />
          </div>
          <div className="text-left">
            <span className="text-white font-black text-[11px] uppercase tracking-widest block italic">{section.label}</span>
            <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest border mt-1.5 inline-block ${CONFIDENCE_COLORS[conf]}`}>
              {conf} Confidence
            </span>
          </div>
        </div>
        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            {expanded ? <ChevronUp className="w-4 h-4 text-slate-700" /> : <ChevronDown className="w-4 h-4 text-slate-700" />}
        </div>
      </button>

      {expanded && data && (
        <div className="px-8 pb-8 space-y-6 border-t border-white/5 animate-in slide-in-from-top-2 duration-300">
          {[
            { label: "Direct Observation", value: data.observation },
            { label: "Market Implication", value: data.implication },
            { label: "Structural Consideration", value: data.consideration },
          ].map(({ label, value }) => (
            <div key={label} className="pt-5">
              <p className="text-[8px] font-black text-slate-800 uppercase tracking-[0.3em] mb-2.5 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500/20" /> {label}
              </p>
              <p className="text-slate-400 text-[11px] leading-relaxed font-black uppercase tracking-tight">{value}</p>
            </div>
          ))}
          <p className="text-slate-800 text-[9px] font-black uppercase tracking-[0.4em] pt-4 border-t border-white/5 italic">"At your service."</p>
        </div>
      )}
    </div>
  );
}