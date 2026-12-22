/**
 * THE FORTRESS - COMPONENT: OpenOrders.jsx
 * Location: src/components/amm/OpenOrders.jsx
 * Logic: Real-time management and forensic auditing of Stellar limit orders.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for status updates and checking logic.
 * - Optimized for HP Pavilion display with high-density card layouts.
 */

import { useState, useEffect, useCallback } from "react";
import { fortressClient } from "../../api/fortressClient";
import { RefreshCw, Loader2, X, CheckCircle2, Clock, Ban, Target, Fingerprint } from "lucide-react";

const STATUS_CONFIG = {
  open:      { color: "text-amber-500",   bg: "bg-amber-500/10",   border: "border-amber-500/20",  icon: Clock,        label: "Open Node" },
  filled:    { color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20", icon: CheckCircle2, label: "Settled" },
  cancelled: { color: "text-slate-400",   bg: "bg-slate-500/10",   border: "border-slate-500/20",  icon: Ban,          label: "Cancelled" },
  expired:   { color: "text-red-500",     bg: "bg-red-500/10",     border: "border-red-500/20",    icon: Ban,          label: "Expired" },
};

function timeAgo(iso) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just Now";
  if (m < 60) return `${m}m Ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h Ago`;
  return `${Math.floor(h / 24)}d Ago`;
}

function timeLeft(iso) {
  if (!iso) return "—";
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const h = Math.floor(diff / 3600000);
  if (h < 1) return `${Math.floor(diff / 60000)}m Left`;
  if (h < 24) return `${h}h Left`;
  return `${Math.floor(h / 24)}d Left`;
}

function OrderRow({ order, onCancel }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.open;
  const Icon = cfg.icon;
  const [cancelling, setCancelling] = useState(false);

  async function handleCancel() {
    setCancelling(true);
    try {
      // Logic: Update status via unified gateway
      await fortressClient.submitTransaction(JSON.stringify({
        action: "CANCEL_LIMIT_ORDER",
        payload: {}
      }));
      onCancel();
    } catch (e) {
      console.error("Order Revocation Error");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="bg-[#0e0e16] border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white/[0.02] border border-white/10">
            <Target className="w-4 h-4 text-slate-700" />
          </div>
          <div className="min-w-0">
            <p className="text-white font-black text-[11px] uppercase tracking-widest italic truncate">{order.asset_from} → {order.asset_to}</p>
            <p className="text-slate-700 text-[9px] font-black uppercase tracking-tighter mt-1">Limit @ {order.limit_price?.toFixed(6)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black border uppercase tracking-widest ${cfg.color} ${cfg.bg} ${cfg.border}`}>
            <Icon className="w-3 h-3" /> {cfg.label}
          </span>
          {order.status === "open" && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="w-7 h-7 rounded-xl bg-red-600/10 border border-red-500/20 flex items-center justify-center text-red-500 hover:bg-red-500/20 transition-all active:scale-90"
            >
              {cancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-black/40 border border-white/5 rounded-xl py-3 min-w-0">
          <p className="text-slate-800 text-[8px] font-black uppercase tracking-widest mb-1">Selling</p>
          <p className="text-white font-black text-[10px] italic truncate">{order.amount_in} {order.asset_from}</p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl py-3 min-w-0">
          <p className="text-slate-800 text-[8px] font-black uppercase tracking-widest mb-1">{order.status === "filled" ? "Settled" : "Expires"}</p>
          <p className="text-white font-black text-[10px] italic truncate">
            {order.status === "filled" ? timeAgo(order.filled_at) : timeLeft(order.expires_at)}
          </p>
        </div>
        <div className="bg-black/40 border border-white/5 rounded-xl py-3 min-w-0">
          <p className="text-slate-800 text-[8px] font-black uppercase tracking-widest mb-1">Execution</p>
          <p className="text-white font-black text-[10px] italic truncate">
            {order.status === "filled" ? order.fill_price?.toFixed(5) : timeAgo(order.last_checked_at)}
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
      // Logic: Retrieval through unified gateway
      const res = await fortressClient.submitTransaction(JSON.stringify({
        action: "FETCH_LIMIT_ORDERS",
        payload: {}
      }));
      setOrders(res.orders || []);
    } catch (e) {
      console.error("The Fortress | Order retrieval failure.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  async function checkNow() {
    setChecking(true);
    try {
      await fortressClient.submitTransaction(JSON.stringify({
        action: "CHECK_LIMIT_ORDERS_SYNC",
        payload: {}
      }));
      await fetchOrders();
    } catch (e) {
      console.warn("The Fortress | Manual check deferred.");
    } finally {
      setChecking(false);
    }
  }

  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);
  const openCount = orders.filter(o => o.status === "open").length;

  return (
    <div className="w-full max-w-md mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <Target className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-white font-black text-[11px] uppercase tracking-[0.2em] italic">Open Order Ledger</span>
          {openCount > 0 && (
            <span className="px-2 py-0.5 rounded bg-amber-500 text-black text-[9px] font-black">{openCount}</span>
          )}
        </div>
        <button
          onClick={checkNow}
          disabled={checking}
          className="flex items-center gap-2 px-4 py-2 bg-white/[0.02] border border-white/10 rounded-xl text-slate-500 hover:text-white text-[9px] font-black uppercase tracking-widest transition-all"
        >
          <RefreshCw className={`w-3 h-3 ${checking ? "animate-spin" : ""}`} />
          Sync
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {["all", "open", "filled", "cancelled", "expired"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${filter === f ? "bg-amber-500 text-black border-transparent shadow-lg shadow-amber-500/10" : "border-white/5 text-slate-800 hover:text-white"}`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-amber-500/40" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#0e0e16]/40 border border-white/5 rounded-3xl p-16 text-center">
          <Target className="w-10 h-10 mx-auto mb-4 text-slate-900" />
          <p className="text-slate-800 font-black text-[10px] uppercase tracking-widest">No matching nodes found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(o => (
            <OrderRow key={o.id} order={o} onCancel={fetchOrders} />
          ))}
        </div>
      )}

      <div className="flex flex-col items-center gap-2 pt-8 opacity-30">
         <div className="flex items-center gap-2">
            <Fingerprint className="w-3 h-3 text-slate-800" />
            <span className="text-[8px] text-slate-800 font-black uppercase tracking-[0.3em]">The Fortress Order Auditor</span>
         </div>
         <p className="text-[8px] text-slate-900 font-black uppercase tracking-tighter italic text-center">
            Public Global Stellar Network ; September 2015 context.
         </p>
      </div>
    </div>
  );
}