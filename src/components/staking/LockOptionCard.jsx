/**
 * THE FORTRESS - COMPONENT: LockOptionCard.jsx
 * Logic: Individual tier selection for capital locking allocations.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - Built on standard JS/React architecture (Zero TypeScript types).
 * - Implements strict active/inactive UI state styling.
 * - Displays precision multiplier weights for voting power / APR metrics.
 */

import React from "react";
import { Clock, TrendingUp, HelpCircle } from "lucide-react";

export default function LockOptionCard({ 
  label, 
  days, 
  multiplier, 
  isSelected, 
  onSelect,
  estimatedApr = 0 
}) {
  return (
    <div
      onClick={onSelect}
      className={`group relative cursor-pointer rounded-2xl p-5 border text-left transition-all duration-200 select-none ${
        isSelected
          ? "bg-amber-500/[0.08] border-amber-500 shadow-xl shadow-amber-500/[0.02]"
          : "bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.04]"
      }`}
    >
      {/* Selection Active Ring Indicator */}
      {isSelected && (
        <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
      )}

      {/* Card Header (Duration Name) */}
      <div className="flex items-center gap-2 mb-4">
        <Clock className={`w-4 h-4 ${isSelected ? "text-amber-500" : "text-slate-500"}`} />
        <h3 className="text-white font-black text-sm uppercase tracking-wider">
          {label || `${days} Days`}
        </h3>
      </div>

      {/* Multiplier / Weight Block */}
      <div className="mb-3">
        <span className="text-slate-500 text-[9px] font-black uppercase tracking-widest block mb-0.5">
          Governance Weight
        </span>
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-mono font-black text-white">
            {multiplier?.toFixed(1)}
          </span>
          <span className="text-xs font-black text-amber-500/80 uppercase">x</span>
        </div>
      </div>

      {/* Yield Projection Segment */}
      <div className="border-t border-white/5 pt-3 mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3 text-emerald-400" />
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            Estimated APR
          </span>
        </div>
        <span className="text-emerald-400 font-mono font-black text-xs">
          ~{estimatedApr || (multiplier * 12).toFixed(1)}%
        </span>
      </div>

      {/* Technical Backdrop Metadata */}
      <div className="mt-2 text-[8px] text-slate-600 font-medium uppercase tracking-tight opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        Term Hours · Lock Protocol V2
      </div>
    </div>
  );
}