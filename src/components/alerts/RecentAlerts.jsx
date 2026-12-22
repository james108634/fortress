/**
 * THE FORTRESS - RecentAlerts
 * Location: /home/zvhsjyvye6f7/fortress/src/components/alerts/RecentAlerts.js
 * Logic: Security monitor displaying triggered vigilance events and suspicious activity.
 * Hardening: 
 * - STRIPPED: TSX logic and potential legacy API hooks.
 * - INTEGRATED: A.L.F.R.E.D. anomaly detection formatting.
 * - PRODUCTION: Standardized to Fortress high-integrity #0b0c10 aesthetic.
 */

import React from "react";
import { AlertTriangle, AlertOctagon, Bell, ShieldAlert, Zap } from "lucide-react";
import { formatRelativeTime } from "../../lib/date-utils.js";

const SEV_CFG = {
  security_alert: { 
    icon: ShieldAlert, 
    color: "text-red-500",   
    bg: "bg-red-900/10 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]",
    label: "Security Breach"
  },
  critical: { 
    icon: AlertOctagon, 
    color: "text-orange-500", 
    bg: "bg-orange-900/10 border-orange-500/30",
    label: "Critical Event"
  },
  warning: { 
    icon: AlertTriangle, 
    color: "text-amber-400",  
    bg: "bg-amber-900/10 border-amber-500/20",
    label: "Market Warning"
  },
};

export default function RecentAlerts({ logs }) {
  // Hardening: Filter for any flagged events or explicit security notifications
  const alerts = logs?.filter(l => l.flagged || ["suspicious", "compliance_event"].includes(l.event_type)) || [];

  if (!alerts.length) {
    return (
      <div className="bg-[#1f2833] border border-[#45a29e]/20 rounded-2xl p-12 text-center backdrop-blur-md">
        <div className="relative inline-block mb-3">
          <Bell className="w-10 h-10 text-[#45a29e] opacity-20" />
          <div className="absolute top-0 right-0 w-3 h-3 bg-emerald-500/40 border border-emerald-500 rounded-full animate-pulse" />
        </div>
        <p className="text-[#c5c6c7] text-sm font-black uppercase tracking-tight">Fortress Perimeter Secure</p>
        <p className="text-[#45a29e] text-[10px] mt-1 uppercase tracking-[0.3em]">Monitoring Mainnet Sept 2015</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 font-inter">
      {alerts.map(log => {
        const cfg = SEV_CFG[log.severity] || SEV_CFG.warning;
        const Icon = cfg.icon;
        
        // Hardened Data Extraction: Metadata reconciliation
        let meta = {};
        try {
          meta = typeof log.metadata === 'string' 
            ? JSON.parse(log.metadata || "{}") 
            : (log.metadata || {});
        } catch (e) {
          console.warn("The Fortress | Metadata corruption detected in log:", log.id);
        }

        return (
          <div 
            key={log.id} 
            className={`group relative flex items-start gap-4 px-5 py-4 rounded-2xl border transition-all duration-300 hover:scale-[1.01] ${cfg.bg}`}
          >
            <div className={`mt-1 p-2 rounded-lg bg-[#0b0c10] border border-[#45a29e]/20 ${cfg.color} shadow-inner`}>
              <Icon className="w-4 h-4" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[10px] font-black uppercase tracking-widest ${cfg.color}`}>
                  {cfg.label}
                </span>
                <span className="text-[#45a29e] text-[10px] font-mono opacity-60">
                  {new Date(log.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
                </span>
              </div>

              <p className="text-white text-sm font-black tracking-tight uppercase leading-snug">
                {log.flag_reason || "Unspecified Anomaly Detected"}
              </p>
              
              <p className="text-[#c5c6c7] text-[10px] mt-1 leading-relaxed opacity-60 italic font-bold uppercase">
                {log.action}
              </p>

              {/* Dynamic Detail Injection from Metadata */}
              {(meta.current || meta.change_pct) && (
                <div className="mt-3 flex gap-3">
                  <div className="px-2 py-1 rounded bg-[#0b0c10] border border-[#45a29e]/10 flex items-center gap-1.5">
                    <Zap className="w-3 h-3 text-[#66fcf1]" />
                    <span className="text-[10px] text-[#66fcf1] font-mono font-black uppercase tracking-tighter">
                      {meta.current ? `LVL: $${meta.current}` : `Δ: ${meta.change_pct}%`}
                    </span>
                  </div>
                </div>
              )}

              <p className="text-[#45a29e] text-[9px] mt-3 font-black uppercase tracking-[0.4em] opacity-40">
                {formatRelativeTime(log.timestamp)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}