/**
 * THE FORTRESS - COMPONENT: AllocationEditor.jsx
 * Location: src/components/dashboard/AllocationEditor.jsx
 * Logic: Multi-asset allocation matrix with floating-point tolerance sanitization.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript references for direct runtime execution.
 */

import { useState, useEffect, useMemo } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, ShieldCheck } from "lucide-react";

function clamp(v) { return Math.max(0, Math.min(100, v)); }

export default function AllocationEditor({ assets, allocations, onChange }) {
  const [local, setLocal] = useState({});

  useEffect(() => {
    if (!assets.length) return;
    if (allocations && Object.keys(allocations).length) {
      setLocal(allocations);
    } else {
      equalise();
    }
  }, [assets]);

  // Sync to parent component
  useEffect(() => { 
    onChange(local); 
  }, [local]);

  const total = useMemo(() => {
    return Object.values(local).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  }, [local]);

  // Mainnet hardening: account for small floating point differences
  const valid = Math.abs(total - 100) < 0.01;

  function setVal(symbol, raw) {
    // Limit to 2 decimal places to match Stellar/Soroban precision
    const val = clamp(Math.round((parseFloat(raw) || 0) * 100) / 100);
    setLocal(prev => ({ ...prev, [symbol]: val }));
  }

  function equalise() {
    const eq = Math.floor((100 / assets.length) * 100) / 100;
    const init = {};
    assets.forEach((a, i) => {
      init[a.symbol] = i === assets.length - 1
        ? parseFloat((100 - eq * (assets.length - 1)).toFixed(2))
        : eq;
    });
    setLocal(init);
  }

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5 space-y-5 shadow-2xl overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <p className="text-white font-black text-xs uppercase tracking-widest">Target Allocations</p>
          <span className="text-[9px] text-slate-500 font-mono hidden sm:block">Public Mainnet</span>
        </div>
        <button 
          onClick={equalise} 
          className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-500 hover:text-amber-400 transition-all active:scale-95"
        >
          <RotateCcw className="w-3 h-3" /> Rebalance
        </button>
      </div>

      {/* Asset List */}
      <div className="space-y-4">
        {assets.map(asset => {
          const val = local[asset.symbol] ?? 0;
          return (
            <div key={asset.symbol} className="group">
              <div className="flex items-center justify-between mb-2 gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-black text-white">{asset.symbol.slice(0, 3)}</span>
                  </div>
                  <div className="truncate">
                    <p className="text-white text-sm font-black tracking-tight truncate">{asset.symbol}</p>
                    <p className="text-slate-600 text-[10px] font-bold uppercase truncate">{asset.name}</p>
                  </div>
                </div>
                
                {/* Value Input */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative">
                    <input
                      type="number"
                      min="0" max="100" step="0.01"
                      value={val}
                      onChange={e => setVal(asset.symbol, e.target.value)}
                      className="w-16 sm:w-20 bg-black/40 border border-white/10 text-white font-mono text-xs text-right rounded-lg px-2 py-2 outline-none focus:border-amber-500/50 transition-all"
                    />
                  </div>
                  <span className="text-slate-500 text-xs font-black">%</span>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/[0.02]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${Math.min(val, 100)}%`, 
                    background: val > 0 ? "linear-gradient(to right, #d97706, #f59e0b)" : "#1e293b" 
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Validator */}
      <div className={`flex items-start gap-3 text-[11px] font-bold px-4 py-3.5 rounded-xl border transition-all ${
        valid 
          ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400" 
          : "bg-red-500/5 border-red-500/20 text-red-400"
      }`}>
        {valid
          ? <CheckCircle2 className="w-4 h-4 shrink-0" />
          : <AlertTriangle className="w-4 h-4 shrink-0 animate-pulse" />
        }
        <div className="leading-snug">
          {valid
            ? "Allocation logic verified. Target equals 100% — Ready for rebalance execution."
            : `Validation Error: Total allocation is ${total.toFixed(2)}%. Must equal 100% exactly.`
          }
        </div>
      </div>

      {/* Identity Footer */}
      <div className="flex flex-col items-center gap-2 pt-2 border-t border-white/5 opacity-30">
        <div className="flex items-center gap-2">
           <ShieldCheck className="w-3 h-3 text-amber-500" />
           <span className="text-[8px] text-white font-black uppercase tracking-[0.2em]">The Fortress Allocation Model</span>
        </div>
        <p className="text-[9px] text-slate-700 font-mono font-bold uppercase tracking-tight">
          Public Global Stellar Network ; September 2015
        </p>
      </div>
    </div>
  );
}