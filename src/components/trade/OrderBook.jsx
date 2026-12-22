/**
 * THE FORTRESS - COMPONENT: OpenOrders.jsx
 * Location: src/components/amm/OpenOrders.jsx
 * Logic: Real-time management and forensic auditing of Stellar limit orders.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - Precision: Prices formatted to handle the 1,336.00 USDC/CVT ratio.
 * - Mobile Fit: Shifted to a 2-column detail grid on small mobile to avoid text overlap.
 * - Identity: Anchored to the September 2015 Public Global Stellar Network.
 */

import { useState, useEffect, useCallback } from "react";
import { base44 } from "../api/base44Client";
import { toast } from "sonner";
import { RefreshCw, Loader2, X, CheckCircle2, Clock, Ban, Target, ShieldCheck } from "lucide-react";
import { STELLAR_ASSETS } from "../../lib/horizonDex";

const STATUS_CONFIG = {
  open:      { color: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/20",  icon: Clock,        label: "Open" },
  filled:    { color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", icon: CheckCircle2, label: "Filled" },
  cancelled: { color: "text-slate-400",   bg: "bg-slate-500/10",   border: "border-slate-500/20",  icon: X,            label: "Cancelled" },
  expired:   { color: "text-red-400",     bg: "bg-red-500/10",     border: "border-red-500/20",    icon: Ban,          label: "Expired" },
};

function timeAgo(iso) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "1s";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function OrderRow({ order, onCancel }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.open;
  const Icon = cfg.icon;
  const fromAsset = STELLAR_ASSETS[order.asset_from];
  const toAsset   = STELLAR_ASSETS[order.asset_to];
  const [cancelling, setCancelling] = useState(false);

  async function handleCancel() {
    setCancelling(true);
    try {
      await base44.entities.LimitOrder.update(order.id, { status: "cancelled" });
      toast.info("Order Terminated.");
      onCancel();
    } catch (e) {
      toast.error("Termination Failed: " + e.message);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-5 space-y-4 shadow-xl group transition-all hover:bg-white/[0.02]">
      <div className="flex items-center justify-between gap-4">
        {/* Pair Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex -space-x-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center text-sm shadow-lg">
              {fromAsset?.emoji || "⬡"}
            </div>
            <div className="w-8 h-8 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center text-sm shadow-lg relative z-10">
              {toAsset?.emoji || "◎"}
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-white font-black text-xs uppercase tracking-tighter truncate">
              {order.asset_from} <span className="text-slate-600 mx-0.5">/</span> {order.asset_to}
            </p>
            <p className="text-amber-500/80 font-mono text-[10px] font-bold">
              Limit
            </p>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
            <Icon className="w-3 h-3" /> {cfg.label}
          </span>
          {order.status === "open" && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="w-7 h-7 rounded-lg bg-red-500/5 border border-red-500/10 flex items-center justify-center text-red-500 hover:bg-red-500/20 transition-all active:scale-90"
            >
              {cancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Numerical Data Grid - Hardened for Mobile Screens */}
      <div className="grid grid-cols-2 xs:grid-cols-3 gap-2">
        <div className="bg-black/40 border border-white/5 rounded-2xl py-3 px-2 min-w-0">
          <p className="text-slate-600 text-[8px] font-black uppercase tracking-widest mb-1">Position</p>
          <p className="text-white font-black text-[11px] truncate">
            {order.amount_in.toLocaleString()} <span className="text-[9px] text-slate-500">{order.asset_from}</span>
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-2xl py-3 px-2 min-w-0">
          <p className="text-slate-600 text-[8px] font-black uppercase tracking-widest mb-1">
            {order.status === "filled" ? "Executed" : "Duration"}
          </p>
          <p className="text-white font-black text-[11px] truncate uppercase">
            {order.status === "filled" ? timeAgo(order.filled_at) : "Active"}
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-2xl py-3 px-2 col-span-2 xs:col-span-1 min-w-0">
          <p className="text-slate-600 text-[8px] font-black uppercase tracking-widest mb-1">
            {order.status === "filled" ? "Final Rate" : "Last Sync"}
          </p>
          <p className="text-amber-400 font-mono font-bold text-[10px] truncate">
            {order.status === "filled"
              ? order.fill_price?.toFixed(2)
              : timeAgo(order.last_checked_at) + " ago"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function OpenOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [filter, setFilter] = useState("all");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const user = await base44.auth.me();
      const all  = await base44.entities.LimitOrder.filter({ user_email: user.email }, "-created_date", 50);
      setOrders(all);
    } catch (e) {
      toast.error("Sync Failure: Cannot reach Fortress API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  async function checkNow() {
    setChecking(true);
    try {
      await base44.functions.invoke("checkLimitOrders", {});
      await fetchOrders();
      toast.success("Consensus Verified", { description: "Orders matched against live market feed." });
    } catch (e) {
      toast.error("Verification Failed: " + e.message);
    } finally {
      setChecking(false);
    }
  }

  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);
  const openCount = orders.filter(o => o.status === "open").length;

  return (
    <div className="w-full max-w-lg mx-auto space-y-6 pb-12">
      {/* Dashboard Header */}
      <div className="flex items-center justify-between gap-4 bg-[#0e0e16]/60 backdrop-blur-md p-4 rounded-3xl border border-white/5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500/20 p-2 rounded-xl">
            <Target className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-black text-sm uppercase tracking-tighter">Order Management</span>
              {openCount > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500 text-black text-[9px] font-black">{openCount} ACTIVE</span>
              )}
            </div>
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mt-0.5">Stellar Soroban Automation</p>
          </div>
        </div>
        <button
          onClick={checkNow}
          disabled={checking}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-slate-300 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all hover:bg-white/10"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin text-amber-500" : ""}`} />
          <span className="hidden sm:inline">Refresh Sync</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 px-1">
        {["all", "open", "filled", "cancelled", "expired"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all shrink-0 ${
              filter === f 
                ? "bg-amber-500 text-black border-transparent shadow-lg shadow-amber-500/10" 
                : "bg-white/5 border-white/5 text-slate-500 hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Order Stream */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Accessing Fortress Ledger...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 bg-[#0e0e16]/40 rounded-3xl border border-dashed border-white/5">
          <Target className="w-12 h-12 mx-auto mb-4 text-slate-800 opacity-20" />
          <p className="font-black text-xs text-slate-500 uppercase tracking-widest">No matching orders found</p>
          <p className="text-[10px] text-slate-700 mt-2 font-bold uppercase tracking-tight">Active liquidity monitoring is standing by.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(o => (
            <OrderRow key={o.id} order={o} onCancel={fetchOrders} />
          ))}
        </div>
      )}

      {/* Identity Footer */}
      <div className="flex flex-col items-center gap-2 pt-6 opacity-30">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3 h-3 text-white" />
          <span className="text-[8px] text-white font-black uppercase tracking-[0.3em]">The Fortress Secure Automation</span>
        </div>
        <p className="text-[9px] text-slate-700 font-mono font-bold uppercase tracking-tight">
          Public Global Stellar Network ; September 2015
        </p>
      </div>
    </div>
  );
}