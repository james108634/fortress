/**
 * THE FORTRESS - PAGE 23: Governance
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/Governance.js
 * Logic: DAO Voting and Protocol Proposal management.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Implemented "Sovereignty" branding for CVT-weighted voting.
 * - Optimized layout for high-density Soroban governance data.
 */

import React from "react";
import Navbar from "../components/home/Navbar";
import VotingInterface from "../components/governance/VotingInterface";
import { Vote, Gavel, ShieldCheck } from "lucide-react";

export default function Governance() {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto space-y-10">

          {/* Hardened Governance Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-10">
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-[#45a29e]/10 border border-[#45a29e]/30 rounded-lg">
                  <ShieldCheck className="w-4 h-4 text-[#66fcf1]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#66fcf1]">
                  On-Chain Consensus
                </span>
              </div>
              
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                <Vote className="w-9 h-9 text-[#66fcf1] fill-[#66fcf1]/10" />
                Sovereignty
              </h1>
              
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                DAO Governance · CVT Weighted Voting · Soroban Ledger
              </p>
            </div>

            {/* Governance Metric Hint */}
            <div className="flex items-center gap-4 px-5 py-3 bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
                <Gavel className="w-5 h-5 text-[#45a29e]" />
                <div className="text-right">
                    <p className="text-[9px] font-black text-[#c5c6c7] uppercase tracking-widest">Quorum Status</p>
                    <p className="text-[10px] font-bold text-[#66fcf1] uppercase tracking-tight">System Optimal</p>
                </div>
            </div>
          </div>

          {/* Main Voting Module */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="relative">
                {/* Background Accent Glow for the Voting Interface */}
                <div className="absolute -inset-4 bg-[#66fcf1]/5 blur-3xl rounded-full opacity-30 pointer-events-none" />
                
                <div className="relative bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-2 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                    <VotingInterface />
                </div>
            </div>
          </div>

          {/* Protocol Footer */}
          <div className="text-center pt-10">
            <p className="text-[#45a29e] opacity-40 text-[9px] font-black uppercase tracking-[0.4em]">
              All votes are final and executed via Fortress Governance Contract · Reconciled via Stellar Mainnet
            </p>
          </div>
          
        </div>
      </div>
    </div>
  );
}