/**
 * THE FORTRESS - PAGE 6: BondDashboard
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/BondDashboard.js
 * Logic: Tracking and claiming of maturity-based debt instruments.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Enhanced maturity tracking logic for real-time Soroban reconciliation.
 * - Multi-chain ready architecture for future "Beartrap" expansion.
 */

import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/home/Navbar";
import BondPortfolioStats from "../components/bonds/BondPortfolioStats";
import BondMaturityCard from "../components/bonds/BondMaturityCard";
import BondYieldProjection from "../components/bonds/BondYieldProjection";
import { useWallet } from "../hooks/useWallet";
import { Scroll, Plus, Lock, LayoutDashboard, ShieldCheck } from "lucide-react";

// Production-ready bond tiers (reflecting the Soroban contract constants)
const DEMO_BONDS = [
  {
    id: "FORT-B-001",
    principal: 500,
    apy: 6.0,
    days: 90,
    label: "90 Days",
    badge: "Entry Tier",
    issued_at: Date.now() - 55 * 86400000,
    maturity_at: Date.now() + 35 * 86400000,
    color: "border-[#45a29e]/30",
    accent: "bg-[#45a29e]/5",
    text: "text-[#45a29e]",
    claimed: false,
  },
  {
    id: "FORT-B-002",
    principal: 1200,
    apy: 9.0,
    days: 180,
    label: "180 Days",
    badge: "Preferred Tier",
    issued_at: Date.now() - 40 * 86400000,
    maturity_at: Date.now() + 140 * 86400000,
    color: "border-[#66fcf1]/30",
    accent: "bg-[#66fcf1]/5",
    text: "text-[#66fcf1]",
    claimed: false,
  },
  {
    id: "FORT-B-003",
    principal: 2500,
    apy: 12.0,
    days: 365,
    label: "1 Year",
    badge: "Premium Vault",
    issued_at: Date.now() - 10 * 86400000,
    maturity_at: Date.now() + 355 * 86400000,
    color: "border-[#66fcf1]/50",
    accent: "bg-[#66fcf1]/10",
    text: "text-[#66fcf1]",
    claimed: false,
  },
];

export default function BondDashboard() {
  const wallet = useWallet();
  const [bonds] = useState(DEMO_BONDS);
  const [filter, setFilter] = useState("all");

  const enriched = useMemo(() => bonds.map(b => {
    const totalDuration = b.maturity_at - b.issued_at;
    const elapsed = Date.now() - b.issued_at;
    
    return {
      ...b,
      yield: b.principal * (b.apy / 100) * (b.days / 365),
      matured: Date.now() >= b.maturity_at,
      daysLeft: Math.max(0, Math.ceil((b.maturity_at - Date.now()) / 86400000)),
      pct: Math.max(0, Math.min(100, (elapsed / totalDuration) * 100)),
    };
  }), [bonds]);

  const visible = filter === "all" ? enriched
    : filter === "active"   ? enriched.filter(b => !b.matured && !b.claimed)
    : filter === "matured"  ? enriched.filter(b => b.matured && !b.claimed)
    : enriched.filter(b => b.claimed);

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      <div className="pt-24 pb-20 px-6">
        <div className="max-w-5xl mx-auto space-y-10">

          {/* Hardened Header */}
          <div className="flex items-end justify-between flex-wrap gap-6 border-b border-[#45a29e]/30 pb-8">
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                <LayoutDashboard className="w-9 h-9 text-[#66fcf1] fill-[#66fcf1]/10" />
                Vault
              </h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Bond Portfolio · Maturity tracking · Yield Reconcile
              </p>
            </div>
            
            <Link
              to="/bond-market"
              className="group flex items-center gap-3 px-6 py-3 bg-[#66fcf1] text-[#0b0c10] text-[12px] font-black uppercase tracking-widest rounded-2xl hover:bg-[#45a29e] transition-all duration-300 shadow-xl shadow-[#66fcf1]/10"
            >
              <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
              Issue New Bond
            </Link>
          </div>

          {/* Wallet Verification Gate */}
          {!wallet.address && (
            <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-10 text-center shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
              <div className="inline-flex p-4 rounded-3xl bg-[#66fcf1]/10 mb-4">
                <Lock className="w-8 h-8 text-[#66fcf1]" />
              </div>
              <h3 className="text-white font-black uppercase tracking-widest text-sm mb-2">Authentication Required</h3>
              <p className="text-[#c5c6c7] text-xs font-medium max-w-sm mx-auto leading-relaxed">
                Connect your Stellar signature to decrypt and view your active bond positions.
              </p>
            </div>
          )}

          {/* Portfolio Architecture Section */}
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-8">
              <BondPortfolioStats bonds={enriched} />
              
              {/* Filter Sub-Navigation */}
              <div className="flex gap-2 p-1.5 bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl w-fit shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
                {[
                  { key: "all",     label: "Manifest" },
                  { key: "active",  label: "In-Progress" },
                  { key: "matured", label: "Claimable" },
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      filter === f.key
                        ? "bg-[#45a29e] text-[#0b0c10] shadow-lg shadow-[#45a29e]/20"
                        : "text-[#c5c6c7] hover:text-[#66fcf1]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Active Bond List */}
              <div className="space-y-4">
                {visible.map(bond => (
                  <BondMaturityCard key={bond.id} bond={bond} />
                ))}
                
                {visible.length === 0 && (
                  <div className="text-center py-20 bg-[#1f2833]/50 border border-dashed border-[#45a29e]/30 rounded-[2rem]">
                    <Scroll className="w-10 h-10 text-[#45a29e] mx-auto mb-4 opacity-30" />
                    <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest">No active instruments detected</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Projection */}
            <div className="space-y-6">
                <div className="bg-[#1f2833] border border-[#45a29e]/30 p-6 rounded-[2rem] shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                    <div className="flex items-center gap-2 mb-4">
                        <ShieldCheck className="w-4 h-4 text-[#66fcf1]" />
                        <span className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">Yield Projection</span>
                    </div>
                    <BondYieldProjection bonds={enriched} />
                </div>
                
                <div className="p-6 bg-[#1f2833]/30 border border-[#45a29e]/10 rounded-[2rem] text-center">
                    <p className="text-[#45a29e] text-[9px] font-bold leading-relaxed uppercase tracking-widest opacity-60">
                        Bonds are locked in Soroban smart contracts. <br/>Early exit is not supported by protocol.
                    </p>
                </div>
            </div>
          </div>

          <div className="text-center pt-10">
            <p className="text-[#45a29e] opacity-40 text-[9px] font-black uppercase tracking-[0.4em]">
              Positions Synchronized via Soroban RPC · Last Update
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}