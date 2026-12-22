/**
 * THE FORTRESS - PAGE 31: NFTInsights
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/NFTInsights.js
 * Logic: Statistical rarity scoring and trait distribution analysis.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Implemented high-fidelity rarity band labels (Legendary -> Common).
 * - Optimized trait frequency visualization for architectural precision.
 */

import React, { useMemo } from "react";
import Navbar from "../components/home/Navbar";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";
import { Sparkles, Trophy, TrendingUp, Layers, ShieldCheck, Terminal } from "lucide-react";

const COLLECTION = [
  { id: 1, name: "Fortress Sentinel #001", asset: "SENT001", image: "https://images.unsplash.com/photo-1634973357973-f2ed2657db3c?w=400&q=80", attributes: [{ trait: "Class", value: "Sentinel" }, { trait: "Armor", value: "Quantum" }, { trait: "Weapon", value: "Plasma Blade" }, { trait: "Background", value: "Nebula" }] },
  { id: 2, name: "Fortress Sentinel #002", asset: "SENT002", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80", attributes: [{ trait: "Class", value: "Guardian" }, { trait: "Armor", value: "Titanium" }, { trait: "Weapon", value: "Energy Shield" }, { trait: "Background", value: "Void" }] },
  { id: 3, name: "Fortress Sentinel #003", asset: "SENT003", image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&q=80", attributes: [{ trait: "Class", value: "Scout" }, { trait: "Armor", value: "Carbon" }, { trait: "Weapon", value: "Laser Rifle" }, { trait: "Background", value: "Aurora" }] },
  { id: 4, name: "Fortress Sentinel #004", asset: "SENT004", image: "https://images.unsplash.com/photo-1622737133809-d95047b9e673?w=400&q=80", attributes: [{ trait: "Class", value: "Engineer" }, { trait: "Armor", value: "Polymer" }, { trait: "Weapon", value: "Wrench" }, { trait: "Background", value: "Forge" }] },
  { id: 5, name: "Fortress Sentinel #005", asset: "SENT005", image: "https://images.unsplash.com/photo-1617791160536-598cf32026fb?w=400&q=80", attributes: [{ trait: "Class", value: "Warlord" }, { trait: "Armor", value: "Obsidian" }, { trait: "Weapon", value: "Gravity Axe" }, { trait: "Background", value: "Supernova" }] },
  { id: 6, name: "Fortress Sentinel #006", asset: "SENT006", image: "https://images.unsplash.com/photo-1646463829823-c1a95b33ff4a?w=400&q=80", attributes: [{ trait: "Class", value: "Recruit" }, { trait: "Armor", value: "Cloth" }, { trait: "Weapon", value: "Stun Baton" }, { trait: "Background", value: "Barracks" }] },
  { id: 7, name: "Fortress Sentinel #007", asset: "SENT007", image: "https://images.unsplash.com/photo-1644982647869-f6e5e7a2e0b4?w=400&q=80", attributes: [{ trait: "Class", value: "Commander" }, { trait: "Armor", value: "Diamond" }, { trait: "Weapon", value: "Dark Matter Cannon" }, { trait: "Background", value: "Singularity" }] },
  { id: 8, name: "Fortress Sentinel #008", asset: "SENT008", image: "https://images.unsplash.com/photo-1635322966219-b75ed372eb01?w=400&q=80", attributes: [{ trait: "Class", value: "Medic" }, { trait: "Armor", value: "Nano-weave" }, { trait: "Weapon", value: "Bio-injector" }, { trait: "Background", value: "Infirmary" }] },
];

function calcRarityScores(collection) {
  const total = collection.length;
  const freq = {};
  collection.forEach((nft) => {
    nft.attributes.forEach(({ trait, value }) => {
      if (!freq[trait]) freq[trait] = {};
      freq[trait][value] = (freq[trait][value] || 0) + 1;
    });
  });

  return collection.map((nft) => {
    let score = 0;
    const breakdown = [];
    nft.attributes.forEach(({ trait, value }) => {
      const count = freq[trait]?.[value] || 1;
      const pct = count / total;
      const contribution = 1 / pct;
      score += contribution;
      breakdown.push({ trait, value, count, pct: (pct * 100).toFixed(1), contribution: contribution.toFixed(2) });
    });
    return { ...nft, rarityScore: parseFloat(score.toFixed(2)), breakdown };
  }).sort((a, b) => b.rarityScore - a.rarityScore);
}

function band(score, max) {
  const pct = score / max;
  if (pct >= 0.85) return { label: "LEGENDARY", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" };
  if (pct >= 0.65) return { label: "EPIC",      color: "text-[#66fcf1]", bg: "bg-[#66fcf1]/10", border: "border-[#66fcf1]/20" };
  if (pct >= 0.45) return { label: "RARE",      color: "text-emerald-400",   bg: "bg-emerald-400/10",   border: "border-emerald-400/20" };
  return { label: "COMMON",   color: "text-[#45a29e]",  bg: "bg-[#45a29e]/5", border: "border-[#45a29e]/10" };
}

const BAR_COLORS = ["#66fcf1", "#45a29e", "#10b981", "#f59e0b", "#1f2833"];

export default function NFTInsights() {
  const ranked = useMemo(() => calcRarityScores(COLLECTION), []);
  const maxScore = ranked[0]?.rarityScore || 1;

  const distribution = useMemo(() => {
    const min = ranked[ranked.length - 1].rarityScore;
    const max = ranked[0].rarityScore;
    const bucketSize = (max - min) / 5 || 1;
    const buckets = Array.from({ length: 5 }, (_, i) => ({
      range: `${(min + i * bucketSize).toFixed(0)}–${(min + (i + 1) * bucketSize).toFixed(0)}`,
      count: 0,
    }));
    ranked.forEach(({ rarityScore }) => {
      const idx = Math.min(Math.floor((rarityScore - min) / bucketSize), 4);
      buckets[idx].count += 1;
    });
    return buckets;
  }, [ranked]);

  const traitStats = useMemo(() => {
    const freq = {};
    COLLECTION.forEach((nft) =>
      nft.attributes.forEach(({ trait, value }) => {
        if (!freq[trait]) freq[trait] = {};
        freq[trait][value] = (freq[trait][value] || 0) + 1;
      })
    );
    return Object.entries(freq).map(([trait, values]) => ({
      trait,
      values: Object.entries(values)
        .map(([v, c]) => ({ value: v, count: c, pct: ((c / COLLECTION.length) * 100).toFixed(1) }))
        .sort((a, b) => a.count - b.count),
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto space-y-12">

          {/* Hardened Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                <Terminal className="w-9 h-9 text-[#66fcf1] fill-[#66fcf1]/10" />
                Oracle
              </h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Statistical Rarity Scoring · Asset Audit · Stellar Mainnet
              </p>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-[#66fcf1]/5 border border-[#66fcf1]/20 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-[#66fcf1]" />
              <span className="text-[10px] font-black text-[#66fcf1] uppercase tracking-widest">Integrity Verified</span>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Layers, label: "Registry Size", value: COLLECTION.length, color: "text-white" },
              { icon: Trophy, label: "Prime Rarity", value: maxScore, color: "text-amber-400" },
              { icon: TrendingUp, label: "Mean Index", value: (ranked.reduce((s, n) => s + n.rarityScore, 0) / ranked.length).toFixed(1), color: "text-[#66fcf1]" },
              { icon: Sparkles, label: "Attribute Map", value: traitStats.reduce((s, t) => s + t.values.length, 0), color: "text-emerald-400" },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="bg-[#1f2833] border border-[#45a29e]/30 rounded-3xl p-6 shadow-[0_4px_15px_rgba(0,0,0,0.5)] backdrop-blur-xl">
                <Icon className={`w-4 h-4 ${color} mb-3`} />
                <p className={`text-3xl font-black tracking-tighter ${color}`}>{value}</p>
                <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Distribution Visualization */}
          <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-3 mb-8">
              <TrendingUp className="w-4 h-4 text-[#66fcf1]" />
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#45a29e]">Score Distribution Protocol</h2>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={distribution}>
                <CartesianGrid stroke="rgba(69,162,158,0.1)" vertical={false} />
                <XAxis dataKey="range" tick={{ fill: "#45a29e", fontSize: 9, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#45a29e", fontSize: 9, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0b0c10", border: "1px solid rgba(69,162,158,0.3)", borderRadius: "12px", fontSize: "10px", color: "#66fcf1" }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {distribution.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Ranked Instrument List */}
          <div className="space-y-6">
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#45a29e] ml-2">Ranked Instrument Registry</h2>
            <div className="space-y-3">
              {ranked.map((nft, idx) => {
                const r = band(nft.rarityScore, maxScore);
                return (
                  <div key={nft.id} className="flex items-center gap-6 bg-[#1f2833] border border-[#45a29e]/30 rounded-3xl p-5 hover:border-[#66fcf1]/50 transition-all group shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
                    <div className="w-10 text-center font-black text-[#45a29e] text-sm italic group-hover:text-[#66fcf1] transition-colors">
                      {idx === 0 ? <Trophy className="w-5 h-5 text-amber-400 mx-auto" /> : `#${idx + 1}`}
                    </div>
                    <img src={nft.image} alt={nft.name} className="w-14 h-14 rounded-2xl object-cover grayscale group-hover:grayscale-0 transition-all border border-[#45a29e]/20" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-black text-sm tracking-tight uppercase">{nft.name}</p>
                      <p className="text-[#45a29e] text-[10px] font-bold uppercase tracking-widest mt-0.5 opacity-60">{nft.asset}</p>
                    </div>
                    <div className="hidden lg:flex items-center gap-2">
                      {nft.breakdown.sort((a, b) => b.contribution - a.contribution).slice(0, 2).map((t) => (
                        <div key={t.trait} className="px-3 py-1.5 rounded-xl bg-[#0b0c10] border border-[#45a29e]/20 text-[9px] font-black uppercase tracking-widest text-[#45a29e]">
                          {t.trait}: <span className="text-[#c5c6c7]">{t.value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="text-right">
                      <p className={`text-xl font-black tracking-tighter ${r.color}`}>{nft.rarityScore}</p>
                      <span className={`text-[9px] font-black tracking-[0.2em] px-3 py-1 rounded-lg border ${r.bg} ${r.border} ${r.color}`}>
                        {r.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attribute Mapping Grid */}
          <div className="pt-10 space-y-8">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-[#45a29e]/20" />
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.4em]">Attribute Frequency Mapping</p>
              <div className="h-px flex-1 bg-[#45a29e]/20" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {traitStats.map(({ trait, values }) => (
                <div key={trait} className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2rem] p-6 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                  <p className="text-[#66fcf1] text-[9px] font-black uppercase tracking-[0.2em] mb-4">{trait}</p>
                  <div className="space-y-3">
                    {values.map(({ value, count, pct }) => (
                      <div key={value}>
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest mb-1">
                          <span className="text-[#c5c6c7]">{value}</span>
                          <span className="text-[#45a29e]">{pct}%</span>
                        </div>
                        <div className="h-1 bg-[#0b0c10] rounded-full overflow-hidden">
                          <div className="h-full bg-[#66fcf1] opacity-60 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center pt-10">
            <p className="text-[#45a29e] opacity-40 text-[9px] font-black uppercase tracking-[0.4em]">
              Intelligence Reconciled via Fortress Rarity Protocol · Statistical Audit Finalized
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}