/**
 * THE FORTRESS - COMPONENT: GovernanceNotifications.jsx
 * Real-time alert system for protocol proposals.
 * Logic: Segregates 'New' vs 'Urgent' status based on ledger-timestamp drift.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged TypeScript types for seamless native JavaScript runtime compilation.
 */

import { useState, useMemo, useCallback, useEffect } from "react";
import { Bell, X, Zap, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";

// Configuration for temporal thresholds
const STORAGE_KEY = "vault_gov_notifications_v1";
const NEW_WINDOW_MS = 48 * 60 * 60 * 1000; // 48h
const URGENT_WINDOW_MS = 24 * 60 * 60 * 1000; // 24h

export default function GovernanceNotifications({ proposals = [] }) {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });
  
  const [collapsed, setCollapsed] = useState(false);

  // Sync dismissed IDs to persistent storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dismissed));
  }, [dismissed]);

  // Compute notification priority matrix
  const notifications = useMemo(() => {
    const now = Date.now();
    
    return proposals.reduce((acc, p) => {
      if (p.status !== "active") return acc;

      const ends = new Date(p.endsAt).getTime();
      const created = p.created_at ? new Date(p.created_at).getTime() : null;
      const timeLeft = ends - now;

      // 1. Critical Expiry (Final 24 Hours)
      if (timeLeft > 0 && timeLeft <= URGENT_WINDOW_MS) {
        const id = `urgent-${p.id}`;
        if (!dismissed.includes(id)) {
          const hours = Math.ceil(timeLeft / (60 * 60 * 1000));
          acc.push({
            id,
            type: "urgent",
            title: `Action Required: #${p.id} Closing`,
            body: `Voting concludes in ~${hours}h: ${p.title}`,
            icon: AlertCircle,
            theme: "text-red-400 bg-red-500/10 border-red-500/20"
          });
        }
      }

      // 2. New Submissions (Last 48 Hours)
      if (created && (now - created) <= NEW_WINDOW_MS) {
        const id = `new-${p.id}`;
        if (!dismissed.includes(id)) {
          acc.push({
            id,
            type: "new",
            title: `New Proposal Discovered: #${p.id}`,
            body: p.title,
            icon: Zap,
            theme: "text-amber-400 bg-amber-500/10 border-amber-500/20"
          });
        }
      }

      return acc;
    }, []);
  }, [proposals, dismissed]);

  const handleDismiss = useCallback((id) => {
    setDismissed(prev => [...prev, id]);
  }, []);

  const handleDismissAll = useCallback(() => {
    const newIds = notifications.map(n => n.id);
    setDismissed(prev => [...new Set([...prev, ...newIds])]);
  }, [notifications]);

  if (notifications.length === 0) return null;

  return (
    <div className="bg-[#0d0d14] border border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-in slide-in-from-top-4 duration-500">
      {/* Header HUD */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell className="w-4 h-4 text-amber-500" />
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-600 rounded-full flex items-center justify-center text-[9px] font-black text-white ring-2 ring-[#0d0d14]">
              {notifications.length}
            </span>
          </div>
          <span className="text-white text-xs font-black uppercase tracking-widest">Protocol Alerts</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={handleDismissAll}
            className="text-slate-500 hover:text-slate-300 text-[10px] font-bold uppercase tracking-tighter transition-colors"
          >
            Clear Ledger
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all"
          >
            {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Alert Stream */}
      {!collapsed && (
        <div className="divide-y divide-white/[0.03]">
          {notifications.map(n => (
            <div key={n.id} className={`flex items-start gap-4 px-6 py-4 transition-colors hover:bg-white/[0.02] ${n.theme}`}>
              <div className="p-2 rounded-xl bg-black/40 border border-white/10 flex-shrink-0 mt-0.5">
                <n.icon className="w-3.5 h-3.5" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-black tracking-tight leading-none mb-1">
                  {n.title}
                </p>
                <p className="text-slate-400 text-[11px] font-medium leading-relaxed truncate italic">
                  {n.body}
                </p>
              </div>

              <button
                onClick={() => handleDismiss(n.id)}
                className="p-1 text-slate-600 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}