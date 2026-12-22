/**
 * THE FORTRESS - COMPONENT: VotingPower.jsx
 * Logic: Consensus weight visualization derived from locked staking nodes.
 * Grounding: Public Global Stellar Network ; September 2015
 * Protocol Fact: CVT supply is fixed at 50,000,000 units.
 * Hardening: 
 * - Migrated to unified fortressClient for forensic consensus auditing.
 * - Precision: 4-decimal dominance tracking against the 50M hard cap.
 * - UI: High-density #050507 aesthetic optimized for local Ubuntu dev.
 */

import { useMemo, useEffect, useCallback } from "react";
import { 
  Lock, 
  ShieldCheck, 
  Fingerprint,
  Activity,
  Zap
} from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

const MAX_SUPPLY = 50000000;

const fmt = (n, d = 2) => {
  return parseFloat(n || 0).toLocaleString(undefined, { 
    maximumFractionDigits: d,
    minimumFractionDigits: d 
  });
};

export default function VotingPower({ stakedCVT, weight, loading, user }) {
  // Bind both potential prop naming variables to enforce parent lifecycle compatibility
  const power = parseFloat(stakedCVT || weight || 0);

  const dominance = useMemo(() => {
    return (power / MAX_SUPPLY) * 100;
  }, [power]);

  // ── Sentinel Audit ─────────────────────────────────────────────────────────
  const logConsensusReview = useCallback(async () => {
    if (power > 0 && user) {
      try {
        await fortressClient.submitTransaction(JSON.stringify({
          event: "CONSENSUS_WEIGHT_REVIEW",
          user: user.email,
          metadata: { 
            weight: power, 
            dominance: dominance.toFixed(6),
            network: "September 2015 Mainnet"
          },
          severity: "info"
        }));
      } catch (err) {
        console.warn("The Fortress | Consensus audit deferred.");
      }
    }
  }, [power, user, dominance]);

  useEffect(() => {
    logConsensusReview();
  }, [logConsensusReview]);

  return (
    <div className="bg-[#0d0d14] border border-white/5 rounded-[2.5rem] p-8 space-y-6 shadow-2xl relative overflow-hidden group animate-in fade-in duration-500">
      {/* HUD Identity */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[60px] -mr-16 -mt-16 pointer-events-none group-hover:bg-amber-500/10 transition-all duration-700" />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-black border border-white/5 text-amber-500/60">
            <Fingerprint className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-white font-black text-[10px] uppercase tracking-[0.2em] italic">Consensus Weight</h3>
            <p className="text-slate-800 text-[9px] font-black uppercase tracking-widest mt-1">Protocol Mandate</p>
          </div>
        </div>
        <ShieldCheck className={`w-4 h-4 ${power > 0 ? 'text-emerald-500' : 'text-slate-900'}`} />
      </div>

      <div className="flex items-end gap-3">
        <p className="text-6xl font-black text-white tracking-tighter italic">
          {loading ? "—" : fmt(power, 0)}
        </p>
        <div className="mb-2">
            <p className="text-slate-700 text-[9px] font-black uppercase tracking-widest italic">CVT Weight</p>
            <p className="text-amber-500 font-mono text-[9px] font-black uppercase">
               {dominance > 0 ? `${dominance.toFixed(4)}% Dominance` : 'No Stake Detected'}
            </p>
        </div>
      </div>

      {/* Accuracy Meter */}
      <div className="space-y-4">
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-[0.2em]">
          <span className="text-slate-700 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-900" /> Staked Allocation
          </span>
          <span className="text-white italic">{loading ? "—" : fmt(power, 2)} CVT</span>
        </div>
        
        <div className="w-full h-2 bg-black border border-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(245,158,11,0.1)]"
            style={{ width: power > 0 ? `${Math.min(100, (power / 500000) * 100)}%` : "0%" }}
          />
        </div>
        
        <div className="flex items-start gap-3 opacity-40">
            <Activity className="w-3 h-3 text-slate-800 mt-0.5 flex-shrink-0" />
            <p className="text-slate-800 text-[8px] font-black uppercase leading-relaxed tracking-tighter italic">
               1 Staked CVT = 1 Governance Unit. Weight derived from Soroban locks on Sept 2015 Mainnet.
            </p>
        </div>
      </div>

      {power === 0 && !loading && (
        <div className="bg-amber-500/5 border border-white/5 rounded-2xl px-5 py-4 flex items-start gap-3 animate-in zoom-in-95">
          <Zap className="w-4 h-4 text-amber-500/30 mt-0.5 flex-shrink-0" />
          <p className="text-[9px] text-slate-800 font-black uppercase italic leading-relaxed tracking-tight">
            Vault currently lacks voting weight. Commit CVT to a 
            <span className="text-amber-500 font-black mx-1">Staking Node</span> 
            to authorize transitions.
          </p>
        </div>
      )}
      
      {/* Anchor Footer */}
      <div className="pt-2 flex justify-center opacity-20">
         <p className="text-[8px] text-slate-900 font-black uppercase tracking-[0.4em]">The Fortress Governance Monitor</p>
      </div>
    </div>
  );
}