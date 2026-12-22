/**
 * THE FORTRESS - COMPONENT: PoolShareCard.jsx
 * Location: src/components/amm/PoolShareCard.jsx
 * Logic: User LP share decomposition and global pool reserve surveillance.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Verified clean of base44 tracking modules; pure JavaScript format.
 */

import { Droplets, TrendingUp, Coins, RefreshCw, Loader2, ShieldAlert } from "lucide-react";

/** * PRODUCTION HARDENING: 
 * Layout: Flex-grid with min-width safety to prevent cut-off.
 * Pair: CVT / USDC (Mainnet September 2015)
 */

function StatBox({ label, value, sub, accent }) {
  return (
    <div className="bg-[#0e0e16]/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0">
      <div>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2 truncate">{label}</p>
        <p className={`text-white font-black text-xl sm:text-2xl tracking-tighter truncate ${accent || ""}`}>{value}</p>
      </div>
      {sub && <p className="text-slate-600 text-[10px] mt-2 font-medium leading-tight">{sub}</p>}
    </div>
  );
}

export default function PoolShareCard({ reserves, userShares, totalShares, loading, error, onRefresh }) {
  const shareA = reserves && totalShares && userShares
    ? (parseFloat(userShares) / parseFloat(totalShares)) * parseFloat(reserves[0])
    : null;
  const shareB = reserves && totalShares && userShares
    ? (parseFloat(userShares) / parseFloat(totalShares)) * parseFloat(reserves[1])
    : null;
  const sharePct = totalShares && userShares && parseFloat(totalShares) > 0
    ? ((parseFloat(userShares) / parseFloat(totalShares)) * 100).toFixed(4)
    : null;

  const fmt = (n, d = 4) => {
    if (!n || isNaN(n)) return "0.00";
    return parseFloat(n).toLocaleString(undefined, { 
      maximumFractionDigits: d,
      minimumFractionDigits: 2 
    });
  };

  return (
    <div className="space-y-5 max-w-full overflow-hidden">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-amber-400" />
          <h2 className="text-white font-black text-xs uppercase tracking-widest">Your Pool Position</h2>
        </div>
        <button 
          onClick={onRefresh} 
          disabled={loading} 
          className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all active:scale-90"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-300 text-[11px] flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <p>Unable to sync with Stellar Mainnet. Ledger data may be delayed. Refreshing connection...</p>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Reading Ledger...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatBox label="Pool Share" value={sharePct !== null ? `${sharePct}%` : "0.00%"} sub="Ownership of TVL" />
          <StatBox label="LP Shares" value={userShares ? fmt(userShares, 2) : "0.00"} sub="Redeemable Tokens" />
          <StatBox
            label="CVT Portion"
            value={shareA !== null ? `${fmt(shareA, 2)}` : "0.00"}
            sub="Your locked CVT"
            accent="text-amber-400"
          />
          <StatBox
            label="USDC Portion"
            value={shareB !== null ? `${fmt(shareB, 2)}` : "0.00"}
            sub="Your locked USDC"
            accent="text-emerald-400"
          />
        </div>
      )}

      {/* Pool totals Section */}
      {reserves && (
        <div className="bg-[#0e0e16]/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-5 flex items-center gap-2">
            <Coins className="w-4 h-4 text-purple-400" /> Global Pool Reserves
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-1">
              <p className="text-slate-500 text-[10px] uppercase font-bold">Total CVT</p>
              <p className="text-white font-mono text-lg font-black">{fmt(reserves[0], 2)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-[10px] uppercase font-bold">Total USDC</p>
              <p className="text-white font-mono text-lg font-black">{fmt(reserves[1], 2)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-[10px] uppercase font-bold">Current Spot Rate</p>
              <div className="flex items-center gap-2">
                <p className="text-emerald-400 font-mono text-lg font-black tracking-tighter">
                  {fmt(parseFloat(reserves[1]) / parseFloat(reserves[0]), 2)}
                </p>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-4 border-t border-white/5">
            <p className="text-[9px] text-slate-600 font-mono text-center uppercase tracking-widest font-bold">
              September 2015 Public Network Consensus
            </p>
          </div>
        </div>
      )}
    </div>
  );
}