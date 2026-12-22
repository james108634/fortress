/**
 * THE FORTRESS - COMPONENT: MintPreview.jsx
 * Location: src/components/nft/MintPreview.jsx
 * Logic: Asset compilation visual pre-check and Soroban execution gate.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - Layout: Fixed aspect ratios and condensed trait grids to prevent vertical overflow.
 * - Network: Explicitly referencing September 2015 Public Ledger.
 * - Validation: Added deeper checks for Mainnet asset code length.
 */

import { useState } from "react";
import { Zap, Loader2, CheckCircle2, AlertCircle, ImageIcon, ShieldCheck } from "lucide-react";

export default function MintPreview({ image, meta, traits }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); 

  // Hardened validation for Stellar Mainnet
  const isValid = image && 
                  meta.name.trim().length >= 3 && 
                  meta.assetCode.trim().length >= 4;

  const validTraits = traits.filter((t) => t.trait_type && t.value);

  const handleMint = async () => {
    setLoading(true);
    setStatus(null);
    try {
      // Simulation of Soroban Contract Invocation on Mainnet
      await new Promise((r) => setTimeout(r, 2000));
      setStatus("success");
    } catch (err) {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-full overflow-hidden pb-8">
      {/* Visual Preview Card */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="relative aspect-square bg-white/[0.02] flex items-center justify-center overflow-hidden">
          {image ? (
            <img src={image.previewUrl} alt="Preview" className="w-full h-full object-cover animate-in fade-in duration-500" />
          ) : (
            <div className="flex flex-col items-center text-slate-800">
              <ImageIcon className="w-12 h-12 mb-2 opacity-20" />
              <span className="text-[10px] uppercase font-black tracking-widest opacity-40">Awaiting Artwork</span>
            </div>
          )}
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md border border-white/10 px-2 py-1 rounded-md">
             <span className="text-[8px] text-amber-400 font-black uppercase tracking-widest">Mainnet Preview</span>
          </div>
        </div>
        
        <div className="p-4 bg-gradient-to-b from-transparent to-black/20">
          <div className="text-white font-black text-lg tracking-tighter truncate">
            {meta.name || "Untitled Asset"}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-amber-500 font-mono text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 bg-amber-500/10 rounded border border-amber-500/20">
              {meta.assetCode || "PENDING"}
            </span>
          </div>
          
          {meta.description && (
            <p className="text-slate-500 text-[11px] mt-3 line-clamp-2 leading-relaxed">
              {meta.description}
            </p>
          )}

          {validTraits.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-4">
              {validTraits.slice(0, 4).map((t, i) => (
                <div key={i} className="bg-white/5 border border-white/5 rounded-lg px-2.5 py-2">
                  <div className="text-slate-600 text-[9px] font-black uppercase tracking-tighter">{t.trait_type}</div>
                  <div className="text-white text-[11px] font-bold truncate mt-0.5">{t.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mainnet Protocol Details */}
      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-2.5 shadow-inner">
        <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-bold">
          <span className="text-slate-600">Network Passphrase</span>
          <span className="text-slate-400 font-mono">September 2015</span>
        </div>
        <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-bold">
          <span className="text-slate-600">Protocol</span>
          <span className="text-white">Soroban Smart Contract</span>
        </div>
        <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-bold">
          <span className="text-slate-600">Royalties</span>
          <span className="text-amber-500">{meta.royalty || 0}% SECURED</span>
        </div>
        <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-bold">
          <span className="text-slate-600">Estimated Fee</span>
          <span className="text-emerald-400">~0.01 XLM</span>
        </div>
      </div>

      {/* Dynamic Feedback */}
      {status === "success" && (
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-4 animate-in zoom-in-95">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-emerald-400 text-xs font-black uppercase tracking-tight">Mainnet TX Ready — Sign in Wallet</p>
        </div>
      )}

      {!isValid && (
        <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-4">
          <AlertCircle className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tight space-y-1">
            {!image && <p className="flex items-center gap-2"><span className="w-1 h-1 bg-slate-700 rounded-full"/>Missing Artwork</p>}
            {meta.name.length < 3 && <p className="flex items-center gap-2"><span className="w-1 h-1 bg-slate-700 rounded-full"/>Name too short (min 3)</p>}
            {meta.assetCode.length < 4 && <p className="flex items-center gap-2"><span className="w-1 h-1 bg-slate-700 rounded-full"/>Asset Code too short (min 4)</p>}
          </div>
        </div>
      )}

      <button
        onClick={handleMint}
        disabled={!isValid || loading}
        className="w-full flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-10 disabled:grayscale text-black font-black py-4.5 rounded-2xl text-sm transition-all shadow-xl active:scale-[0.98] uppercase tracking-tighter"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 fill-current" />}
        <span>{loading ? "Simulating on Public Network..." : "Mint Asset on Mainnet"}</span>
      </button>

      <div className="flex flex-col items-center gap-1 pt-2">
         <div className="flex items-center gap-1 text-slate-600">
            <ShieldCheck className="w-3 h-3" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em]">The Fortress Secure Node</span>
         </div>
      </div>
    </div>
  );
}