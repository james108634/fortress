/**
 * THE FORTRESS - PAGE 33: NFTs
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/NFTs.js
 * Logic: Primary Gallery view for collection discovery and ownership verification.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Optimized for "Stellar-Native" asset reconciliation.
 * - Pure JavaScript Migration // Fortress UI Standardization.
 */

import React, { useState } from "react";
import Navbar from "../components/home/Navbar";
import NFTGallery from "../components/nft/NFTGallery";
import { LayoutGrid, ShieldCheck, Zap } from "lucide-react";

export default function NFTs() {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto space-y-10">

          {/* Hardened Header Layer */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-[#45a29e]/10 border border-[#45a29e]/30 rounded-lg">
                  <LayoutGrid className="w-4 h-4 text-[#66fcf1]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#66fcf1]">
                  Digital Asset Protocol
                </span>
              </div>
              
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                Gallery
              </h1>
              
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Verified Sentinels ¡¤ On-Chain Metadata ¡¤ Soroban Powered
              </p>
            </div>

            {/* Live Market Connectivity Badge */}
            <div className="flex items-center gap-4 px-5 py-3 bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
                <Zap className="w-4 h-4 text-emerald-400" />
                <div className="text-right">
                    <p className="text-[9px] font-black text-[#45a29e] uppercase tracking-widest">Market Status</p>
                    <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-tight">Active Node</p>
                </div>
            </div>
          </div>

          {/* Main Collection Interface */}
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <div className="relative">
                {/* Visual Glow Anchor */}
                <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-full h-96 bg-[#66fcf1]/5 blur-[120px] rounded-full pointer-events-none" />
                
                <div className="relative">
                  <NFTGallery />
                </div>
            </div>
          </div>

          {/* Audit Footer */}
          <div className="text-center pt-12">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#1f2833] border border-[#45a29e]/20 rounded-full shadow-inner">
              <ShieldCheck className="w-3.5 h-3.5 text-[#45a29e]" />
              <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-[0.4em] opacity-60">
                Asset Registry Finalized via Soroban Ledger Protocol
              </p>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}