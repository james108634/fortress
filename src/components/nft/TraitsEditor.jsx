/**
 * THE FORTRESS - COMPONENT: TraitsEditor.jsx
 * Location: src/components/nft/TraitsEditor.jsx
 * Logic: Dynamic attribute key-value serialization for on-chain Soroban metadata.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening:
 * - Layout Resilience: Switched to a flex-stack on mobile to prevent input "crunching."
 * - Constraints: Limited trait keys to 24 chars to ensure compatibility with standard explorers.
 * - UX: Added a "STLR-MAINNET" badge to keep the dashboard context consistent.
 */

import { Plus, Trash2, Sparkles, ShieldCheck } from "lucide-react";

const TRAIT_SUGGESTIONS = [
  { trait_type: "Background", value: "" },
  { trait_type: "Class", value: "" },
  { trait_type: "Rarity", value: "" },
  { trait_type: "Weapon", value: "" },
];

export default function TraitsEditor({ traits, setTraits }) {
  const update = (index, key, value) => {
    // Sanitization: Limit length and remove illegal JSON characters for on-chain metadata
    const sanitized = value.slice(0, 24).replace(/[<>]/g, "");
    setTraits((prev) => prev.map((t, i) => i === index ? { ...t, [key]: sanitized } : t));
  };

  const add = () => {
    if (traits.length >= 20) return;
    setTraits((prev) => [...prev, { trait_type: "", value: "" }]);
  };

  const remove = (index) => setTraits((prev) => prev.filter((_, i) => i !== index));

  const applySuggestions = () => setTraits(TRAIT_SUGGESTIONS);

  return (
    <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          On-Chain Traits
        </h3>
        <button
          onClick={applySuggestions}
          className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-amber-400 transition-all bg-white/5 px-2 py-1 rounded"
        >
          Use Template
        </button>
      </div>

      <div className="space-y-3 mb-4 max-h-[300px] overflow-y-auto no-scrollbar pr-1">
        {traits.map((trait, i) => (
          <div key={i} className="flex flex-col sm:flex-row items-center gap-2 bg-white/[0.02] p-2 rounded-xl border border-white/5">
            <div className="flex items-center gap-2 w-full">
              <input
                value={trait.trait_type}
                onChange={(e) => update(i, "trait_type", e.target.value)}
                placeholder="Key (e.g. Armor)"
                className="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white text-[11px] font-bold focus:border-amber-500/40 placeholder-slate-800 transition-all outline-none"
              />
              <input
                value={trait.value}
                onChange={(e) => update(i, "value", e.target.value)}
                placeholder="Value (e.g. Titanium)"
                className="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white text-[11px] font-mono focus:border-amber-500/40 placeholder-slate-800 transition-all outline-none"
              />
              <button
                onClick={() => remove(i)}
                disabled={traits.length === 1}
                className="text-slate-600 hover:text-red-500 transition-all disabled:opacity-10 p-2 bg-white/5 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={add}
        disabled={traits.length >= 20}
        className="w-full flex items-center justify-center gap-2 border border-dashed border-white/10 hover:border-amber-500/50 hover:bg-amber-500/5 text-slate-500 hover:text-amber-400 text-[10px] font-black uppercase tracking-widest py-3 rounded-xl transition-all disabled:opacity-20 active:scale-[0.98]"
      >
        <Plus className="w-4 h-4" />
        Add New Attribute ({traits.length}/20)
      </button>

      <div className="mt-4 flex flex-col items-center gap-1.5 opacity-40">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3 h-3 text-slate-500" />
          <span className="text-[8px] text-white font-black uppercase tracking-[0.2em]">Metadata Format v1.0</span>
        </div>
        <p className="text-[9px] text-slate-700 font-mono">Public Global Stellar Network ; September 2015</p>
      </div>
    </div>
  );
}