/**
 * THE FORTRESS - PAGE 29: Mint
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/Mint.js
 * Logic: NFT Minter for Soroban-based assets on Stellar.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Implemented "Forge" branding for digital asset issuance.
 * - Optimized sidebar sticky logic for real-time metadata previews.
 */

import { useState } from "react";
import Navbar from "../components/home/Navbar";
import ImageUploader from "../components/nft/ImageUploader";
import MintForm from "../components/nft/MintForm";
import TraitsEditor from "../components/nft/TraitsEditor";
import MintPreview from "../components/nft/MintPreview";
import { Zap, Box, Info } from "lucide-react";

export default function Mint() {
  const [image, setImage] = useState(null); // { file, previewUrl }
  const [meta, setMeta] = useState({ name: "", description: "", assetCode: "", royalty: "5" });
  const [traits, setTraits] = useState([{ trait_type: "", value: "" }]);

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      
      <div className="pt-24 pb-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          
          {/* Hardened Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                <Box className="w-9 h-9 text-[#66fcf1] fill-[#66fcf1]/10" />
                Forge
              </h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Asset Issuance · Soroban Smart Contracts · Stellar Mainnet
              </p>
            </div>
            
            <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-[#66fcf1]/5 border border-[#66fcf1]/20 rounded-xl">
                <Zap className="w-4 h-4 text-[#66fcf1]" />
                <span className="text-[10px] font-black text-[#66fcf1] uppercase tracking-widest">Mainnet Ready</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10">
            
            {/* ── Configuration Layer ─────────────────────────────────────── */}
            <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-700">
              
              <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#66fcf1]" />
                    <h2 className="text-[11px] font-black text-[#45a29e] uppercase tracking-widest">Artisan Upload</h2>
                </div>
                <ImageUploader image={image} setImage={setImage} />
              </div>

              <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#66fcf1]" />
                    <h2 className="text-[11px] font-black text-[#45a29e] uppercase tracking-widest">Metadata Protocol</h2>
                </div>
                <MintForm meta={meta} setMeta={setMeta} />
              </div>

              <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#66fcf1]" />
                    <h2 className="text-[11px] font-black text-[#45a29e] uppercase tracking-widest">Trait Manifest</h2>
                </div>
                <TraitsEditor traits={traits} setTraits={setTraits} />
              </div>
            </div>

            {/* ── Intelligence Preview ─────────────────────────────────────── */}
            <div className="lg:sticky lg:top-28 h-fit animate-in fade-in slide-in-from-right-4 duration-700">
              <div className="space-y-6">
                <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-2 overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                    <MintPreview image={image} meta={meta} traits={traits} />
                </div>
                
                <div className="bg-[#66fcf1]/5 border border-[#66fcf1]/20 p-6 rounded-3xl flex items-start gap-4">
                    <Info className="w-5 h-5 text-[#66fcf1] mt-0.5" />
                    <p className="text-[10px] text-[#45a29e] font-bold uppercase tracking-widest leading-relaxed">
                        All NFT metadata is pinned to IPFS and finalized via the Fortress NFT Contract. Gas is paid in XLM.
                    </p>
                </div>
              </div>
            </div>

          </div>

          <div className="text-center pt-10">
            <p className="text-[#45a29e] opacity-40 text-[9px] font-black uppercase tracking-[0.4em]">
              Authorized Asset Issuance · Reconciled via Stellar Ledger Protocol
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}