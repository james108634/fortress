/**
 * THE FORTRESS: Ecosystem Blueprint
 * Location: src/components/home/Features.jsx
 * Grounding: Public Global Stellar Network ; September 2015
 * Migration: Updated to unified fortressClient for architecture auditing.
 * Hardening: Purged explicit TypeScript syntax to ensure native compilation on production.
 */

import { useEffect } from "react";
import { 
  TrendingUp, 
  Layers, 
  ShieldCheck, 
  Coins, 
  GitBranch, 
  Activity,
  Fingerprint,
  Gavel,
  Lock
} from "lucide-react";
import { fortressClient } from "../../api/fortressClient";

const FEATURES = [
  {
    icon: TrendingUp,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    title: "Precision Market Settlement",
    desc: "Direct integration with the Stellar DEX. Limit orders, path payments, and liquidity provision settled on the September 2015 Mainnet.",
  },
  {
    icon: Layers,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    title: "Soroban Smart Contracts",
    desc: "Execute non-custodial logic through the Soroban virtual machine. Verified staking, automated compounding, and governance finality.",
  },
  {
    icon: Coins,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    title: "CVT Utility Core",
    desc: "Fees, governance, and reward distribution anchored by the Conviction Token. Finite 50M supply with a locked, immutable issuer.",
  },
  {
    icon: GitBranch,
    color: "text-cyan-500",
    bg: "bg-cyan-500/10",
    title: "Beartrap Multi-Chain",
    desc: "Native cross-chain architecture. Route Bitcoin, Ethereum, and other assets directly into your Fortress vault through unified settlement.",
  },
  {
    icon: Gavel,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    title: "On-Chain Consensus",
    desc: "Direct participation in the protocol's evolution. 1 Staked CVT = 1 Governance Weight Unit. Your conviction is your mandate.",
  },
  {
    icon: Lock,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    title: "Sovereign Vault Security",
    desc: "Non-custodial by design. Locked issuing accounts and multi-sig support ensure that the architect maintains total asset control.",
  },
];

export default function Features({ user }) {
  
  // ── Sentinel Audit ─────────────────────────────────────────────────────────
  // Logic: Log architecture review sessions to the unified Fortress audit ledger.
  useEffect(() => {
    if (user) {
      fortressClient.submitTransaction(JSON.stringify({
        timestamp: new Date().toISOString(),
        user_email: user.email,
        event_type: "ARCHITECTURE_BLUEPRINT_REVIEW",
        metadata: { 
            network: "September 2015 Mainnet", 
            platform: "The Fortress",
            hardware_id: "HP-CD0XX-UNIX"
        },
        severity: "info"
      })).catch(() => {
        console.warn("The Fortress | Architecture audit deferred.");
      });
    }
  }, [user]);

  return (
    <section id="features" className="py-32 relative overflow-hidden bg-[#050507]">
      {/* Structural Background Aura */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-amber-500/5 blur-[120px] -ml-48 -mt-48" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/5 blur-[120px] -mr-48 -mb-48" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-left mb-24 max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-[1px] w-12 bg-amber-500/50" />
            <span className="text-amber-500 text-[10px] font-black uppercase tracking-[0.4em]">Protocol Capabilities</span>
          </div>
          <h2 className="text-5xl sm:text-7xl font-black text-white mb-8 tracking-tighter leading-none">
            The Architecture of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
              Unyielding Conviction.
            </span>
          </h2>
          <p className="text-slate-500 text-lg font-medium italic leading-relaxed">
            Every module within <span className="text-white font-bold">The Fortress</span> is a high-integrity node 
            all settled on the Global Stellar Mainnet. No proxies. No compromises.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group bg-[#0d0d14] hover:bg-white/[0.02] border border-white/5 hover:border-amber-500/20 rounded-[2rem] p-10 transition-all duration-500 shadow-2xl relative overflow-hidden"
              >
                {/* Micro-glow */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className={`w-12 h-12 ${f.bg} rounded-2xl flex items-center justify-center mb-8 border border-white/5 shadow-inner transition-transform duration-500 group-hover:scale-110`}>
                  <Icon className={`w-6 h-6 ${f.color}`} />
                </div>
                
                <h3 className="text-white font-black text-lg uppercase tracking-tighter mb-4 group-hover:text-amber-400 transition-colors">
                  {f.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">
                  {f.desc}
                </p>

                <div className="mt-8 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0">
                   <Activity className="w-3 h-3 text-slate-700" />
                   <span className="text-[9px] text-slate-700 font-black uppercase tracking-widest">Node Verified</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Platform Grounding */}
        <div className="mt-32 flex flex-col items-center gap-6 opacity-30">
          <div className="flex items-center gap-4">
             <ShieldCheck className="w-4 h-4 text-slate-600" />
             <div className="h-[1px] w-24 bg-slate-800" />
             <Fingerprint className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-[10px] text-slate-700 font-black uppercase tracking-[0.5em] text-center">
            Established September 2015 · Locked Issuer · Non-Custodial
          </p>
        </div>
      </div>
    </section>
  );
}
