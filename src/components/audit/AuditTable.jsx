/**
 * AuditTable
 * The immutable forensic record of The Fortress.
 * Network Context: Public Global Stellar Network ; September 2015
 */

import { 
  AlertOctagon, 
  AlertTriangle, 
  Info, 
  Flag, 
  ShieldAlert, 
  Search, 
  FileJson,
  Gavel
} from "lucide-react";


const severityConfig = {
  security_alert: { icon: ShieldAlert, color: "text-red-500", label: "Security Alert" },
  critical:       { icon: AlertOctagon, color: "text-orange-500", label: "Critical" },
  warning:        { icon: AlertTriangle, color: "text-amber-400",  label: "Warning" },
  info:           { icon: Info,          color: "text-slate-500",  label: "Info" },
};

const eventColors = {
  navigation:           "text-blue-400",
  transaction_attempt:  "text-amber-400", // SDEX / Soroban Ops
  api_call:             "text-purple-400",
  auth_event:           "text-cyan-400",
  admin_action:         "text-emerald-400", // Founder high-level actions
  error:                "text-orange-400",
  suspicious:           "text-red-500",
  compliance_event:     "text-indigo-400",
};

export default function AuditTable({ logs }) {
  if (!logs?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white/[0.02] border border-white/5 rounded-2xl">
        <Search className="w-8 h-8 text-slate-700 mb-3" />
        <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">No matching records found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/5 bg-[#0a0a0f] shadow-2xl">
      <table className="w-full text-[11px] border-collapse">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.03]">
            {[
              "Timestamp", 
              "Identity", 
              "Protocol Event", 
              "Action", 
              "Severity", 
              "Origin (IP)", 
              "Status"
            ].map(h => (
              <th key={h} className="text-left px-4 py-4 text-slate-500 font-black uppercase tracking-[0.15em] whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.03]">
          {logs.map((log) => {
            const sev = severityConfig[log.severity] || severityConfig.info;
            const isHighRisk = log.flagged || log.severity === 'security_alert' || log.severity === 'critical';
            
            return (
              <tr 
                key={log.id} 
                className={`group transition-all duration-200 hover:bg-white/[0.04] ${
                  log.flagged ? "bg-red-500/[0.03]" : ""
                }`}
              >
                {/* Timestamp */}
                <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap font-mono">
                  {new Date(log.timestamp).toLocaleString("en-US", { month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
                </td>

                {/* User Identity */}
                <td className="px-4 py-3.5">
                  <div className="flex flex-col">
                    <span className="text-slate-200 font-bold truncate max-w-[140px]">{log.user_email}</span>
                    <span className="text-[9px] text-slate-600 uppercase font-black tracking-tighter">ID</span>
                  </div>
                </td>

                {/* Event Type */}
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className={`font-black uppercase tracking-widest ${eventColors[log.event_type] || "text-slate-400"}`}>
                    {log.event_type?.replace('_', ' ')}
                  </span>
                </td>

                {/* Action + Metadata Toggle */}
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                    <p className="text-slate-300 font-medium truncate max-w-[200px]" title={log.action}>
                      {log.action}
                    </p>
                    {log.metadata && (
                      <button 
                        className="p-1 rounded bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity hover:text-amber-400"
                        title="View Raw Data"
                        onClick={() => console.log("Metadata:", log.metadata)}
                      >
                        <FileJson className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </td>

                {/* Severity Badge */}
                <td className="px-4 py-3.5">
                  <div className={`flex items-center gap-2 px-2 py-1 rounded-md border w-fit ${sev.bg || 'bg-white/5 border-white/5'}`}>
                    <sev.icon className={`w-3 h-3 ${sev.color}`} />
                    <span className={`font-bold uppercase text-[9px] ${sev.color}`}>{sev.label}</span>
                  </div>
                </td>

                {/* Network IP */}
                <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap font-mono italic">
                  {log.ip_address || "Internal"}
                </td>

                {/* Flag / Status */}
                <td className="px-4 py-3.5">
                  {log.flagged ? (
                    <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-red-500/10 border border-red-500/20" title={log.flag_reason}>
                      <Flag className="w-3 h-3 text-red-500" />
                      <span className="text-red-500 font-black uppercase text-[9px] truncate max-w-[100px]">
                        {log.flag_reason}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-emerald-500/40">
                      <Gavel className="w-3 h-3" />
                      <span className="font-black uppercase text-[9px] tracking-widest">Verified</span>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      
      {/* Table Footer */}
      <div className="px-4 py-3 bg-white/[0.02] border-t border-white/5 flex justify-between items-center">
        <p className="text-[9px] text-slate-700 font-medium uppercase tracking-[0.2em]">
          End-to-End Audit Trail · Grounded in Stellar Mainnet (Sept 2015)
        </p>
        <p className="text-[9px] text-slate-700 italic">A.L.F.R.E.D. Log Custodian</p>
      </div>
    </div>
  );
}
