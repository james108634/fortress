/**
 * THE FORTRESS - COMPONENT: ProposalCard.jsx
 * Logic: High-fidelity governance interface for protocol decisioning.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for Soroban voting sequences.
 * - Integrated transaction logging for Business Auditing (Lambert Tech LLC).
 * - Standardized to #050507 high-integrity aesthetic.
 */

import { useState, useMemo, useEffect } from "react";
import { fortressClient } from "../../api/fortressClient";
import { useWallet } from "../../hooks/useWallet";
import {
  CheckCircle2, 
  XCircle, 
  MinusCircle, 
  Loader2,
  Clock, 
  Users, 
  AlertTriangle, 
  ShieldCheck,
  Activity,
  Gavel,
  Fingerprint
} from "lucide-react";

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n) => parseFloat(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });

const relTime = (isoOrMs) => {
  const diff = Math.floor((new Date(isoOrMs).getTime() - Date.now()) / 1000);
  const absDiff = Math.abs(diff);
  const past = diff < 0;
  if (absDiff < 3600)  return `${Math.floor(absDiff / 60)}m ${past ? "ago" : "left"}`;
  if (absDiff < 86400) return `${Math.floor(absDiff / 3600)}h ${past ? "ago" : "left"}`;
  return `${Math.floor(absDiff / 86400)}d ${past ? "ago" : "left"}`;
};

const STATUS_STYLES = {
  active:   { label: "Active Protocol Node",   cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  passed:   { label: "Authorized",            cls: "bg-blue-500/10 text-blue-400 border-blue-500/20"          },
  rejected: { label: "Rejected",              cls: "bg-red-500/10 text-red-400 border-red-500/20"             },
  pending:  { label: "Queued",                cls: "bg-slate-500/10 text-slate-400 border-white/10"           },
};

// ── Main Component ───────────────────────────────────────────────────────────

export default function ProposalCard({ proposal, votingPower, onVoted, user }) {
  const wallet = useWallet();
  const [casting, setCasting] = useState(false);
  const [userVote, setUserVote] = useState(proposal.userVote || null);
  const [status, setStatus] = useState(null);

  const total = (proposal.votesFor || 0) + (proposal.votesAgainst || 0) + (proposal.votesAbstain || 0);
  
  const metrics = useMemo(() => {
    const t = total || 1;
    return {
        pctFor: ((proposal.votesFor || 0) / t * 100),
        pctAgainst: ((proposal.votesAgainst || 0) / t * 100),
        pctAbstain: ((proposal.votesAbstain || 0) / t * 100),
    };
  }, [proposal, total]);

  const st = STATUS_STYLES[proposal.status] || STATUS_STYLES.pending;
  const isActive = proposal.status === "active";
  const canVote  = isActive && wallet.address && votingPower > 0 && !userVote;

  useEffect(() => {
    if (user && isActive) {
      fortressClient.submitTransaction(JSON.stringify({
        event: "GOVERNANCE_PROPOSAL_REVIEW",
        user: user.email,
        metadata: {},
        severity: "info"
      })).catch(() => console.warn("The Fortress | Audit reconciliation deferred."));
    }
  }, [proposal.id, user, isActive, votingPower]);

  async function castVote(choice) {
    if (!user || !wallet.address) return;
    setCasting(true);
    setStatus(null);

    try {
      await fortressClient.submitTransaction(JSON.stringify({
        action: "GOVERNANCE_VOTE_INITIATED",
        payload: {
          address:       wallet.address,
          proposal_id: proposal.id,
          choice,
          voting_power: votingPower,
          architect_email: user.email
        },
      }));
      
      setUserVote(choice);
      setStatus({
        type: "success",
        msg: `Decision authorized. Verify and sign the Soroban transaction to commit your ${votingPower} CVT weight to the ledger.`,
      });
      onVoted?.();
    } catch (e) {
      setStatus({ type: "error", msg: e.message || "Ledger communication failure." });
    } finally {
      setCasting(false);
    }
  }

  return (
    <div className="bg-[#0d0d14] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl transition-all hover:bg-white/[0.01]">
      <div className="px-8 py-6 border-b border-white/[0.03] bg-white/[0.02]">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Gavel className="w-4 h-4 text-amber-500" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-600 font-mono text-[10px] font-black uppercase tracking-widest">Seq #{proposal.id}</span>
                <span className={`text-[9px] font-black px-3 py-1 rounded-lg border uppercase tracking-widest ${st.cls}`}>{st.label}</span>
              </div>
            </div>
            <h3 className="text-white font-black text-xl tracking-tighter leading-none mb-3 italic">{proposal.title}</h3>
            <p className="text-slate-500 text-xs leading-relaxed font-medium italic line-clamp-2">{proposal.description}</p>
          </div>
          
          <div className="flex flex-col items-end gap-3 text-[10px] font-black uppercase tracking-widest text-slate-600 flex-shrink-0">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 border border-white/5">
                <Clock className="w-3.5 h-3.5 text-slate-500" /> 
                <span>{relTime(proposal.endsAt)}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 border border-white/5">
                <Users className="w-3.5 h-3.5 text-slate-500" /> 
                <span>{fmt(total)} Weight Units</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-8 py-8 space-y-6 bg-black/20">
        {[
          { label: "Authorize", pct: metrics.pctFor,     votes: proposal.votesFor,     color: "bg-emerald-500", text: "text-emerald-500" },
          { label: "Decline",   pct: metrics.pctAgainst, votes: proposal.votesAgainst, color: "bg-red-500",     text: "text-red-500"     },
          { label: "Abstain",   pct: metrics.pctAbstain, votes: proposal.votesAbstain, color: "bg-slate-700",   text: "text-slate-500"   },
        ].map(({ label, pct, votes, color, text }) => (
          <div key={label} className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
              <span className={text}>{label}</span>
              <span className="text-slate-400">{pct.toFixed(1)}% ({fmt(votes)})</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
               <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        ))}

        {canVote ? (
          <div className="pt-6 space-y-4">
             <div className="grid grid-cols-3 gap-3">
                <button onClick={() => castVote("for")} disabled={casting} className="py-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all">Authorize</button>
                <button onClick={() => castVote("against")} disabled={casting} className="py-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">Decline</button>
                <button onClick={() => castVote("abstain")} disabled={casting} className="py-4 bg-slate-500/10 border border-white/10 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all">Abstain</button>
             </div>
          </div>
        ) : userVote ? (
          <div className="pt-6 flex items-center justify-center gap-3 px-6 py-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
             <ShieldCheck className="w-4 h-4 text-blue-500" />
             <p className="text-blue-400 text-[9px] font-black uppercase tracking-[0.2em]">Decision Committed</p>
          </div>
        ) : !wallet.address && (
           <p className="text-center text-slate-700 text-[9px] font-black uppercase tracking-widest pt-4">Signature Required to Interact with Node</p>
        )}

        {status && (
           <div className={`mt-4 p-4 rounded-2xl border text-[10px] font-bold uppercase tracking-widest flex items-center gap-3 ${status.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-blue-500/10 border-blue-500/20 text-blue-500'}`}>
              {casting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
              {status.msg}
           </div>
        )}
      </div>

      <div className="px-8 py-4 bg-black/40 border-t border-white/[0.03] flex items-center justify-between opacity-40">
         <div className="flex items-center gap-2">
            <Fingerprint className="w-3 h-3 text-slate-700" />
            <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Lambert Tech Audit: Verified</span>
         </div>
         <p className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Sept 2015 Mainnet</p>
      </div>
    </div>
  );
}
