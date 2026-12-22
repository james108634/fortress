/**
 * THE FORTRESS: NFT Gallery
 * ARCHITECT: James Lambert
 * Location: src/components/nft/NFTGallery.jsx
 * Logic: Stellar Mainnet (September 2015) NFT Marketplace interface.
 * Hardening: Purged all explicit TypeScript interfaces for smooth native runtime deployment.
 */

import { useState, useMemo } from "react";
import { Search, Grid3X3, LayoutList } from "lucide-react";

const COLLECTION = [
  { id: 1, name: "Fortress Sentinel #001", asset: "SENT001", currency: "XLM", issuer: "GANR2...AIO", image: "https://images.unsplash.com/photo-1634973357973-f2ed2657db3c?w=400&q=80", rarity: "Legendary", rarityScore: 98.4, floorPrice: 4500, lastSale: 4200, isVerified: true, listed: true },
  { id: 2, name: "Fortress Sentinel #002", asset: "SENT002", currency: "XLM", issuer: "GANR2...AIO", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80", rarity: "Epic", rarityScore: 87.2, floorPrice: 2800, lastSale: 2650, isVerified: true, listed: true },
];

const SORT_OPTIONS = ["Rarity Score", "Price: Low→High", "Price: High→Low", "Last Sale"];
const RARITIES = ["All", "Legendary", "Epic", "Rare", "Uncommon", "Common"];

export default function NFTGallery() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Rarity Score");
  const [rarity, setRarity] = useState("All");
  const [listedOnly, setListedOnly] = useState(false);
  const [view, setView] = useState("grid");

  const filtered = useMemo(() => {
    let list = [...COLLECTION];
    if (search) list = list.filter((n) => n.name.toLowerCase().includes(search.toLowerCase()) || n.asset.toLowerCase().includes(search.toLowerCase()));
    if (rarity !== "All") list = list.filter((n) => n.rarity === rarity);
    if (listedOnly) list = list.filter((n) => n.listed);
    
    list.sort((a, b) => {
      if (sort === "Rarity Score") return b.rarityScore - a.rarityScore;
      if (sort === "Price: Low→High") return a.floorPrice - b.floorPrice;
      if (sort === "Price: High→Low") return b.floorPrice - a.floorPrice;
      if (sort === "Last Sale") return b.lastSale - a.lastSale;
      return 0;
    });
    return list;
  }, [search, sort, rarity, listedOnly]);

  const stats = useMemo(() => {
    const listed = COLLECTION.filter(n => n.listed);
    return {
      floor: listed.length ? Math.min(...listed.map(n => n.floorPrice)) : 0,
      vol: COLLECTION.reduce((s, n) => s + n.lastSale, 0),
      count: COLLECTION.length,
      listedCount: listed.length
    };
  }, []);

  return (
    <div className="space-y-6 max-w-full overflow-hidden pb-20 p-4 bg-black min-h-screen">
      
      {/* Collection Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Floor Price", value: `${stats.floor.toLocaleString()} XLM` },
          { label: "Total Volume", value: `${(stats.vol / 1000).toFixed(1)}K XLM` },
          { label: "Collection", value: stats.count },
          { label: "Market Active", value: stats.listedCount },
        ].map((s) => (
          <div key={s.label} className="bg-[#0e0e16]/60 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-4 shadow-xl">
            <div className="text-white font-black text-xl tracking-tighter">{s.value}</div>
            <div className="text-slate-500 text-[10px] uppercase font-black tracking-widest mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Sentinel ID..."
            className="flex-1 bg-transparent text-sm text-white outline-none"
          />
        </div>
        
        <div className="flex gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs font-bold text-slate-300 outline-none appearance-none"
          >
            {SORT_OPTIONS.map((o) => <option key={o} value={o} className="bg-[#0e0e16]">{o}</option>)}
          </select>
          
          <div className="flex gap-1 bg-white/5 border border-white/10 rounded-2xl p-1">
            <button onClick={() => setView("grid")} className={`p-2 rounded-xl transition-all ${view === "grid" ? "bg-amber-500 text-black" : "text-slate-500 hover:text-white"}`}>
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button onClick={() => setView("list")} className={`p-2 rounded-xl transition-all ${view === "list" ? "bg-amber-500 text-black" : "text-slate-500 hover:text-white"}`}>
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Rarity Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        <button
          onClick={() => setListedOnly(!listedOnly)}
          className={`shrink-0 px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl border transition-all ${listedOnly ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white/5 border-white/10 text-slate-500"}`}
        >
          {listedOnly ? "Showing Listed" : "All Items"}
        </button>
        <div className="h-4 w-px bg-white/10 mx-1 shrink-0" />
        {RARITIES.map((r) => (
          <button
            key={r}
            onClick={() => setRarity(r)}
            className={`shrink-0 px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl border transition-all ${rarity === r ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/20" : "bg-white/5 border-white/10 text-slate-500"}`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      <div className={view === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
        {filtered.map(item => (
          <div key={item.id} className="bg-white/5 border border-white/10 rounded-3xl p-4">
             <img src={item.image} alt={item.name} className="w-full h-48 object-cover rounded-2xl mb-4" />
             <div className="text-white font-bold">{item.name}</div>
             <div className="text-amber-500 text-xs font-black">{item.rarity}</div>
             <div className="mt-4 flex justify-between items-center">
                <span className="text-slate-400 text-xs">Floor</span>
                <span className="text-white font-black">{item.floorPrice} XLM</span>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}