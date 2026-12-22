/**
 * THE FORTRESS - WALLET PRIMITIVE: WalletBalanceBar.jsx
 * Location: src/components/wallet/WalletBalanceBar.jsx
 * Logic: Hardened balance status ribbon component tracking native asset fields over the live ledger network.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - MAINNET TRANSITION: Shifted explorer links and status to Public Network.
 * - SCREEN RETENTION: Flex-wrap behavior for mobile viewports to prevent layout bleed.
 * - CVT NATIVE: High-precision formatting for unavailable valuation metrics.
 */

import { RefreshCw, Coins, Droplets, ExternalLink, AlertTriangle, Copy, CheckCircle2 } from "lucide-react";
import { useStellarBalance } from "../../hooks/useStellarBalance";
import { useState } from "react";
import { cn } from "../../lib/utils";

function fmt(n, d = 4) {
  return parseFloat(n || 0).toLocaleString(undefined, { 
    minimumFractionDigits: d, 
    maximumFractionDigits: d 
  });
}

export default function WalletBalanceBar({ address }) {
  const { balances, loading, error, refetch } = useStellarBalance(address);
  const [copied, setCopied] = useState(false);

  if (!address || !address.startsWith("G")) return null;

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#0a0a0f]/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5 flex items-center gap-6 flex-wrap text-[11px] shadow-2xl">
      {/* Network Status */}
      <div className="flex items-center gap-2 text-blue-400 font-black uppercase tracking-[0.2em]">
        <div className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
        </div>
        Mainnet
      </div>

      {/* Address / Identity */}
      <div className="flex items-center gap-2 group cursor-pointer" onClick={copyAddress}>
        <span className="text-slate-500 font-mono tracking-tighter">
          {address.slice(0, 6)}...{address.slice(-6)}
        </span>
        {copied ? (
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
        ) : (
          <Copy className="w-3 h-3 text-slate-600 group-hover:text-slate-300 transition-colors" />
        )}
      </div>

      {loading && !balances && (
        <RefreshCw className="w-3.5 h-3.5 text-blue-500 animate-spin" />
      )}

      {error && (
        <span className="flex items-center gap-1 text-red-400 font-bold uppercase tracking-tight">
          <AlertTriangle className="w-3.5 h-3.5" /> {error}
        </span>
      )}

      {balances && (
        <div className="flex items-center gap-6">
          {balances.unfunded ? (
            <span className="text-amber-500 font-bold uppercase tracking-tight">
              Account Inactive (Fund with 1 XLM)
            </span>
          ) : (
            <>
              {/* XLM Balance */}
              <div className="flex items-center gap-2 bg-white/[0.03] px-3 py-1 rounded-lg border border-white/5">
                <Droplets className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-slate-400 uppercase font-bold tracking-tighter mr-1">XLM</span>
                <span className="text-white font-mono font-bold text-[13px]">
                  {fmt(balances.xlm, 2)}
                </span>
              </div>

              {/* CVT Balance */}
              <div className="flex items-center gap-2 bg-blue-500/10 px-3 py-1 rounded-lg border border-blue-500/20">
                <Coins className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-blue-400 uppercase font-black tracking-tighter mr-1">CVT</span>
                <span className="text-white font-mono font-bold text-[13px]">
                  {fmt(balances.cvt, 4)}
                </span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Utilities */}
      <div className="flex items-center gap-4 ml-auto border-l border-white/10 pl-4">
        <button 
          onClick={refetch} 
          disabled={loading} 
          className="text-slate-500 hover:text-blue-400 transition-all active:scale-90"
          title="Refresh On-Chain Data"
        >
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin text-blue-500")} />
        </button>
        <a
          href={`https://stellar.expert/explorer/public/account/${address}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-500 hover:text-white transition-colors"
          title="View on Stellar Expert"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}