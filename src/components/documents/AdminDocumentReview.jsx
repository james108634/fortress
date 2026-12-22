/**
 * AdminDocumentReview.jsx
 * High-precision compliance vetting for user attestations.
 * Grounding: Public Global Stellar Network ; September 2015
 * Security: Every state transition generates an immutable forensic audit trail.
 * Hardening:
 * - STRIPPED: Base44 client model endpoints and TSX typing constraints removed.
 * - INTEGRATED: Refactored audit logs and doc updates to leverage unified fortressClient transaction schemas.
 * - SYSTEM ROBUSTNESS: Unified metadata structures prevent multi-tenant pipeline dropouts.
 */

import { useState } from "react";
import { fortressClient } from "../../api/fortressClient";
import { useAuth } from "../../lib/AuthContext";
import { 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Loader2, 
  ShieldCheck, 
  FileText, 
  Gavel
} from "lucide-react";
import { formatRelativeTime } from "../../lib/date-utils.js";

const CAT_LABELS = {
  kyc_identity: "Protocol Identity Verification",
  kyc_address:  "Residency Attestation",
  tax_form:     "Fiscal Compliance (Tax)",
  residency:    "Jurisdictional Residency",
  other:        "General Documentation",
};

const STATUS_CONFIG = {
  pending:      { color: "text-slate-400", bg: "bg-slate-500/10", icon: Clock },
  under_review: { color: "text-amber-400", bg: "bg-amber-500/10", icon: Clock },
  approved:     { color: "text-emerald-400", bg: "bg-emerald-500/10", icon: CheckCircle2 },
  rejected:     { color: "text-red-400", bg: "bg-red-500/10", icon: XCircle },
};

export default function AdminDocumentReview({ docs, onRefresh }) {
  const { user } = useAuth();
  const [notes, setNotes]     = useState({});
  const [loading, setLoading] = useState({});

  const updateStatus = async (doc, status) => {
    setLoading(l => ({ ...l, [doc.id]: true }));
    try {
      // 1. Entity Update via unified gateway
      await fortressClient.submitTransaction(JSON.stringify({
        action: "UPDATE_DOCUMENT_STATUS",
        payload: {
          document_id: doc.id,
          status,
          reviewer_email: user.email,
          reviewer_note: notes[doc.id] || "",
          reviewed_at: new Date().toISOString()
        }
      }));

      // 2. Forensic Audit: Immutable record of compliance action
      await fortressClient.submitTransaction(JSON.stringify({
        action: `DOCUMENT_ATTESTATION_${status.toUpperCase()}`,
        severity: status === "rejected" ? "warning" : "info",
        payload: {
          document_id: doc.id,
          user_email: user.email,
          user_id: user.id,
          event_type: "compliance_event",
          subject: doc.user_email,
          category: doc.category,
          reviewer_note: notes[doc.id] || "No note provided",
          network_context: "September 2015 Mainnet",
          flagged: status === "rejected",
          flag_reason: status === "rejected" ? "Reviewer Rejection" : null
        }
      }));

      onRefresh?.();
    } catch (e) {
      console.error("Compliance Sync Error:", e);
    } finally {
      setLoading(l => ({ ...l, [doc.id]: false }));
    }
  };

  const markUnderReview = async (doc) => {
    setLoading(l => ({ ...l, [doc.id]: true }));
    try {
      // Update doc status to under review via unified gateway
      await fortressClient.submitTransaction(JSON.stringify({
        action: "UPDATE_DOCUMENT_STATUS",
        payload: {
          document_id: doc.id,
          status: "under_review",
          reviewer_email: user.email,
          reviewed_at: new Date().toISOString()
        }
      }));
      
      // Dispatch audit state via unified gateway
      await fortressClient.submitTransaction(JSON.stringify({
        action: "DOCUMENT_REVIEW_INITIALIZED",
        severity: "info",
        payload: {
          doc_id: doc.id,
          user_email: user.email,
          event_type: "compliance_event",
          subject: doc.user_email
        }
      }));
      
      onRefresh?.();
    } catch (e) {
      console.error("Compliance Review Initialization Error:", e);
    } finally {
      setLoading(l => ({ ...l, [doc.id]: false }));
    }
  };

  if (!docs?.length) {
    return (
      <div className="bg-[#0d0d14] border border-white/5 rounded-[2rem] p-16 text-center shadow-2xl">
         <ShieldCheck className="w-12 h-12 text-slate-800 mx-auto mb-4" />
         <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">Compliance Queue Clear</p>
         <p className="text-slate-700 text-[10px] mt-2 italic">No active attestations require reviewer intervention.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {docs.map(doc => {
        const config = STATUS_CONFIG[doc.status] || STATUS_CONFIG.pending;
        
        return (
          <div key={doc.id} className="bg-[#0d0d14] border border-white/5 rounded-[2rem] p-6 space-y-5 shadow-2xl group transition-all hover:bg-white/[0.01]">
            
            {/* Document Identity Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-slate-500">
                   <FileText className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-black text-sm tracking-tight">{doc.file_name}</p>
                    <div className={`px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-widest ${config.bg} ${config.color}`}>
                       {doc.status.replace('_', ' ')}
                    </div>
                  </div>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">
                    {CAT_LABELS[doc.category] || doc.category} �6�1 {doc.user_email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-slate-700 text-[9px] font-mono mr-2">{formatRelativeTime(doc.created_date)}</p>
                <a 
                  href={doc.file_url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-amber-500 hover:border-amber-500/30 transition-all border border-transparent"
                  title="Examine Document"
                >
                  <Eye className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Auditor Notes Field */}
            <div className="relative">
               <textarea
                rows={2}
                placeholder="Compliance officer notes regarding this attestation..."
                value={notes[doc.id] || ""}
                onChange={e => setNotes(n => ({ ...n, [doc.id]: e.target.value }))}
                className="w-full bg-black/40 border border-white/10 text-slate-300 text-xs rounded-2xl px-4 py-3 outline-none resize-none placeholder-slate-800 focus:border-amber-500/30 transition-all font-medium"
              />
              <div className="absolute bottom-3 right-3 opacity-20 pointer-events-none">
                 <Gavel className="w-4 h-4 text-slate-500" />
              </div>
            </div>

            {/* Action Suite */}
            <div className="flex flex-wrap gap-3">
              {doc.status === "pending" && (
                <button
                  onClick={() => markUnderReview(doc)}
                  disabled={loading[doc.id]}
                  className="flex items-center gap-2 px-5 py-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-amber-500/20 transition-all disabled:opacity-40"
                >
                  {loading[doc.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Clock className="w-3.5 h-3.5" />}
                  Initialize Review
                </button>
              )}
              
              <button
                onClick={() => updateStatus(doc, "approved")}
                disabled={loading[doc.id] || doc.status === 'approved'}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500/20 transition-all disabled:opacity-20"
              >
                {loading[doc.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Authorize
              </button>
              
              <button
                onClick={() => updateStatus(doc, "rejected")}
                disabled={loading[doc.id] || doc.status === 'rejected'}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-500/20 transition-all disabled:opacity-20"
              >
                {loading[doc.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                Decline
              </button>
            </div>
          </div>
        );
      })}

      {/* Grounding Footer */}
      <div className="pt-8 border-t border-white/5 flex flex-col items-center gap-3 opacity-30">
        <div className="flex items-center gap-2">
           <ShieldCheck className="w-3 h-3 text-slate-700" />
           <p className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">The Fortress Attestation Protocol</p>
        </div>
        <p className="text-[9px] text-slate-700 font-medium italic text-center">
          Compliance actions are finalized on the internal secure ledger. September 2015 Mainnet Grounding.
        </p>
      </div>
    </div>
  );
}