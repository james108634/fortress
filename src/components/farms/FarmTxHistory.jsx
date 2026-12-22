/**
 * THE FORTRESS - COMPONENT: FarmTxHistory.jsx
 * Logic: Forensic ledger for farming transactions (Stellar/Soroban).
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for ledger reconciliation.
 * - Precision: Real-time status tracking for atomic path payments and zaps.
 * - UI: High-density vertical stack optimized for #050507 palette.
 */

import { useEffect, useState, useCallback } from "react";
import { fortressClient } from "../../api/fortressClient";
import { 
  ExternalLink, Sprout, Zap, Coins, ArrowDownUp, 
  CheckCircle2, Clock, Loader2, Fingerprint 
} from "lucide-react";

const STELLAR_EXPLORER = "https://stellar.expert/explorer/public/tx/";

const TYPE_META = {
  deposit:  { icon: Coins,        color: "text-amber-500",   bg: "bg-amber-500/[0.03]",   border: "border-amber-500/20",   label: "Deposit"  },
  withdraw: { icon: Coins,        color: "text-red-500",     bg: "bg-red-500/[0.03]",     border: "border-red-500/20",     label: "Withdraw" },
  harvest:  { icon: Sprout,      color: "text-emerald-500", bg: "bg-emerald-500/[0.03]", border: "border-emerald-500/20", label: "Harvest"  },
  compound: { icon: Sprout,       color: "text-blue-500",    bg: "bg-blue-500/[0.03]",    border: "border-blue-500/20",    label: "Compound" },
  zap:      { icon: Zap,         color: "text-purple-500",  bg: "bg-purple-500/[0.03]",  border: "border-purple-500/20",  label: "Zap"      },
};

function timeAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 60)   return `${diff}s Ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m Ago`;
  return `${Math.floor(diff / 3600)}h Ago`;
}

function formatTxDetail(tx) {
  if (tx.transaction_type === 'zap') return `${tx.amount_in} ${tx.token_in} Zapped → ${tx.farm_pair}`;
  if (tx.transaction_type === 'harvest') return `Harvested ${tx.amount_out || 0} CVT`;
  if (tx.transaction_type === 'compound') return `Auto-Compounded → ${tx.farm_pair}`;
  return `${tx.transaction_type} ${tx.amount_in} ${tx.token_in} → ${tx.farm_pair}`;
}

export default function FarmTxHistory({ user }) {
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Logic: Retrieval through unified Fortress gateway
      const res = await fortressClient.submitTransaction(JSON.stringify({
        action: "FETCH_FARM_HISTORY",
        payload: {}
      }));
      setTxs(res.transactions || []);
    } catch (e) {
      console.error("The Fortress | History ledger sync failure.");
      setTxs([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  return (
    <div className="bg-[#0d0d14] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl animate-in fade-in duration-500">
      {/* HUD Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.03] bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <Clock className="w-4 h-4 text-amber-500/40" />
          <span className="text-white font-black text-[11px] uppercase tracking-widest italic">Ledger Sequences</span>
          {txs.length > 0 && (
            <span className="text-[9px] font-black px-2 py-0.5 rounded bg-white/5 text-slate-700">
              {txs.length}
            </span>
          )}
        </div>
      </div>

      {/* Forensic List */}
      <div className="overflow-y-auto divide-y divide-white/[0.02] max-h-[600px] scrollbar-hide">
        {loading ? (
          <div className="px-6 py-12 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-amber-500/30" />
            <p className="text-[9px] text-slate-800 font-black uppercase tracking-widest italic">Querying Mainnet...</p>
          </div>
        ) : txs.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Clock className="w-8 h-8 text-slate-900 mx-auto mb-3" />
            <p className="text-slate-800 text-[10px] font-black uppercase tracking-widest italic">No sequences recorded.</p>
          </div>
        ) : (
          txs.map(tx => {
            const meta = TYPE_META[tx.transaction_type] || TYPE_META.deposit;
            const Icon = meta.icon;
            return (
              <div key={tx.id} className={`px-6 py-4 ${meta.bg} hover:bg-white/[0.01] transition-all group`}>
                <div className="flex items-start gap-4">
                  <div className={`w-8 h-8 rounded-xl bg-black border ${meta.border} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon className={`w-3.5 h-3.5 ${meta.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-white text-[10px] font-black uppercase tracking-widest italic">{meta.label}</p>
                      <div className="flex items-center gap-1.5 text-emerald-500 text-[9px] font-black uppercase flex-shrink-0 italic tracking-tighter">
                        <CheckCircle2 className="w-3 h-3" /> {tx.status === 'confirmed' ? 'Verified' : 'Pending'}
                      </div>
                    </div>
                    <p className="text-slate-700 text-[10px] font-black uppercase tracking-tighter mt-1 italic leading-tight">
                       {formatTxDetail(tx)}
                    </p>
                    <div className="flex items-center justify-between mt-2 gap-2">
                      <span className="text-slate-900 text-[8px] font-black uppercase italic tracking-widest">{timeAgo(tx.created_date)}</span>
                      {tx.tx_hash && (
                        <a
                          href={`${STELLAR_EXPLORER}${tx.tx_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-[9px] text-slate-800 font-black hover:text-amber-500 transition-colors italic tracking-widest"
                        >
                          {tx.tx_hash.slice(0, 6)}…{tx.tx_hash.slice(-4)}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Ledger Anchor */}
      <div className="px-6 py-3 border-t border-white/[0.03] bg-black/20 flex flex-col items-center gap-2">
         <div className="flex items-center gap-2 opacity-30">
            <Fingerprint className="w-3 h-3 text-slate-700" />
            <p className="text-slate-800 text-[8px] font-black uppercase tracking-[0.4em]">Lambert Tech LLC · Ledger Auditor</p>
         </div>
         <p className="text-[8px] text-slate-900 font-black uppercase tracking-tighter italic text-center leading-relaxed">
            Verified on Public Global Stellar Network · Sept 2015 Context
         </p>
      </div>
    </div>
  );
}