/**
 * THE FORTRESS - COMPONENT: TransactionHistory
 * Location: src/components/dashboard/TransactionHistory.jsx
 * Logic: Real-time forensic stream of Stellar operations.
 * Grounding: Public Global Stellar Network ; September 2015
 * Migration: Updated to unified fortressClient for session auditing.
 * Hardening:
 * - STRIPPED: Base44 model endpoints and TSX types completely removed.
 * - INTEGRATED: Migrated to unified fortressClient for forensic auditing.
 * - LOCATION: Fixed component mapping directly into the dashboard folder structure.
 */

import React, { useState, useEffect, useCallback } from "react";
import { 
  Loader2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Repeat2, 
  Activity, 
  ShieldCheck, 
  ExternalLink,
  History
} from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

const HORIZON = "https://horizon.stellar.org";

function txIcon(type) {
  const cfg = {
    payment:                     { Icon: Activity, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    create_account:              { Icon: Activity, color: "text-blue-400",    bg: "bg-blue-500/10" },
    path_payment_strict_send:    { Icon: Activity, color: "text-amber-400",   bg: "bg-amber-500/10" },
    path_payment_strict_receive: { Icon: Activity, color: "text-amber-400",   bg: "bg-amber-500/10" },
    manage_sell_offer:           { Icon: Activity, color: "text-purple-400",  bg: "bg-purple-500/10" },
  };
  return cfg[type] || { Icon: Activity, color: "text-slate-600", bg: "bg-white/5" };
}

export default function TransactionHistory({ address, user }) {
  const [ops, setOps] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Forensic Extraction Protocol ───────────────────────────────────────────
  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${HORIZON}/accounts/${address}/operations?limit=15&order=desc`);
      const data = await res.json();
      const records = data?._embedded?.records ?? [];
      setOps(records);

      // ── Sentinel Audit ─────────────────────────────────────────────────────
      // Logic: Log the forensic review session to the unified Fortress ledger.
      if (user && records.length > 0) {
        await fortressClient.submitTransaction(JSON.stringify({
          event: "TRANSACTION_HISTORY_AUDIT",
          user: user.email,
          metadata: {},
          severity: "info"
        })).catch(() => console.warn("Audit deferred."));
      }
    } catch (err) {
      console.error("Forensic stream interrupted.");
      setOps([]);
    } finally {
      setLoading(false);
    }
  }, [address, user]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  return (
    <div className="bg-[#0d0d14] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
      {/* Header HUD */}
      <div className="px-6 py-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <History className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <h3 className="text-white font-black text-[11px] uppercase tracking-widest">Forensic Stream</h3>
            <p className="text-slate-700 text-[9px] font-black uppercase tracking-[0.2em]">Live Ledger Reconciliation</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-slate-500 font-mono">Synced</span>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-6 h-6 text-amber-500/40 animate-spin" />
          <p className="text-[10px] text-slate-700 font-black uppercase tracking-[0.3em]">Parsing Operations</p>
        </div>
      ) : ops.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-slate-700 text-[10px] uppercase font-black tracking-widest">
          No ledger activity detected.
        </div>
      ) : (
        <div className="divide-y divide-white/[0.03] max-h-[500px] overflow-y-auto scrollbar-hide">
          {ops.map((op) => {
            const { Icon, color, bg } = txIcon(op.type);
            const isIncoming = op.to === address || op.account === address;
            const isCVT = op.asset_code === "CVT";

            return (
              <div key={op.id} className={`px-6 py-5 flex items-center gap-4 hover:bg-white/[0.01] transition-all group ${isCVT ? 'bg-amber-500/[0.03]' : ''}`}>
                <div className={`w-10 h-10 ${bg} rounded-2xl flex items-center justify-center flex-shrink-0 border border-white/5 shadow-inner`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-white text-[10px] font-black uppercase tracking-widest">
                        {op.type.replace(/_/g, " ")}
                      </span>
                      {isCVT && (
                        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[8px] text-amber-500 font-black uppercase tracking-tighter">
                          <ShieldCheck className="w-2.5 h-2.5" /> Flagship
                        </span>
                      )}
                    </div>
                    {op.amount && (
                      <span className={`text-[11px] font-mono font-bold ${isIncoming ? "text-emerald-500" : "text-slate-500"}`}>
                        {isIncoming ? "+" : "-"}{parseFloat(op.amount).toLocaleString(undefined, { maximumFractionDigits: 4 })} {op.asset_code ?? "XLM"}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-700">
                      <p className="text-[9px] font-mono truncate max-w-[140px] uppercase">{op.transaction_hash}</p>
                      <a 
                        href={`https://stellar.expert/explorer/public/tx/${op.transaction_hash}`}
                        target="_blank" rel="noreferrer"
                        className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-amber-500"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <span className="text-slate-800 text-[9px] font-black uppercase tracking-widest italic">
                      {new Date(op.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Anchor */}
      <div className="px-6 py-4 bg-white/[0.01] border-t border-white/5 flex items-center justify-between">
        <p className="text-[9px] text-slate-800 font-black uppercase tracking-[0.2em]">Lambert Tech Ledger Auditor</p>
        <p className="text-[9px] text-slate-800 font-black uppercase tracking-tighter italic">Sept 2015 Mainnet</p>
      </div>
    </div>
  );
}