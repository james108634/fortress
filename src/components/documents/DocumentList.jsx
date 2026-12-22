/**
 * DocumentList.jsx
 * Client-side visualization of compliance attestations and legal filings.
 * Network Context: Public Global Stellar Network ; September 2015
 * Security: Logs administrative and user-level access to sensitive credentials.
 * Hardening:
 * - STRIPPED: Base44 model endpoints and TSX types removed.
 * - INTEGRATED: Refactored navigation tracking to unified fortressClient transaction schemas.
 * - DEPENDENCIES: Verified safe inline config array mapping references.
 */

import { useEffect } from "react";
import { 
  FileText, 
  ShieldCheck, 
  Fingerprint,
  FileCheck,
  Eye
} from "lucide-react";
import { formatRelativeTime } from "../../lib/date-utils.js";
import { fortressClient } from "../../api/fortressClient";

const STATUS_CFG = {
  pending:      { label: "Awaiting Review", color: "text-slate-400",   bg: "bg-slate-500/10 border-slate-500/20" },
  under_review: { label: "Under Review",    color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/20" },
  approved:     { label: "Authorized",      color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  rejected:     { label: "Declined",        color: "text-red-400",     bg: "bg-red-500/10 border-red-500/20" },
};

const CAT_LABELS = {
  kyc_identity: "Protocol Identification",
  kyc_address:  "Residency Attestation",
  tax_form:     "Fiscal Reporting (Tax)",
  residency:    "Jurisdictional Residency",
  other:        "Supplementary Filing",
};

export default function DocumentList({ docs, user }) {
  // 1. Audit Sentinel: Track when a user reviews their compliance vault via unified gateway
  useEffect(() => {
    const logVaultAccess = async () => {
      if (!user || !docs?.length) return;
      try {
        await fortressClient.submitTransaction(JSON.stringify({
          action: "CREDENTIAL_VAULT_VIEW",
          severity: "info",
          payload: { 
            doc_count: docs.length,
            network: "September 2015 Mainnet",
            user_email: user.email
          }
        }));
      } catch (err) {
        console.warn("The Fortress | Vault access tracking audit deferred:", err.message);
      }
    };
    logVaultAccess();
  }, [docs?.length, user]);

  if (!docs?.length) {
    return (
      <div className="bg-[#0d0d14] border border-white/5 rounded-[2rem] p-16 text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-white/10 flex items-center justify-center mx-auto mb-6">
          <Fingerprint className="w-8 h-8 text-slate-800" />
        </div>
        <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">Credential Vault Empty</p>
        <p className="text-slate-700 text-[10px] mt-2 italic">Initial attestation phase required for protocol expansion.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {docs.map(doc => {
        const cfg = STATUS_CFG[doc.status] || STATUS_CFG.pending;
        const isApproved = doc.status === 'approved';

        return (
          <div 
            key={doc.id} 
            className="group bg-[#0d0d14] border border-white/5 rounded-2xl px-6 py-5 flex items-center gap-6 shadow-lg transition-all hover:bg-white/[0.01] hover:border-white/10"
          >
            {/* Document Type Icon */}
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border transition-colors ${
              isApproved ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500' : 'bg-white/[0.03] border-white/5 text-slate-500 group-hover:text-slate-300'
            }`}>
              {isApproved ? <FileCheck className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
            </div>

            {/* Core Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-white font-black text-sm tracking-tight truncate">{doc.file_name}</p>
                {isApproved && <ShieldCheck className="w-3.5 h-3.5 text-emerald-500/50" />}
              </div>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                {CAT_LABELS[doc.category] || doc.category}  ·  {formatRelativeTime(doc.created_date)}
              </p>
              {doc.reviewer_note && (
                <div className="mt-2 flex items-start gap-2 bg-black/40 border border-white/5 rounded-lg px-3 py-2">
                  <span className="text-[10px] text-slate-600 font-black tracking-tighter uppercase mt-0.5">Note:</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed italic">"{doc.reviewer_note}"</p>
                </div>
              )}
            </div>

            {/* Status Badge */}
            <div className="flex flex-col items-end gap-3">
              <span className={`text-[9px] font-black uppercase tracking-[0.15em] px-3 py-1.5 rounded-full border shadow-sm ${cfg.bg} ${cfg.color}`}>
                {cfg.label}
              </span>
              <a
                href={doc.file_url}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-white/5 text-slate-600 hover:text-amber-500 hover:bg-amber-500/10 transition-all border border-transparent"
                title="Examine Original"
              >
                <Eye className="w-4 h-4" />
              </a>
            </div>
          </div>
        );
      })}

      {/* Grounding Footer */}
      <div className="pt-4 flex items-center justify-center gap-4 opacity-30">
        <p className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">The Fortress Attestation Index</p>
        <div className="w-1 h-1 rounded-full bg-slate-800" />
        <p className="text-[9px] text-slate-700 font-medium italic">September 2015 Mainnet Grounding</p>
      </div>
    </div>
  );
}