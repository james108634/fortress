/**
 * THE FORTRESS - PAGE 25: Liquidity
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/Liquidity.js
 * Logic: Management of Soroban-powered AMM liquidity positions.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Implemented high-contrast, professional tab navigation.
 * - Optimized module rendering for large-scale Mainnet pool data.
 */

import React, { useState } from "react";
import Navbar from "../components/home/Navbar";
import PoolList from "../components/liquidity/PoolList";
import ImpermanentLoss from "../components/liquidity/ImpermanentLoss";
import AddLiquidity from "../components/liquidity/AddLiquidity";
import RemoveLiquidity from "../components/liquidity/RemoveLiquidity";
import { Droplets, Info, PlusCircle, MinusCircle, Layers } from "lucide-react";

const TABS = [
  { id: "Active Pools",      label: "Global Clusters",  icon: Layers },
  { id: "Add Liquidity",     label: "Provision",        icon: PlusCircle },
  { id: "Remove Liquidity",  label: "Withdrawal",       icon: MinusCircle },
  { id: "Impermanent Loss",  label: "Risk Assessment",  icon: Info },
];

export default function Liquidity() {
  const [tab, setTab] = useState("Active Pools");

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      
      <div className="pt-24 pb-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">

          {/* Hardened Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                <Droplets className="w-9 h-9 text-[#66fcf1] fill-[#66fcf1]/10" />
                Reserves
              </h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Soroban Liquidity Protocol · CPMM Reconcile · Stellar Mainnet
              </p>
            </div>
          </div>

          {/* Specialized Navigation Tabs */}
          <div className="flex gap-2 p-1.5 bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl overflow-x-auto no-scrollbar shadow-[0_4px_10px_rgba(0,0,0,0.3)] max-w-fit">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                  tab === t.id
                    ? "bg-[#45a29e] text-[#0b0c10] shadow-lg shadow-[#45a29e]/20"
                    : "text-[#c5c6c7] hover:text-[#66fcf1] hover:bg-[#0b0c10]/50"
                }`}
              >
                <t.icon className={`w-4 h-4 ${tab === t.id ? "text-[#0b0c10]" : "text-[#45a29e]"}`} />
                {t.label}
              </button>
            ))}
          </div>

          {/* Main Protocol Module Interface */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 relative">
            {/* Background Structural Accent */}
            <div className="absolute -inset-4 bg-[#66fcf1]/5 blur-3xl rounded-full opacity-20 pointer-events-none" />

            <div className="relative shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              {tab === "Active Pools" && (
                <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] overflow-hidden">
                   <PoolList />
                </div>
              )}
              
              {tab === "Impermanent Loss" && (
                <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8">
                   <ImpermanentLoss />
                </div>
              )}

              {tab === "Add Liquidity" && (
                <div className="max-w-2xl mx-auto bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8">
                   <AddLiquidity />
                </div>
              )}

              {tab === "Remove Liquidity" && (
                <div className="max-w-2xl mx-auto bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8">
                   <RemoveLiquidity />
                </div>
              )}
            </div>
          </div>

          <div className="text-center pt-10">
            <p className="text-[#45a29e] opacity-40 text-[9px] font-black uppercase tracking-[0.4em]">
              Liquidity is managed via Fortress LP Contracts · Auto-rebalancing at Ledger Close
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}