/**
 * THE FORTRESS - COMPONENT: PoolList.jsx
 * Location: src/components/amm/PoolList.jsx
 * Logic: Horizon AMM liquidity pool surveillance with prioritized asset sorting.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged explicit TypeScript syntax constraints to prevent deployment compiler errors.
 */

import { useState, useEffect } from "react";
import { Loader2, Droplets, ExternalLink, ShieldCheck } from "lucide-react";

// PRODUCTION HARDENING: CVT Identifier
const CVT_ISSUER = "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND";

function formatAmount(val) {
  const n = parseFloat(val ?? 0);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(2)}K`;
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function assetLabel(a) {
  if (a.asset_type === "native") return "XLM";
  return a.asset_code ?? a.asset_type;
}

export default function PoolList() {
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // PRODUCTION HARDENING: Fetching from Stellar Mainnet (September 2015)
    fetch("https://horizon.stellar.org/liquidity_pools?limit=50&order=desc")
      .then((r) => r.json())
      .then((data) => {
        const records = data?._embedded?.records ?? [];
        
        // Sort: Move CVT pools to the top
        const sorted = [...records].sort((a, b) => {
          const aHasCVT = a.reserves?.some(r => r.asset_issuer === CVT_ISSUER);
          const bHasCVT = b.reserves?.some(r => r.asset_issuer === CVT_ISSUER);
          return bHasCVT - aHasCVT;
        });

        setPools(sorted);
      })
      .catch(() => setError("Unable to reach Horizon. Check Mainnet status."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Querying Stellar Ledger...</p>
    </div>
  );

  if (error) return (
    <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl px-5 py-4 text-xs font-bold flex items-center gap-3">
      <ShieldCheck className="w-4 h-4" /> {error}
    </div>
  );

  return (
    <div className="space-y-4 max-w-full overflow-hidden">
      {/* CVT Awareness Banner */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl px-5 py-5 flex items-start gap-4 backdrop-blur-sm">
        <div className="bg-amber-500/20 p-2 rounded-xl">
          <Droplets className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <div className="text-white font-bold text-sm">Mainnet Liquidity Overview</div>
          <div className="text-slate-500 text-[11px] mt-1 leading-relaxed">
            The pools below represent live <span className="text-white">September 2015</span> network activity. 
            CVT pools are prioritized to the top of your dashboard.
          </div>
        </div>
      </div>

      {/* Pool Container */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        {/* Header - Hidden on mobile, Flex-Grid on Desktop */}
        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_100px] text-[10px] text-slate-500 uppercase font-black tracking-widest px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <span>Liquidity Pool</span>
          <span>Total Shares</span>
          <span>Reserves</span>
          <span className="text-right">Action</span>
        </div>

        <div className="divide-y divide-white/5">
          {pools.map((pool) => {
            const assets = pool.reserves ?? [];
            const isCVT = assets.some(r => r.asset_issuer === CVT_ISSUER);
            const label = assets.map((a) => assetLabel(a)).join(" / ");
            
            return (
              <div key={pool.id} className="flex flex-col md:grid md:grid-cols-[2fr_1fr_1fr_100px] items-start md:items-center px-6 py-5 hover:bg-amber-500/[0.02] transition-all group">
                
                {/* Pool Identity */}
                <div className="mb-4 md:mb-0 w-full">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-black text-sm tracking-tight">{label}</span>
                    {isCVT && (
                      <span className="bg-amber-500 text-black text-[9px] font-black px-1.5 py-0.5 rounded uppercase">CVT</span>
                    )}
                  </div>
                  <div className="text-slate-600 text-[10px] font-mono mt-1 break-all md:break-normal">
                    {pool.id}
                  </div>
                </div>

                {/* Total Shares */}
                <div className="mb-4 md:mb-0">
                  <span className="md:hidden text-[9px] text-slate-500 uppercase font-bold block mb-1">Total Shares</span>
                  <div className="text-slate-300 font-mono text-sm">
                    {formatAmount(pool.total_shares)}
                  </div>
                </div>

                {/* Reserves */}
                <div className="mb-4 md:mb-0">
                  <span className="md:hidden text-[9px] text-slate-500 uppercase font-bold block mb-1">Pool Reserves</span>
                  <div className="space-y-1">
                    {assets.map((a, i) => (
                      <div key={i} className={`text-[11px] font-bold font-mono ${assetLabel(a) === 'CVT' ? 'text-amber-400' : 'text-slate-400'}`}>
                        {formatAmount(a.amount)} <span className="text-[9px] opacity-60 uppercase">{assetLabel(a)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fee & Explorer */}
                <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-3 pt-4 md:pt-0 border-t md:border-0 border-white/5">
                  <span className="text-[10px] bg-white/5 text-slate-300 border border-white/10 px-2 py-1 rounded font-black">
                    {((pool.fee_bp ?? 30) / 100).toFixed(2)}%
                  </span>
                  <a
                    href={`https://stellar.expert/explorer/public/liquidity-pool/${pool.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
