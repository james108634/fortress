/**
 * THE FORTRESS - COMPONENT: MintForm.jsx
 * Location: src/components/nft/MintForm.jsx
 * Logic: Alphanumeric asset code validation and mint configuration mapping.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - Asset Code Validation: Stellar requires Alphanumeric codes. 
 *   Standard is 4 chars (Alpha4) or up to 12 (Alpha12).
 * - Mobile Layout: Condensed padding and font sizes to prevent window cut-off.
 * - Immutable Hint: Reminds users that on Mainnet, these fields are permanent.
 */

import { FileText, ShieldAlert } from "lucide-react";

const ROYALTY_OPTIONS = ["0", "2.5", "5", "7.5", "10"];

export default function MintForm({ meta, setMeta }) {
  const set = (key) => (e) => setMeta((prev) => ({ ...prev, [key]: e.target.value }));

  // PRODUCTION HARDENING: Strict Stellar Asset Code Sanitization
  const handleAssetCode = (e) => {
    const val = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "") // Alphanumeric only
      .slice(0, 12);
    setMeta((prev) => ({ ...prev, assetCode: val }));
  };

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-400" />
          On-Chain Metadata
        </h3>
        <span className="text-[9px] text-slate-500 font-mono">STLR-MAINNET</span>
      </div>

      <div className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
            NFT Name <span className="text-amber-500">*</span>
          </label>
          <input
            value={meta.name}
            onChange={set("name")}
            placeholder="e.g. Fortress Sentinel #001"
            maxLength={50}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-medium focus:border-amber-500/50 outline-none transition-all placeholder-slate-700"
          />
          <div className="flex justify-between items-center px-1">
            <span className="text-[9px] text-slate-600 italic">Visible in wallet explorers</span>
            <span className="text-[10px] font-mono text-slate-700">{meta.name.length}/50</span>
          </div>
        </div>

        {/* Asset Code */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
            Stellar Asset Code <span className="text-amber-500">*</span>
          </label>
          <input
            value={meta.assetCode}
            onChange={handleAssetCode}
            placeholder="SENTINEL"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-amber-400 text-sm font-black font-mono focus:border-amber-500/50 outline-none transition-all placeholder-slate-800"
          />
          <p className="text-[10px] text-slate-600 px-1 leading-tight font-medium">
            1–12 characters. This is the <span className="text-slate-400">permanent</span> identifier on the September 2015 Public Ledger.
          </p>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Description</label>
          <textarea
            value={meta.description}
            onChange={set("description")}
            placeholder="Describe the utility or rarity of this asset..."
            rows={2}
            maxLength={500}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-amber-500/50 outline-none transition-all placeholder-slate-700 resize-none leading-relaxed"
          />
          <div className="text-right text-[10px] font-mono text-slate-700 px-1">{meta.description.length}/500</div>
        </div>

        {/* Royalty */}
        <div className="space-y-2.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Creator Royalty</label>
          <div className="grid grid-cols-5 gap-2">
            {ROYALTY_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setMeta((prev) => ({ ...prev, royalty: r }))}
                className={`py-2 text-[10px] font-black rounded-lg border transition-all ${
                  meta.royalty === r
                    ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/10"
                    : "border-white/5 bg-white/5 text-slate-500 hover:text-white hover:border-white/20"
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
        <p className="text-[9px] text-amber-200/60 leading-tight uppercase font-bold">
          Verification: Ensure metadata is correct. Asset creation is irreversible on the Stellar Mainnet.
        </p>
      </div>
    </div>
  );
}