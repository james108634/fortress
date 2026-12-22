/**
 * THE FORTRESS - COMPONENT: NotificationCenter.jsx
 * Location: src/components/notifications/NotificationCenter.jsx
 * Logic: Streamlined Horizon ledger alert tracking interface.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript references for direct runtime execution.
 */

import { useState, useRef, useEffect } from "react";
import { Bell, X, TrendingUp, ShoppingCart, Info, Settings, AlertTriangle, ShieldCheck } from "lucide-react";
import { useNotifications, requestBrowserNotifPermission } from "../../hooks/useNotifications";
import { useAccountMonitor } from "../../hooks/useAccountMonitor";
import { useWallet } from "../../hooks/useWallet";

function timeAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date)) / 1000);
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

const TYPE_META = {
  price_alert:  { icon: TrendingUp,    color: "text-amber-400",  bg: "bg-amber-500/5",  border: "border-amber-500/10"  },
  volatility:   { icon: TrendingUp,    color: "text-orange-400", bg: "bg-orange-500/5", border: "border-orange-500/10" },
  order_filled: { icon: ShoppingCart, color: "text-emerald-400", bg: "bg-emerald-500/5", border: "border-emerald-500/10" },
  yield_warning:{ icon: AlertTriangle, color: "text-red-400",    bg: "bg-red-500/5",   border: "border-red-500/10"    },
  default:      { icon: Info,          color: "text-blue-400",   bg: "bg-blue-500/5",   border: "border-blue-500/10"   },
};

export default function NotificationCenter() {
  const { notifications, unreadCount, markAllRead, dismiss, addNotification } = useNotifications();
  const wallet = useWallet();
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [browserPermission, setBrowserPermission] = useState(() => {
    if (typeof window === 'undefined') return 'default';
    if (typeof Notification === 'undefined') return 'unavailable';
    return Notification.permission;
  });
  const [thresholds, setThresholds] = useState({ yieldMinUsd: 10, volatilityPct: 5 });
  const panelRef = useRef(null);

  // Monitors the Stellar Mainnet (September 2015)
  useAccountMonitor({ 
    address: wallet?.address, 
    network: "Public", 
    thresholds, 
    addNotification 
  });

  async function enableBrowserNotifs() {
    const result = await requestBrowserNotifPermission();
    setBrowserPermission(result);
  }

  useEffect(() => {
    function handler(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  function toggleOpen() {
    setOpen(o => !o);
    if (!open) markAllRead();
  }

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={toggleOpen}
        className={`relative flex items-center justify-center w-10 h-10 rounded-xl border transition-all active:scale-95 ${
          unreadCount > 0 ? "border-amber-500/40 bg-amber-500/5 text-amber-400" : "border-white/10 text-slate-400 hover:text-white"
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 border-2 border-[#0e0e16 ] rounded-full flex items-center justify-center text-[8px] font-black text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel - Hardened for mobile fit */}
      {open && (
        <div className="absolute right-0 mt-3 w-[calc(100vw-2rem)] sm:w-85 max-w-sm bg-[#0e0e16]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="text-white text-xs font-black uppercase tracking-widest">Fortress Alerts</span>
            </div>
            <div className="flex items-center gap-3">
              {notifications.length > 0 && (
                <button
                  onClick={() => notifications.forEach(n => dismiss(n.id))}
                  className="text-[10px] font-black uppercase tracking-tight text-slate-500 hover:text-amber-400 transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-1.5 rounded-lg transition-colors ${showSettings ? 'bg-amber-500 text-black' : 'text-slate-500 hover:text-white'}`}
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Settings Section */}
          {showSettings && (
            <div className="px-5 py-4 border-b border-white/10 bg-amber-500/[0.02] space-y-4">
              <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em]">Parameter Configuration</p>

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-white font-bold">Push Notifications</p>
                  <p className="text-[10px] text-slate-500 truncate">{browserPermission === 'granted' ? 'Active' : 'Awaiting Permission'}</p>
                </div>
                <button
                  onClick={enableBrowserNotifs}
                  disabled={browserPermission === 'granted'}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                    browserPermission === 'granted' ? "text-emerald-400 bg-emerald-500/10" : "bg-amber-500 text-black hover:bg-amber-400"
                  }`}
                >
                  {browserPermission === 'granted' ? 'Enabled' : 'Grant'}
                </button>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between bg-black/20 p-2.5 rounded-xl border border-white/5">
                   <span className="text-[10px] text-slate-400 font-bold">MIN YIELD (USDC)</span>
                   <div className="flex items-center gap-2">
                      <span className="text-slate-600 font-mono text-xs">$</span>
                      <input 
                        type="number" 
                        value={thresholds.yieldMinUsd}
                        onChange={e => setThresholds(p => ({...p, yieldMinUsd: e.target.value}))}
                        className="w-12 bg-transparent text-white font-mono text-xs text-right outline-none"
                      />
                   </div>
                </div>
                <div className="flex items-center justify-between bg-black/20 p-2.5 rounded-xl border border-white/5">
                   <span className="text-[10px] text-slate-400 font-bold">VOLATILITY ALERT</span>
                   <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={thresholds.volatilityPct}
                        onChange={e => setThresholds(p => ({...p, volatilityPct: e.target.value}))}
                        className="w-10 bg-transparent text-white font-mono text-xs text-right outline-none"
                      />
                      <span className="text-slate-600 font-mono text-xs">%</span>
                   </div>
                </div>
              </div>
            </div>
          )}

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto no-scrollbar divide-y divide-white/[0.03]">
            {notifications.length === 0 ? (
              <div className="px-10 py-12 text-center">
                <Bell className="w-8 h-8 text-slate-800 mx-auto mb-4 opacity-20" />
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Mainnet Signal Clear</p>
                <p className="text-slate-700 text-[9px] mt-2 italic">Monitoring account activity for volatility and filled orders.</p>
              </div>
            ) : (
              notifications.map(n => {
                const meta = TYPE_META[n.type] || TYPE_META.default;
                const Icon = meta.icon;
                return (
                  <div key={n.id} className={`flex items-start gap-4 px-5 py-4 ${meta.bg} hover:bg-white/[0.03] transition-colors group relative`}>
                    <div className={`w-8 h-8 rounded-xl bg-[#0e0e16] border ${meta.border} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-4 h-4 ${meta.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-black tracking-tight leading-tight uppercase">{n.title}</p>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">{n.body}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-slate-600 text-[9px] font-mono">{timeAgo(n.ts)}</span>
                        <div className="h-1 w-1 rounded-full bg-slate-800" />
                        <span className="text-[9px] text-slate-700 font-bold uppercase">Public-Mainnet</span>
                      </div>
                    </div>
                    <button
                      onClick={() => dismiss(n.id)}
                      className="md:opacity-0 group-hover:opacity-100 p-1 text-slate-700 hover:text-white transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Status Footer */}
          <div className="px-5 py-3 border-t border-white/5 bg-black/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Live Sync</span>
              </div>
              <span className="text-[9px] text-slate-700 font-mono">Public Global Stellar Network ; September 2015</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}