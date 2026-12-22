/**
 * THE FORTRESS: Terminal Anchor (Footer)
 * Location: src/components/home/Footer.jsx
 * Grounding: Public Global Stellar Network ; September 2015
 * Fact: Locked Issuer (Weight 0) ensures protocol immutability.
 * Hardening: Purged explicit TypeScript constraints for direct runtime parsing.
 */

import { ShieldCheck, Mail, Activity, Fingerprint, Globe, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { fortressClient } from "../../api/fortressClient";

const links = {
  Protocol: [
    { label: "Terminal (Trade)", to: "/trade" },
    { label: "DeFi Forge (AMM)", to: "/amm-swap" },
    { label: "Consensus (Staking)", to: "/staking" },
    { label: "NFT Registry", to: "/nft-marketplace" },
  ],
  Intelligence: [
    { label: "Whitepaper", to: "/whitepaper" },
    { label: "CVT Tokenomics", to: "/tokenomics" },
    { label: "Soroban Docs", external: true, url: "https://soroban.stellar.org/" },
    { label: "Audit Ledger", to: "/audit-logs" },
  ],
  Legal: [
    { label: "Terms of Access", external: true, url: "#" },
    { label: "Privacy Protocol", external: true, url: "#" },
    { label: "Risk Mitigation", external: true, url: "#" },
  ],
  Support: [
    { label: "Command Center", external: true, url: "#" },
    { label: "Uplink Status", external: true, url: "#" },
    { label: "Security Bug Bounty", external: true, url: "#" },
  ],
};

export default function Footer({ user }) {
  
  // ── Sentinel Audit ─────────────────────────────────────────────────────────
  // Logic: Log platform depth reach to the unified Fortress audit ledger.
  useEffect(() => {
    if (user) {
      fortressClient.submitTransaction(JSON.stringify({
        action: "LOG_FOOTER_ANCHOR_REACHED",
        severity: "info",
        payload: {
          timestamp: new Date().toISOString(),
          user_email: user.email,
          event_type: "FOOTER_ANCHOR_REACHED",
          version: "2026.5.08", 
          network: "September 2015 Mainnet",
          hardware: "HP Pavilion 15-cd0xx"
        }
      })).catch(() => {
        console.warn("The Fortress | Footer audit reconciliation deferred.");
      });
    }
  }, [user]);

  return (
    <footer className="bg-[#08080c] border-t border-white/5 pt-24 pb-12 relative overflow-hidden">
      {/* Structural Aura */}
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-amber-500/[0.02] blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-12 mb-20">
          
          {/* Brand Identity */}
          <div className="col-span-2 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <ShieldCheck className="w-5 h-5 text-black" />
              </div>
              <span className="text-lg font-black text-white tracking-tighter uppercase">
                THE <span className="text-amber-500">FORTRESS</span>
              </span>
            </div>
            <p className="text-slate-500 text-xs leading-relaxed font-medium max-w-xs italic">
              Sovereign financial infrastructure built on the Stellar Mainnet. 
              Non-custodial. Atomic. Unyielding.
            </p>
            <div className="flex flex-col gap-2">
              <a 
                href="mailto:james@thefortress.tech" 
                className="flex items-center gap-2 text-slate-400 hover:text-amber-500 text-[11px] font-black uppercase tracking-widest transition-all"
              >
                <Mail className="w-3.5 h-3.5" /> Uplink: james@thefortress.tech
              </a>
            </div>
          </div>

          {/* Nav Matrix */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title} className="space-y-6">
              <h4 className="text-white text-[10px] font-black uppercase tracking-[0.3em]">{title}</h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a href={item.url} className="text-slate-600 hover:text-amber-500 text-[11px] font-bold transition-all flex items-center gap-2 group">
                        <span className="w-1 h-1 rounded-full bg-slate-800 group-hover:bg-amber-500 transition-colors" />
                        {item.label}
                      </a>
                    ) : (
                      <Link to={item.to} className="text-slate-600 hover:text-amber-500 text-[11px] font-bold transition-all flex items-center gap-2 group">
                        <span className="w-1 h-1 rounded-full bg-slate-800 group-hover:bg-amber-500 transition-colors" />
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* The Mission Statement */}
        <div className="border-t border-white/[0.03] pt-12 space-y-8">
          <div className="bg-[#0d0d14] border border-amber-500/10 rounded-[2rem] p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
               <Globe className="w-24 h-24 text-amber-500" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="w-4 h-4 text-amber-500" />
                <p className="text-amber-500 text-[10px] font-black uppercase tracking-[0.3em]">The Prime Directive</p>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed max-w-4xl font-medium italic">
                Once <span className="text-white font-bold">The Fortress</span> achieves architectural self-sustainability, 
                operational fees will be abolished. We are forging the most accessible gateway to the 
                <span className="text-white font-bold"> September 2015 Stellar Mainnet</span> — a permanent fixture 
                for global value exchange.
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-4">
            <div className="flex items-center gap-4 text-slate-700 text-[10px] font-black uppercase tracking-widest">
              <span>© 2026 THE FORTRESS</span>
              <div className="w-1 h-1 rounded-full bg-slate-800" />
              <div className="flex items-center gap-1.5">
                <Activity className="w-3 h-3 text-emerald-500 animate-pulse" />
                <span>Synchronized with Mainnet</span>
              </div>
            </div>
            
            <div className="flex items-center gap-6 text-slate-800 text-[9px] font-medium italic">
              <div className="flex items-center gap-2">
                 <Fingerprint className="w-3 h-3 text-emerald-500/50" />
                 <span>Locked Issuer: Weight 0</span>
              </div>
              <p>Non-Financial Advice · Participate with Caution</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
