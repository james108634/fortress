/**
 * THE FORTRESS - AlertRuleForm
 * Location: /home/zvhsjyvye6f7/fortress/src/components/alerts/AlertRuleForm.js
 * Logic: Establishing market and portfolio watch-points via A.L.F.R.E.D.
 * Hardening: 
 * - STRIPPED: base44 and TSX logic removed.
 * - INTEGRATED: Unified fortressClient for all forensic data logging.
 * - PRODUCTION: Standardized to high-integrity #0b0c10 aesthetic.
 */

import React, { useState } from "react";
import { fortressClient } from "../../api/fortressClient";
import { Bell, Plus, Loader2, ShieldCheck } from "lucide-react";

// Hardened Asset Options for The Fortress
const ASSET_OPTIONS = [
  { label: "Conviction (CVT)", value: "CVT" },
  { label: "Stellar (XLM)", value: "XLM" },
  { label: "USDC (Circle)", value: "USDC" },
  { label: "Bitcoin (BTC)", value: "BTC" },
  { label: "Ethereum (ETH)", value: "ETH" }
];

export default function AlertRuleForm({ user, onCreated }) {
  const [ruleType,  setRuleType]  = useState("price_target");
  const [asset,     setAsset]     = useState("CVT"); 
  const [threshold, setThreshold] = useState("");
  const [direction, setDirection] = useState("above");
  const [saving,    setSaving]    = useState(false);
  const [done,      setDone]      = useState(false);

  const labelMap = {
    price_target:        "Price Target (Exact USD Level)",
    price_move:          "Price Move (% Hourly)",
    portfolio_threshold: "Portfolio Value Breach ($)",
  };

  /**
   * DEPLOY_VIGILANCE_PROTOCOL
   * Logic: Communicates with your Fortress backend via unified client.
   */
  async function handleSave() {
    const numericThreshold = parseFloat(threshold);
    if (!threshold || isNaN(numericThreshold) || numericThreshold < 0) return;
    
    setSaving(true);

    try {
      // Logic: Archive the new Alert Rule via your production fortressClient
      await fortressClient.submitTransaction({
        action: "CREATE_ALERT_RULE",
        severity: "info",
        payload: {
          user_email:      user.email,
          rule_type:       ruleType,
          asset_symbol:    ruleType !== "portfolio_threshold" ? asset : null,
          threshold_value: numericThreshold,
          direction:       ruleType === "price_target" ? direction : null,
          enabled:         true
        }
      });

      // Reset UI state upon successful uplink
      setThreshold("");
      setDone(true);
      setTimeout(() => setDone(false), 2500);
      
      if (onCreated) onCreated();
      
    } catch (err) {
      console.error("The Fortress | Alert Deployment Failure:", err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl p-6 shadow-2xl backdrop-blur-md relative overflow-hidden font-inter">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-500" /> Establish Vigilance
        </h3>
        {done && (
          <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest animate-pulse">
            <ShieldCheck className="w-3 h-3 inline mr-1" /> Rule Active
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[#45a29e] text-[9px] uppercase font-black tracking-widest px-1">Alert Category</label>
          <select
            value={ruleType}
            onChange={e => setRuleType(e.target.value)}
            className="w-full bg-[#0b0c10] border border-[#45a29e]/20 text-[#c5c6c7] text-xs font-bold rounded-xl px-3 py-3 outline-none focus:border-[#66fcf1]/50 transition-all cursor-pointer"
          >
            {Object.entries(labelMap).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        {ruleType !== "portfolio_threshold" && (
          <div className="space-y-1">
            <label className="text-[#45a29e] text-[9px] uppercase font-black tracking-widest px-1">Target Asset</label>
            <select
              value={asset}
              onChange={e => setAsset(e.target.value)}
              className="w-full bg-[#0b0c10] border border-[#45a29e]/20 text-[#c5c6c7] text-xs font-bold rounded-xl px-3 py-3 outline-none focus:border-[#66fcf1]/50 transition-all cursor-pointer"
            >
              {ASSET_OPTIONS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
        )}

        {ruleType === "price_target" && (
          <div className="space-y-1">
            <label className="text-[#45a29e] text-[9px] uppercase font-black tracking-widest px-1">Market Direction</label>
            <div className="flex gap-2">
              {["above", "below"].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDirection(d)}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-tighter border transition-all ${
                    direction === d
                      ? "bg-amber-500 text-[#0b0c10] border-amber-500 shadow-lg"
                      : "bg-[#0b0c10] text-[#45a29e] border-[#45a29e]/10 hover:text-white"
                  }`}
                >
                  {d === "above" ? "↑ Bullish" : "↓ Bearish"}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={ruleType === "portfolio_threshold" ? "sm:col-span-2" : ""}>
          <label className="text-[#45a29e] text-[9px] uppercase font-black tracking-widest px-1">
            {ruleType === "price_target" ? "Execution Level (USD)" : ruleType === "price_move" ? "Percent Delta (%)" : "Vault Value Floor ($)"}
          </label>
          <input
            type="number"
            min="0"
            step="any"
            placeholder={ruleType === "price_target" ? "Enter USD target" : "10"}
            value={threshold}
            onChange={e => setThreshold(e.target.value)}
            className="w-full bg-[#0b0c10] border border-[#45a29e]/20 text-[#66fcf1] text-xs font-black rounded-xl px-3 py-3 outline-none placeholder-[#1f2833] focus:border-[#66fcf1]/50 transition-all font-mono"
          />
        </div>
      </div>

      <div className="pt-4">
        <button
          onClick={handleSave}
          disabled={!threshold || saving}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 text-[#0b0c10] font-black text-[10px] uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg shadow-amber-500/5"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Deploy Alert Rule
        </button>
      </div>

      <p className="text-center mt-4 text-[#45a29e] text-[8px] font-black uppercase tracking-[0.4em] opacity-40">
        Vigilance Module Reconciled via A.L.F.R.E.D. · Lambert Tech LLC
      </p>
    </div>
  );
}