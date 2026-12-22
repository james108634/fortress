import React from 'react';

/**
 * THE FORTRESS - COMPONENT: StakingStatCard.jsx
 * Logic: Reusable metric display card for global protocol states.
 * Hardening:
 * - Removed TypeScript type annotations to satisfy standard JS compilers.
 * - Dynamic styling maps applied directly based on props.
 * - Enforces tabular-nums on font-mono elements to eliminate layout jitter.
 */

const StakingStatCard = ({ 
  title, 
  value, 
  subtext, 
  icon: Icon, 
  variant = "default" 
}) => {
  
  // Dynamic variant styling map matching The Fortress aesthetic
  const variantStyles = {
    default: "border-white/5 bg-[#0e0e16]/60",
    amber: "border-amber-500/20 bg-amber-500/[0.02]",
    emerald: "border-emerald-500/20 bg-emerald-500/[0.02]",
    blue: "border-blue-500/20 bg-blue-500/[0.02]"
  };

  const iconColors = {
    default: "text-slate-500 bg-white/5 border-white/10",
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    blue: "text-blue-400 bg-blue-500/10 border-blue-500/20"
  };

  return (
    <div className={`border rounded-2xl p-5 flex flex-col justify-between transition-all hover:bg-white/[0.03] shadow-xl ${variantStyles[variant] || variantStyles.default}`}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">
            {title}
          </p>
          <h3 className="text-white font-mono font-black text-xl sm:text-2xl tracking-tighter truncate italic tabular-nums">
            {value}
          </h3>
        </div>
        
        {Icon && (
          <div className={`p-2 rounded-xl border shrink-0 ${iconColors[variant] || iconColors.default}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      {subtext && (
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight truncate border-t border-white/5 pt-2 mt-1">
          {subtext}
        </div>
      )}
    </div>
  );
};

export default StakingStatCard;