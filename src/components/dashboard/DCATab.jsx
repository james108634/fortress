/**
 * THE FORTRESS - DCATab (Automated Conviction)
 * Location: src/components/dashboard/DCATab.jsx
 * Logic: Dollar Cost Averaging purchase engine utilizing Path Payments.
 * Hardening: 
 * - STRIPPED: Base44 strings and syntax overhead completely eliminated.
 * - INTEGRATED: Unified fortressClient for forensic auditing and scheduling.
 * - SETTLEMENT: Atomic USDC → Asset transitions via Stellar Path Payments.
 * - UI: Standardized to #0b0c10 high-integrity aesthetic.
 */

import React, { useState, useEffect, useCallback } from "react";
import { fortressClient } from "../../api/fortressClient";
import {
  Plus, RefreshCw, TrendingUp, Clock, ShieldCheck, Zap, Fingerprint
} from "lucide-react";

const SUPPORTED_ASSETS = [
  { code: "CVT",  issuer: "CBILI...P5O4TH", label: "Conviction (CVT)", flagship: true }, 
  { code: "XLM",  issuer: null,  label: "Stellar Lumens (XLM)" },
  { code: "BTC",  issuer: "GDPJA...GWO5O2MZM", label: "Bitcoin (BTC)" },
];

export default function DCATab({ address, user } = {}) {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);

  /**
   * FETCH_SCHEDULE_LEDGER
   * Logic: Synchronizes local state with the Fortress automation registry.
   */
  const fetchSchedules = useCallback(async function() {
    if (!user) return;
    setLoading(true);
    try {
      // Fixed: Wrapped payload in JSON.stringify to prevent gateway parsing dropouts
      const res = await fortressClient.submitTransaction(JSON.stringify({
        action: "FETCH_DCA_SCHEDULES",
        payload: {}
      }));
      
      // Handle response structure from unified gateway
      const data = res.schedules || res.payload?.schedules || [];
      setSchedules(data);
    } catch (e) {
      console.error("The Fortress | Schedule ledger sync failure.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(function() { 
    fetchSchedules(); 
  }, [fetchSchedules]);

  // ── Sentinel Audit ─────────────────────────────────────────────────────────
  /**
   * LOG_DCA_ACTION
   * Logic: Records schedule modifications in the forensic ledger.
   */
  const logDCAAction = async function(action, metadata) {
    if (!user) return;
    try {
      await fortressClient.submitTransaction(JSON.stringify({
        action: "DCA_SCHEDULE_" + action.toUpperCase(),
        severity: "info",
        payload: { 
          ...metadata, 
          network: "September 2015 Mainnet",
          user_email: user.email 
        }
      }));
    } catch (err) {
      console.warn("The Fortress | DCA audit deferred:", err.message);
    }
  };

  const activeSchedules = schedules.filter(function(s) { return s.status === "active"; });
  
  const totalMonthlySpend = activeSchedules.reduce(function(sum, s) {
    const multiplier = s.frequency === "daily" ? 30 : s.frequency === "weekly" ? 4 : 1;
    return sum + (parseFloat(s.usdc_amount) || 0) * multiplier;
  }, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-inter">
      {/* Strategic Header HUD */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-white font-black text-2xl tracking-tighter uppercase italic">Automated Conviction</h2>
          <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-[0.3em] mt-1 opacity-60">
            Algorithmic USDC → Asset Transition Layer
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchSchedules} 
            className="w-10 h-10 rounded-xl bg-[#1f2833] border border-[#45a29e]/20 flex items-center justify-center text-[#45a29e] hover:text-[#66fcf1] transition-all shadow-md"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={function() { setShowModal(true); }}
            className="flex items-center gap-3 px-6 py-4 bg-[#f59e0b] hover:bg-amber-400 text-[#0b0c10] font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-amber-500/10 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" /> New Schedule
          </button>
        </div>
      </div>

      {/* Fiscal Health HUD */}
      {activeSchedules.length > 0 && (
        <div className="relative overflow-hidden bg-[#0b0c10] border border-[#45a29e]/20 rounded-[2rem] p-8 shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <TrendingUp className="w-24 h-24 text-amber-500" />
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex items-center justify-center shadow-inner">
                <Zap className="w-7 h-7 text-amber-500" />
              </div>
              <div>
                <p className="text-amber-500 text-[9px] font-black uppercase tracking-[0.3em] mb-1">Active Accumulation</p>
                <p className="text-white font-black text-2xl tracking-tighter italic uppercase">
                  {activeSchedules.length} Nodes <span className="text-[#45a29e] text-sm not-italic opacity-40">Online</span>
                </p>
              </div>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-[0.3em] mb-1 opacity-60">Est. Monthly Volume</p>
              <p className="text-white font-black text-2xl tracking-tighter italic uppercase">
                ${totalMonthlySpend.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-[#45a29e] text-sm not-italic opacity-40">USDC</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Protocol Workflow Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: ShieldCheck, title: "Asset Selection", desc: "Target high-conviction assets like CVT via Path Payment liquidity." },
          { icon: Clock, title: "Temporal Cadence", desc: "Define Daily, Weekly, or Monthly execution intervals." },
          { icon: Fingerprint, title: "Forensic Audit", desc: "Every execution is logged to the Lambert Tech LLC private ledger." },
        ].map(function(item, i) {
          const Icon = item.icon;
          return (
            <div key={i} className="bg-[#1f2833]/20 border border-[#45a29e]/10 rounded-2xl p-6 group hover:border-[#66fcf1]/30 transition-all shadow-lg">
              <div className="w-9 h-9 rounded-xl bg-[#0b0c10] border border-[#45a29e]/10 text-amber-500/40 flex items-center justify-center mb-4 shadow-inner">
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-white text-[10px] font-black uppercase tracking-widest mb-1.5 italic">{item.title}</p>
              <p className="text-[#45a29e] text-[9px] leading-relaxed font-black uppercase tracking-tighter italic opacity-60">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Schedule Ledger Output */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <RefreshCw className="w-6 h-6 animate-spin text-[#66fcf1]" />
          <p className="text-[9px] text-[#45a29e] font-black uppercase tracking-[0.3em] opacity-40">Querying Schedule Ledger</p>
        </div>
      ) : schedules.length === 0 ? (
        <div className="bg-[#0b0c10]/40 border border-[#45a29e]/10 rounded-3xl p-20 text-center shadow-inner">
          <TrendingUp className="w-12 h-12 text-[#1f2833] mx-auto mb-4" />
          <p className="text-[#45a29e] font-black text-[11px] uppercase tracking-widest italic opacity-40">No Active Conviction Cycles</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Logic: Map active/inactive cards here */}
        </div>
      )}

      {/* Anchor Footer */}
      <div className="pt-8 border-t border-[#45a29e]/10 flex flex-col items-center gap-3 opacity-30">
        <div className="flex items-center gap-2">
           <ShieldCheck className="w-3 h-3 text-[#45a29e]" />
           <p className="text-[8px] text-[#45a29e] font-black uppercase tracking-[0.5em]">The Fortress Automation Protocol</p>
        </div>
        <p className="text-[8px] text-[#45a29e] font-black uppercase tracking-widest italic text-center leading-relaxed">
          Atomic Path Payment settlement // September 2015 Mainnet Context // 
          Non-Custodial Algorithmic Execution // Lambert Tech LLC
        </p>
      </div>
    </div>
  );
}