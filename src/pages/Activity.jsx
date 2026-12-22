import { useState, useEffect, useCallback } from "react";
import Navbar from "../components/home/Navbar";
import { useWallet } from "../hooks/useWallet";
import {
  Loader2, RefreshCw, ExternalLink, Lock, Unlock, ArrowDownUp,
  Scroll, Droplets, Zap, HelpCircle, AlertTriangle, Clock,
} from "lucide-react";

const HORIZON = "https://horizon.stellar.org";
const EXPLORER = "https://stellar.expert/explorer/public";

// ── Known Soroban contract IDs (filled after deploy) ─────────────────────────
const CONTRACT_LABELS = {
  [import.meta.env.VITE_STAKING_CONTRACT]: "Staking Contract",
  [import.meta.env.VITE_AMM_POOL_CONTRACT]: "AMM Pool",
  [import.meta.env.VITE_BOND_CONTRACT]: "Bond Contract",
  [import.meta.env.VITE_DCA_CONTRACT]: "DCA Contract",
  [import.meta.env.VITE_CVT_TOKEN_CONTRACT]: "CVT Token",
};

// ── Classify operation into a readable label ──────────────────────────────────
function classifyOp(op) {
  const type = op.type;

  if (type === "invoke_host_function") {
    const func = op.function || "";
    const contract = op.contract_id || "";
    const label = CONTRACT_LABELS[contract];
    
    // Using semantic colors, but dialed in for a darker theme
    if (func.includes("stake"))            return { label: "Stake CVT",          icon: Lock,        color: "text-[#66fcf1]",  bg: "bg-[#66fcf1]/10"  };
    if (func.includes("unstake"))          return { label: "Unstake CVT",        icon: Unlock,      color: "text-[#45a29e]",  bg: "bg-[#45a29e]/10"  };
    if (func.includes("swap"))             return { label: "AMM Swap",           icon: ArrowDownUp, color: "text-[#66fcf1]",  bg: "bg-[#66fcf1]/10"  };
    if (func.includes("deposit"))          return { label: "Liquidity Deposit",  icon: Droplets,    color: "text-blue-400",   bg: "bg-blue-500/10"   };
    if (func.includes("withdraw"))         return { label: "Liquidity Withdraw", icon: Droplets,    color: "text-blue-400",   bg: "bg-blue-500/10"   };
    if (func.includes("purchase") || func.includes("bond")) return { label: "Bond Purchase", icon: Scroll, color: "text-purple-400", bg: "bg-purple-500/10" };
    if (func.includes("claim"))            return { label: "Bond Claim",         icon: Scroll,      color: "text-purple-400", bg: "bg-purple-500/10" };
    if (func.includes("dca"))              return { label: "DCA Execution",      icon: Zap,         color: "text-[#66fcf1]",  bg: "bg-[#66fcf1]/10"  };
    if (label)                             return { label,                       icon: Zap,         color: "text-slate-300",  bg: "bg-white/10"      };
    
    return { label: "Contract Call", icon: Zap, color: "text-slate-400", bg: "bg-white/5" };
  }

  if (type === "payment")                  return { label: "Payment",            icon: ArrowDownUp, color: "text-[#45a29e]",  bg: "bg-[#45a29e]/10"  };
  if (type === "path_payment_strict_send" || type === "path_payment_strict_receive")
                                           return { label: "DEX Swap",           icon: ArrowDownUp, color: "text-[#66fcf1]",  bg: "bg-[#66fcf1]/10"  };
  if (type === "create_account")           return { label: "Account Created",    icon: Zap,         color: "text-[#66fcf1]",  bg: "bg-[#66fcf1]/10"  };
  if (type === "change_trust")             return { label: "Trust Change",       icon: Lock,        color: "text-slate-400",  bg: "bg-white/5"       };
  if (type === "liquidity_pool_deposit")   return { label: "Pool Deposit",       icon: Droplets,    color: "text-blue-400",   bg: "bg-blue-500/10"   };
  if (type === "liquidity_pool_withdraw")  return { label: "Pool Withdraw",      icon: Droplets,    color: "text-blue-400",   bg: "bg-blue-500/10"   };
  
  return { label: type.replace(/_/g, " "), icon: HelpCircle, color: "text-slate-500", bg: "bg-white/5" };
}

function opAmount(op) {
  if (op.amount)             return `${parseFloat(op.amount).toFixed(4)} ${op.asset_code || "XLM"}`;
  if (op.source_amount)      return `${parseFloat(op.source_amount).toFixed(4)} ${op.source_asset_code || "XLM"}`;
  if (op.starting_balance)   return `${parseFloat(op.starting_balance).toFixed(4)} XLM`;
  return null;
}

function relTime(ts) {
  const diff = Math.floor((Date.now() - new Date(ts)) / 1000);
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ── Row ───────────────────────────────────────────────────────────────────────
function TxRow({ op }) {
  const { label, icon: Icon, color, bg } = classifyOp(op);
  const amount = opAmount(op);
  const txHash = op.transaction_hash;
  const ts     = op.created_at;

  return (
    <div className="flex items-center gap-4 px-5 py-4 hover:bg-[#1f2833] transition-colors border-b border-white/5 last:border-0">
      <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm">{label}</p>
        <p className="text-[#45a29e] text-xs font-mono truncate">{txHash}</p>
      </div>

      <div className="text-right flex-shrink-0">
        {amount && <p className="text-white text-sm font-semibold">{amount}</p>}
        <p className="text-[#c5c6c7] text-xs flex items-center justify-end gap-1">
          <Clock className="w-3 h-3 opacity-70" /> {relTime(ts)}
        </p>
      </div>

      <a
        href={`${EXPLORER}/tx/${txHash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-slate-500 hover:text-[#66fcf1] transition-colors flex-shrink-0"
        title="View on Stellar Expert"
      >
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Activity() {
  const wallet = useWallet();

  const [ops,     setOps]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [cursor,  setCursor]  = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [filter,  setFilter]  = useState("all");

  const load = useCallback(async (reset = true) => {
    const addr = wallet.address;
    if (!addr || !addr.startsWith("G")) {
      setError("Connect a Stellar wallet to view activity.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: 30, order: "desc" });
      if (!reset && cursor) params.set("cursor", cursor);
      const res  = await fetch(`${HORIZON}/accounts/${addr}/operations?${params}`);
      if (!res.ok) throw new Error(`Horizon error: ${res.status}`);
      const data = await res.json();
      const records = data._embedded?.records || [];
      setOps(prev => reset ? records : [...prev, ...records]);
      const next = data._links?.next?.href;
      setHasMore(records.length === 30 && !!next);
      if (records.length) setCursor(records[records.length - 1].paging_token);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [wallet.address, cursor]);

  useEffect(() => { if (wallet.address) load(true); }, [wallet.address]);

  const FILTERS = [
    { key: "all",    label: "All" },
    { key: "swap",   label: "Swaps",   match: (o) => ["path_payment_strict_send","path_payment_strict_receive"].includes(o.type) || (o.type === "invoke_host_function" && (o.function || "").includes("swap")) },
    { key: "stake",  label: "Staking", match: (o) => o.type === "invoke_host_function" && /(stake|unstake)/.test(o.function || "") },
    { key: "bond",   label: "Bonds",   match: (o) => o.type === "invoke_host_function" && /(bond|claim|purchase)/.test(o.function || "") },
    { key: "pool",   label: "Liquidity", match: (o) => o.type.startsWith("liquidity_pool") || (o.type === "invoke_host_function" && /(deposit|withdraw)/.test(o.function || "")) },
  ];

  const activeFilter = FILTERS.find(f => f.key === filter);
  const visible = filter === "all" ? ops : ops.filter(activeFilter?.match || (() => false));

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-inter">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-black text-[#66fcf1] mb-1 uppercase tracking-wide">The Fortress Ledger</h1>
              <p className="text-[#45a29e] text-sm">Real-time Stellar operations · Anchored to Horizon</p>
            </div>
            {wallet.address && (
              <button
                onClick={() => load(true)}
                disabled={loading}
                className="flex items-center gap-1.5 text-xs text-[#c5c6c7] hover:text-[#66fcf1] transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh Data
              </button>
            )}
          </div>

          {/* Wallet required */}
          {!wallet.address && (
            <div className="bg-[#1f2833] border border-[#45a29e] rounded-2xl p-8 text-center shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
              <Lock className="w-10 h-10 text-[#66fcf1] mx-auto mb-3" />
              <p className="text-white font-bold mb-1">Access Restricted: Wallet Disconnected</p>
              <p className="text-[#c5c6c7] text-sm">Establish a secure connection to view network activity.</p>
            </div>
          )}

          {wallet.address && (
            <>
              {/* Filter pills */}
              <div className="flex gap-2 flex-wrap mb-6">
                {FILTERS.map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-5 py-2 rounded-md text-xs font-bold transition-all ${
                      filter === f.key ? "bg-[#45a29e] text-[#0b0c10] shadow-[0_0_10px_rgba(69,162,158,0.5)]" : "bg-[#1f2833] border border-[#45a29e]/30 text-[#c5c6c7] hover:text-[#66fcf1] hover:border-[#66fcf1]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-900/20 border border-red-500/50 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-4 h-4" /> {error}
                </div>
              )}

              {/* Loading skeleton */}
              {loading && !ops.length && (
                <div className="flex justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-[#66fcf1]" />
                </div>
              )}

              {/* Transactions table */}
              {visible.length > 0 && (
                <div className="bg-[#1f2833] rounded-xl overflow-hidden shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                  <div className="px-5 py-3 border-b border-[#45a29e]/30 flex items-center justify-between bg-[#0b0c10]/50">
                    <p className="text-xs text-[#45a29e] font-bold uppercase tracking-wider">Transaction Event</p>
                    <div className="flex items-center gap-3">
                      <p className="text-xs text-[#45a29e] font-bold uppercase tracking-wider hidden sm:block">Volume</p>
                      <p className="text-xs text-[#45a29e] font-bold uppercase tracking-wider">Record</p>
                    </div>
                  </div>
                  <div className="divide-y divide-[#45a29e]/10">
                    {visible.map(op => <TxRow key={op.id} op={op} />)}
                  </div>
                </div>
              )}

              {!loading && !error && visible.length === 0 && ops.length > 0 && (
                <div className="text-center py-12 text-[#c5c6c7] text-sm bg-[#1f2833] rounded-xl">No {activeFilter?.label.toLowerCase()} records found.</div>
              )}

              {!loading && !error && ops.length === 0 && (
                <div className="text-center py-12 text-[#c5c6c7] text-sm bg-[#1f2833] rounded-xl">No network activity located for this address.</div>
              )}

              {/* Load more */}
              {hasMore && !loading && (
                <div className="flex justify-center mt-8">
                  <button
                    onClick={() => load(false)}
                    className="px-6 py-3 bg-[#1f2833] border border-[#45a29e] hover:border-[#66fcf1] text-[#c5c6c7] hover:text-[#66fcf1] text-sm font-bold rounded-md transition-all"
                  >
                    Load Historical Data
                  </button>
                </div>
              )}

              {loading && ops.length > 0 && (
                <div className="flex justify-center mt-6">
                  <Loader2 className="w-6 h-6 animate-spin text-[#66fcf1]" />
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}