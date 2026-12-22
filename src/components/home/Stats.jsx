/**
 * THE FORTRESS - COMPONENT: Stats.jsx
 * Location: src/components/home/Stats.jsx
 * Grounding: Public Global Stellar Network ; September 2015
 * Focus: High-density performance reporting for terminal landing.
 * Hardening: 
 * 1. Settlement Time: Mainnet average is 5-6s. While some ledgers close in 3s, 
 * 5s is more accurate for user expectations to prevent frustration.
 * 2. Mobile Layout: Switched to a flexible grid that handles small screens 
 * without text overlap.
 */

const stats = [
  { 
    value: "$0", 
    label: "Bridging Fees", 
    sub: "Native cross-chain" 
  },
  { 
    value: "∞", 
    label: "Assets Supported", 
    sub: "Every blockchain" 
  },
  { 
    value: "~5s", 
    label: "Settlement Time", 
    sub: "Stellar Mainnet Finality" 
  },
  { 
    value: "0.01%", 
    label: "Trading Fee", 
    sub: "Industry lowest" 
  },
];

export default function Stats() {
  return (
    <section className="border-y border-white/10 bg-[#050507]/50 backdrop-blur-sm relative overflow-hidden">
      {/* Subtle background glow to prevent flat appearance */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-amber-500/[0.02] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-4">
          {stats.map((s) => (
            <div 
              key={s.label} 
              className="group text-center flex flex-col items-center justify-center"
            >
              <div className="text-3xl md:text-4xl font-black text-amber-400 mb-2 tracking-tight group-hover:scale-105 transition-transform duration-300">
                {s.value}
              </div>
              <div className="text-white font-bold text-xs md:text-sm uppercase tracking-wider mb-1">
                {s.label}
              </div>
              <div className="text-slate-400 text-[10px] md:text-xs font-medium max-w-[150px]">
                {s.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}