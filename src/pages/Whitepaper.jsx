/**
 * THE FORTRESS - PAGE 43: Whitepaper
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/Whitepaper.js
 * Logic: Comprehensive protocol documentation and technical manifest.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - High-fidelity typography for technical readability.
 * - Pure JavaScript Migration // Fortress UI Standardization.
 */

import React from "react";
import { ArrowLeft, Download, ShieldCheck, Cpu, Landmark, FileText, Zap } from "lucide-react";
import { Link } from "react-router-dom";

export default function Whitepaper() {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <div className="max-w-4xl mx-auto px-6 pt-32 pb-24">
        
        {/* Back navigation */}
        <Link to="/" className="inline-flex items-center gap-2 text-[#45a29e] hover:text-[#66fcf1] mb-12 transition-all group font-black uppercase text-[10px] tracking-widest">
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Protocol Home
        </Link>

        {/* Hardened Header */}
        <div className="mb-20 space-y-4 border-b border-[#45a29e]/30 pb-12">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-5 h-5 text-[#66fcf1]" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#66fcf1]">System Manifesto</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter uppercase italic text-white">The Whitepaper</h1>
          <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">Technical Architecture · Economic Sovereignty · Vision 1.0</p>
        </div>

        {/* Documentation Content */}
        <div className="space-y-20">
          
          {/* Executive Summary */}
          <section className="space-y-6">
            <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-[#45a29e]/20" />
                <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#45a29e]">Executive Summary</h2>
                <div className="h-px flex-1 bg-[#45a29e]/20" />
            </div>
            <p className="text-[#c5c6c7] text-lg leading-relaxed font-medium italic opacity-90">
              The Fortress is a fortress-grade decentralized exchange built natively on Stellar. It enables users to trade, stake, and govern digital assets across multiple blockchains through unified native settlement.
            </p>
          </section>

          {/* Protocol Architecture */}
          <section className="space-y-8">
             <div className="flex items-center gap-3">
                <Cpu className="w-5 h-5 text-[#66fcf1]" />
                <h2 className="text-2xl font-black uppercase tracking-tight italic text-white">Protocol Architecture</h2>
            </div>
            <p className="text-[#45a29e] leading-relaxed font-medium uppercase text-[11px] tracking-wide">
              The Fortress ecosystem is governed by a suite of modular smart contracts deployed on the Soroban virtual machine:
            </p>
            <div className="grid gap-4">
              {[
                { title: "CVT Sovereign:", desc: "A SEP-41 compliant asset serving as the primary governance unit." },
                { title: "AMM Node:", desc: "A constant-product liquidity protocol with 0.30% fee reconciliation." },
                { title: "Emissions Staking:", desc: "Time-locked yield accrual for 30/90/180/365 day durations." },
                { title: "Equilibrium Engine:", desc: "Automated portfolio rebalancing via atomic path payments." },
                { title: "Bond Registry:", desc: "Fixed-term debt instruments providing protocol-backed yield." }
              ].map((item, i) => (
                <div key={i} className="p-6 bg-[#1f2833] border border-[#45a29e]/20 rounded-2xl flex gap-4 shadow-lg hover:border-[#66fcf1]/30 transition-colors">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#66fcf1] mt-1.5 flex-shrink-0" />
                    <p className="text-[#c5c6c7] text-sm leading-relaxed">
                        <strong className="text-white uppercase font-black text-[11px] tracking-widest mr-2">{item.title}</strong>
                        {item.desc}
                    </p>
                </div>
              ))}
            </div>
          </section>

          {/* Security Model */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h2 className="text-2xl font-black uppercase tracking-tight italic text-white">Security Protocol</h2>
            </div>
            <p className="text-[#45a29e] leading-relaxed">
              The Fortress operates as a strictly non-custodial environment. All assets remain anchored to the user's private key via the Stellar Ledger. Our security model leverages the battle-tested consensus of the Stellar Network (September 2015), removing third-party counterparty risk from the trading lifecycle.
            </p>
          </section>

          {/* Governance */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
                <Landmark className="w-5 h-5 text-[#66fcf1]" />
                <h2 className="text-2xl font-black uppercase tracking-tight italic text-white">Sovereign Governance</h2>
            </div>
            <p className="text-[#45a29e] leading-relaxed">
              Decentralization is not an afterthought; it is the core requirement. CVT token holders participate in protocol evolution through the **Sovereignty Module**, voting on fee distribution, emission adjustments, and architectural upgrades.
            </p>
          </section>

          {/* Disclaimer / Legal */}
          <section className="p-8 bg-[#1f2833]/40 border border-dashed border-[#45a29e]/30 rounded-[2.5rem] shadow-inner">
            <h3 className="text-white font-black text-[11px] uppercase tracking-widest mb-4">Legal Reconciliation</h3>
            <p className="text-[10px] text-[#45a29e] leading-relaxed font-bold uppercase tracking-widest opacity-60">
              This manifesto is for technical documentation purposes only. The Fortress protocol carries inherent DeFi risks. Trading involves substantial risk of loss. Please conduct thorough protocol audits before committing capital. Built by survivors, for pioneers.
            </p>
          </section>
        </div>

        {/* Final CTA Action */}
        <div className="mt-24 flex flex-col sm:flex-row gap-4">
          <Link to="/trade" className="flex-1 flex items-center justify-center gap-3 bg-[#66fcf1] hover:bg-[#45a29e] text-[#0b0c10] font-black text-[11px] uppercase tracking-[0.2em] py-5 rounded-2xl transition-all shadow-lg shadow-[#66fcf1]/10">
            <Zap className="w-4 h-4" /> Initialize Exchange
          </Link>
          <button className="flex-1 flex items-center justify-center gap-3 bg-[#1f2833] hover:bg-[#1f2833]/80 text-[#c5c6c7] font-black text-[11px] uppercase tracking-[0.2em] py-5 rounded-2xl transition-all border border-[#45a29e]/30 shadow-md">
            <Download className="w-4 h-4" /> Archive PDF
          </button>
        </div>

        <div className="text-center pt-20 opacity-30">
          <p className="text-[#45a29e] text-[8px] font-black uppercase tracking-[0.4em]">
            Technical Documentation Finalized · Reconciled via September 2015 Mainnet · Lambert Tech LLC
          </p>
        </div>

      </div>
    </div>
  );
}
