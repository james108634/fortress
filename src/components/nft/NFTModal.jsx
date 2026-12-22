/**
 * THE FORTRESS - COMPONENT: NFTModal.jsx
 * Location: src/components/nft/NFTModal.jsx
 * Logic: Asset detail modal with interactive buy orders and bid broadcasts.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: Purged all explicit TypeScript typings for direct target environment parsing.
 */

import { useState, useEffect } from "react";
import { X, Star, Tag, ExternalLink, Gavel, ShoppingCart, Loader2, Copy, ShieldCheck } from "lucide-react";

const RARITY_COLORS = {
  Legendary: "text-amber-400 bg-amber-400/10 border-amber-400/30",
  Epic:      "text-purple-400 bg-purple-400/10 border-purple-400/30",
  Rare:      "text-blue-400 bg-blue-400/10 border-blue-400/30",
  Uncommon:  "text-green-400 bg-green-400/10 border-green-400/30",
  Common:    "text-slate-400 bg-slate-400/10 border-slate-400/30",
};

export default function NFTModal({ nft, onClose }) {
  const [mode, setMode] = useState("buy");
  const [bidAmount, setBidAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Stop background scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const rarityClass = RARITY_COLORS[nft.rarity] ?? RARITY_COLORS.Common;
  const currency = nft.currency || "XLM";

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleAction = async () => {
    setLoading(true);
    // PRODUCTION NOTE: Simulation of Soroban Contract Invocation (Mainnet September 2015)
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    
    const msg = mode === "buy" 
      ? `Finalizing Buy Order for ${nft.name}. Price: ${nft.floorPrice} ${currency}.` 
      : `Broadcasting Bid for ${nft.name}. Amount: ${bidAmount} ${currency}.`;
    
    alert(`[Stellar Mainnet Simulation]\n${msg}\n\nSign the XDR in your connected wallet.`);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md" onClick={onClose}>
      <div
        className="bg-[#0e0e16] border border-white/10 rounded-3xl overflow-hidden w-full max-w-4xl max-h-[95vh] flex flex-col sm:flex-row shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Image Section */}
        <div className="relative w-full sm:w-1/2 aspect-square sm:aspect-auto bg-black flex items-center justify-center overflow-hidden">
          <img src={nft.image} alt={nft.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          
          <div className={`absolute top-4 left-4 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border backdrop-blur-md ${rarityClass}`}>
            {nft.rarity}
          </div>
          
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg px-2.5 py-1">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="text-sm text-white font-black font-mono">{nft.rarityScore}</span>
          </div>
        </div>

        {/* Right: Details Section */}
        <div className="w-full sm:w-1/2 flex flex-col h-full overflow-hidden">
          <div className="p-6 overflow-y-auto no-scrollbar flex-1 space-y-6">
            
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-2xl font-black text-white tracking-tighter truncate uppercase">{nft.name}</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-amber-500 font-mono text-[10px] font-bold px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded">
                    {nft.asset}
                  </span>
                  <button onClick={() => handleCopy(nft.issuer)} className="text-slate-600 hover:text-white transition-colors flex items-center gap-1 group">
                    <Copy className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-widest group-hover:underline">Issuer</span>
                  </button>
                  {copied && <span className="text-[10px] text-emerald-400 font-bold uppercase">Copied</span>}
                </div>
              </div>
              <button onClick={onClose} className="bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white p-2 rounded-xl transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Price Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">List Price</p>
                <p className="text-white font-black text-lg font-mono">
                  {nft.listed ? nft.floorPrice.toLocaleString() : "—"} <span className="text-xs text-slate-400 font-bold">{currency}</span>
                </p>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Last Sale</p>
                <p className="text-slate-300 font-black text-lg font-mono">
                  {nft.lastSale.toLocaleString()} <span className="text-xs text-slate-500 font-bold">{currency}</span>
                </p>
              </div>
            </div>

            {/* Attributes Grid */}
            <div className="space-y-3">
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-1">Sentinel Core Attributes</p>
              <div className="grid grid-cols-2 gap-2">
                {nft.attributes?.map((attr) => (
                  <div key={attr.trait} className="bg-white/[0.02] border border-white/5 rounded-xl px-3 py-2.5">
                    <p className="text-[9px] text-slate-600 uppercase font-bold tracking-tighter">{attr.trait}</p>
                    <p className="text-slate-200 text-xs font-black truncate">{attr.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Buy/Bid Interface */}
            {nft.listed ? (
              <div className="space-y-4 bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
                <div className="flex bg-black/40 p-1 rounded-xl">
                  {["buy", "bid"].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                        mode === m ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20" : "text-slate-500 hover:text-white"
                      }`}
                    >
                      {m === "buy" ? "Buy Now" : "Place Bid"}
                    </button>
                  ))}
                </div>

                {mode === "bid" && (
                  <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus-within:border-amber-500/50 transition-colors">
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={`Enter bid (${currency})...`}
                      className="flex-1 bg-transparent text-white text-sm font-mono outline-none placeholder-slate-700"
                    />
                  </div>
                )}

                <button
                  onClick={handleAction}
                  disabled={loading || (mode === "bid" && !bidAmount)}
                  className="w-full flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 disabled:grayscale text-black font-black py-4 rounded-xl text-sm transition-all shadow-xl active:scale-[0.98] uppercase tracking-tighter"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : mode === "buy" ? (
                    <ShoppingCart className="w-5 h-5" />
                  ) : (
                    <Gavel className="w-5 h-5" />
                  )}
                  <span>{loading ? "Preparing Ledger..." : mode === "buy" ? `Acquire for ${nft.floorPrice} ${currency}` : `Confirm Bid`}</span>
                </button>
              </div>
            ) : (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Not available for sale</p>
                </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 bg-black/40 border-t border-white/5 flex flex-col gap-3">
             <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-600 font-bold uppercase">Contract Node</span>
                <span className="text-emerald-500 font-mono font-bold">STLR-MAIN-2015</span>
             </div>
             <a
              href={`https://stellar.expert/explorer/public/asset/${nft.asset}-${nft.issuer}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 text-[10px] font-black uppercase text-slate-500 hover:text-amber-400 transition-colors tracking-widest"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Explorer Verification
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}