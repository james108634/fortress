/**
 * AnomalyFlags
 * High-level visual summary of system anomalies and security flags.
 * Network Context: Public Global Stellar Network ; September 2015
 */

import { useEffect, useMemo } from "react";
import { 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  ShieldAlert, 
  Activity,
  Zap
} from "lucide-react";
// import { base44 } from "../api/base44Client";

const severityConfig = {
  security_alert: { 
    icon: ShieldAlert, 
    color: "text-red-500", 
    bg: "bg-red-500/10 border-red-500/30", 
    label: "Breaches" 
  },
  critical: { 
    icon: AlertOctagon, 
    color: "text-orange-500", 
    bg: "bg-orange-500/10 border-orange-500/30", 
    label: "Critical" 
  },
  warning: { 
    icon: AlertTriangle, 
    color: "text-amber-400", 
    bg: "bg-amber-500/10 border-amber-500/20", 
    label: "System Drift" 
  },
};

export default function AnomalyFlags({ stats, user }) {
  // 1. Performance Hardening: Consolidate data structure for rendering
  const items = useMemo(() => [
    { 
      key: "security_alert", 
      count: stats?.security_alert || 0 
    },
    { 
      key: "critical", 
      count: stats?.critical || 0 
    },
    { 
      key: "warning", 
      count: stats?.warning || 0 
    },
    { 
      key: "total", 
      count: stats?.total_flagged || 0, 
      label: "Vigilance Index", 
      icon: Activity, 
      color: "text-purple-400", 
      bg: "bg-purple-500/10 border-purple-500/30" 
    },
  ], [stats]);

  // 2. Audit Integration: Log administrative summary reviews
  useEffect(() => {
    const logSummaryReview = async () => {
      if (!user) return;
      // await base44.entities.AuditLog.create({
      //   timestamp: new Date().toISOString(),
      //   user_email: user.email,
      //   event_type: "admin_action",
      //   action: "ANOMALY_SUMMARY_REVIEW",
      //   metadata,
      //   severity: "info"
      // });
    };
    logSummaryReview();
  }, [stats, user]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {items.map(({ key, count, label, icon, color, bg }) => {
        const cfg = severityConfig[key] || { icon, color, bg, label };
        const Icon = cfg.icon;
        
        return (
          <div 
            key={key} 
            className={`relative overflow-hidden border rounded-2xl p-5 backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${cfg.bg}`}
          >
            {/* Background Thematic Element */}
            <div className={`absolute -top-12 -right-12 w-24 h-24 blur-3xl opacity-10 ${cfg.color.replace('text-', 'bg-')}`} />
            
            <div className="flex items-center gap-2 mb-3 relative z-10">
              <div className={`p-1.5 rounded-lg bg-black/30 border border-white/5 ${cfg.color}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-[0.15em] ${cfg.color}`}>
                {label || cfg.label}
              </span>
            </div>
            
            <div className="flex items-baseline gap-2 relative z-10">
              <p className="text-3xl font-black text-white tracking-tighter">
                {count.toLocaleString()}
              </p>
              {count > 0 && key !== 'total' && (
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Active</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
