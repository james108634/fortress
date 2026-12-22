/**
 * THE FORTRESS - COMPONENT: NFTCard.jsx
 * Location: src/components/nft/NFTCard.jsx
 * Logic: Dual-view card displaying metadata, rarity scales, and market statuses.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript typings for direct target environment parsing.
 */

import { Tag, Star, ShieldCheck } from "lucide-react";

const RARITY_COLORS = {
  Legendary: "text-amber-400 bg-amber-400/10 border-amber-400/30 shadow-[0_0_10px_rgba(251,191,36,0.1)]",
  Epic:      "text-purple-400 bg-purple-400/10 border-purple-400/30",
  Rare:      "text-blue-400 bg-blue-400/10 border-blue-400/30",
  Uncommon:  "text-green-400 bg-green-400/10 border-green-400/30",
  Common:    "text-slate-400 bg-slate-400/10 border-slate-400/30",
};

export default function NFTCard({ nft, view, onClick }) {
  const rarityClass = RARITY_COLORS[nft.rarity] ?? RARITY_COLORS.Common;
  
  // PRODUCTION HARDENING: Price formatting helper
  const fmtPrice = (price, currency = "XLM") => {
    if (!price) return "—";
    return `${parseFloat(price).toLocaleString()} ${currency}`;
  };

  // LIST VIEW: Optimized for mobile vertical stacking
  if (view === "list") {
    return (
      <div
        onClick={onClick}
        className="flex items-center gap-3 sm:gap-4 bg-[#0e0e16]/80 backdrop-blur-md border border-white/10 hover:border-amber-500/30 rounded-2xl p-3 cursor-pointer transition-all group overflow-hidden"
      >
        <img src={nft.image} alt={nft.name} className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover flex-shrink-0 border border-white/5" />
        <div className="flex-1 min-w-0">
          <div className="text-white font-black text-sm truncate tracking-tight">{nft.name}</div>
          <div className="flex items-center gap-2 mt-1 overflow-hidden">
            <span className={`text-[10px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded-md border ${rarityClass}`}>
              {nft.rarity}
            </span>
            <span className="text-slate-600 text-[10px] font-bold uppercase truncate">Score</span>
          </div>
        </div>
        <div className="text-right flex-shrink-0 pl-2">
          <div className="text-white font-black text-sm">{nft.listed ? fmtPrice(nft.floorPrice, nft.currency) : "—"}</div>
          <div className="text-slate-600 text-[10px] uppercase font-bold tracking-widest mt-1">
            {nft.listed ? "Listed" : "Unlisted"}
          </div>
        </div>
      </div>
    );
  }

  // GRID VIEW: Production Card
  return (
    <div
      onClick={onClick}
      className="bg-[#0e0e16]/90 backdrop-blur-xl border border-white/10 hover:border-amber-500/40 rounded-2xl overflow-hidden cursor-pointer transition-all group hover:shadow-2xl hover:shadow-amber-500/5 flex flex-col"
    >
      <div className="relative aspect-square overflow-hidden bg-white/5">
        <img
          src={nft.image}
          alt={nft.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        
        {/* Verification Overlay */}
        {nft.isVerified && (
          <div className="absolute top-2 left-2 z-10">
            <div className="bg-amber-400/20 backdrop-blur-md p-1.5 rounded-lg border border-amber-400/30">
              <ShieldCheck className="w-3 h-3 text-amber-400 shadow-sm" />
            </div>
          </div>
        )}

        {/* Rarity & Score Badges */}
        <div className="absolute inset-x-2 top-2 flex justify-between items-start pointer-events-none">
          <div className={`mt-8 sm:mt-0 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border ${rarityClass} backdrop-blur-md`}>
            {nft.rarity}
          </div>
          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md rounded-lg px-2 py-1 border border-white/5">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="text-[11px] text-white font-black font-mono">{nft.rarityScore}</span>
          </div>
        </div>

        {/* Listed Status */}
        {nft.listed && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-emerald-500/20 border border-emerald-500/40 backdrop-blur-md rounded-lg px-2 py-1">
            <Tag className="w-2.5 h-2.5 text-emerald-400" />
            <span className="text-[9px] text-emerald-400 font-black uppercase tracking-widest">Active Listing</span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="text-white font-black text-sm truncate uppercase tracking-tight">{nft.name}</div>
        
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
          <div className="min-w-0">
            <div className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-0.5">Floor</div>
            <div className="text-white font-black text-xs sm:text-sm truncate font-mono">
              {nft.listed ? fmtPrice(nft.floorPrice, nft.currency) : "—"}
            </div>
          </div>
          <div className="text-right min-w-0 border-l border-white/5 pl-2">
            <div className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-0.5">Last Sale</div>
            <div className="text-slate-400 text-xs sm:text-sm font-black font-mono truncate">
              {fmtPrice(nft.lastSale, nft.currency)}
            </div>
          </div>
        </div>
      </div>
      
      {/* Network Identifier */}
      <div className="px-4 pb-3">
        <div className="text-[8px] text-slate-700 font-mono text-center uppercase tracking-[0.2em] pt-2 border-t border-white/[0.02]">
          September 2015 Public Network
        </div>
      </div>
    </div>
  );
}