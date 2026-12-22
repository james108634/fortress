/**
 * THE FORTRESS - AlertRuleList
 * Location: /home/zvhsjyvye6f7/fortress/src/components/alerts/AlertRuleList.js
 * Logic: Management interface for active A.L.F.R.E.D. monitoring rules.
 * Hardening: 
 * - STRIPPED: base44 entity logic and TSX overhead.
 * - INTEGRATED: fortressClient for secure state updates and audit logging.
 * - PRODUCTION: Standardized to Fortress high-integrity #0b0c10 aesthetic.
 */

import React from "react";
import { fortressClient } from "../../api/fortressClient";
import { Bell, BellOff, Trash2, TrendingUp, Wallet, Target } from "lucide-react";
import { formatRelativeTime } from "../../lib/date-utils.js";

const TYPE_CFG = {
  price_target:        { icon: Target,     color: "text-[#66fcf1]", label: "Price Target" },
  price_move:          { icon: TrendingUp, color: "text-amber-400",   label: "Volatility Alert" },
  portfolio_threshold: { icon: Target,     color: "text-purple-400",  label: "Portfolio Threshold" },
};

export default function AlertRuleList({ rules, onRefresh }) {
  
  /**
   * TOGGLE_RULE_STATE
   * Logic: Updates rule availability via the unified production client.
   */
  async function toggleRule(rule) {
    const newStatus = !rule.enabled;

    try {
      await fortressClient.submitTransaction({
        action: "UPDATE_ALERT_RULE",
        severity: "info",
        payload: {
          rule_id: rule.id,
          user_email: rule.user_email,
          enabled: newStatus,
          event_type: "alert_toggle"
        }
      });

      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("The Fortress | Alert State Error:", err.message);
    }
  }

  /**
   * DECOMMISSION_RULE
   * Logic: Permanently removes rule from the monitoring registry.
   */
  async function deleteRule(rule) {
    try {
      await fortressClient.submitTransaction({
        action: "DELETE_ALERT_RULE",
        severity: "warning",
        payload: {
          rule_id: rule.id,
          user_email: rule.user_email,
          event_type: "alert_deletion"
        }
      });

      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("The Fortress | Alert Deletion Error:", err.message);
    }
  }

  if (!rules || rules.length === 0) {
    return (
      <div className="bg-[#1f2833] border border-[#45a29e]/20 rounded-2xl p-12 text-center backdrop-blur-md">
        <Bell className="w-10 h-10 text-[#45a29e] opacity-20 mx-auto mb-3" />
        <p className="text-[#c5c6c7] text-sm font-bold uppercase tracking-tight">No active vigilance rules found.</p>
        <p className="text-[#45a29e] text-[10px] mt-1 uppercase tracking-[0.3em]">A.L.F.R.E.D. Standby Mode</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 font-inter">
      {rules.map(rule => {
        const cfg = TYPE_CFG[rule.rule_type] || TYPE_CFG.price_move;
        const Icon = cfg.icon;
        
        return (
          <div
            key={rule.id}
            className={`flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all duration-300 ${
              rule.enabled
                ? "bg-[#1f2833] border-[#45a29e]/30 shadow-lg"
                : "bg-[#0b0c10]/40 border-[#45a29e]/10 opacity-40 grayscale"
            }`}
          >
            <div className="p-2 rounded-lg bg-[#0b0c10] border border-[#45a29e]/20 shadow-inner">
              <Icon className={`w-4 h-4 ${cfg.color}`} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-white text-sm font-black tracking-tight uppercase">
                  {rule.rule_type === "price_target"
                    ? `${rule.asset_symbol} ${rule.direction === "above" ? "↑" : "↓"} $${rule.threshold_value?.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    : rule.rule_type === "price_move"
                    ? `${rule.asset_symbol} volatility ≥ ${rule.threshold_value}%`
                    : `Vault Floor < $${rule.threshold_value?.toLocaleString()}`}
                </p>
                {!rule.enabled && (
                  <span className="text-[8px] bg-[#45a29e]/10 text-[#45a29e] px-1.5 py-0.5 rounded uppercase font-black tracking-widest">
                    Inactive
                  </span>
                )}
              </div>
              
              <p className="text-[#45a29e] text-[10px] mt-0.5 font-black uppercase tracking-widest flex items-center gap-1.5 opacity-80">
                <span>{cfg.label}</span>
                <span className="opacity-30">|</span>
                {rule.last_triggered 
                  ? <span className="text-amber-500 italic">Fired {formatRelativeTime(rule.last_triggered)}</span> 
                  : <span className="opacity-40 italic">Standby</span>}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleRule(rule)}
                className={`p-2.5 rounded-xl transition-all ${
                  rule.enabled 
                    ? "text-[#45a29e] hover:bg-[#66fcf1]/10 hover:text-[#66fcf1]" 
                    : "text-[#45a29e]/40 hover:bg-emerald-500/10 hover:text-emerald-400"
                }`}
                title={rule.enabled ? "Disable Rule" : "Enable Rule"}
              >
                {rule.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              </button>
              
              <button
                onClick={() => deleteRule(rule)}
                className="p-2.5 text-[#45a29e]/40 hover:bg-red-900/20 hover:text-red-500 rounded-xl transition-all"
                title="Decommission Rule"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}