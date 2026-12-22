/**
 * THE FORTRESS - PAGE: Staking
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/StakingPage.js
 * Logic: High-level container for Staking Dashboard and Protocol Information.
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Implemented high-contrast "Glass" navigation.
 * - Locked Protocol Parity constants for architectural transparency.
 */

import React, { useState } from 'react';
import StakingDashboard from './StakingDashboard'; 
import Navbar from "../components/home/Navbar";
import { ShieldCheck, Info,LayoutDashboard } from "lucide-react";

const StakingPage = () => {
    const [activeTab, setActiveTab] = useState('dashboard');

    return (
        <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
            <Navbar />
            
            <div className="pt-32 pb-20 px-6">
                <div className="max-w-6xl mx-auto space-y-10">

                    {/* Hardened Navigation Sector */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
                        <div className="space-y-1">
                            <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                                <ShieldCheck className="w-9 h-9 text-[#66fcf1] fill-[#66fcf1]/10" />
                                Vault Staking
                            </h1>
                            <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                                Asset Lock-up Protocol · Soroban Yield Security
                            </p>
                        </div>

                        <div className="flex gap-2 p-1.5 bg-[#1f2833] border border-[#45a29e]/30 rounded-2xl shadow-lg">
                            <button 
                                onClick={() => setActiveTab('dashboard')}
                                className={`flex items-center gap-2 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                                    activeTab === 'dashboard' 
                                    ? "bg-[#66fcf1] text-[#0b0c10] shadow-md" 
                                    : "text-[#45a29e] hover:text-white"
                                }`}
                            >
                                <LayoutDashboard className="w-3.5 h-3.5" />
                                Dashboard
                            </button>
                            <button 
                                onClick={() => setActiveTab('info')}
                                className={`flex items-center gap-2 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                                    activeTab === 'info' 
                                    ? "bg-[#66fcf1] text-[#0b0c10] shadow-md" 
                                    : "text-[#45a29e] hover:text-white"
                                }`}
                            >
                                <Info className="w-3.5 h-3.5" />
                                Protocol Info
                            </button>
                        </div>
                    </div>

                    {/* Content Logic */}
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {activeTab === 'dashboard' ? (
                            <StakingDashboard />
                        ) : (
                            <div className="max-w-3xl mx-auto">
                                <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-12 text-center shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                                    <div className="w-16 h-16 rounded-2xl bg-[#66fcf1]/10 border border-[#66fcf1]/20 flex items-center justify-center mx-auto mb-8">
                                        <ShieldCheck className="w-8 h-8 text-[#66fcf1]" />
                                    </div>
                                    
                                    <h2 className="text-2xl font-black text-white uppercase italic tracking-tight mb-6">
                                        How Staking Works at The Fortress
                                    </h2>
                                    
                                    <div className="space-y-6 text-[#c5c6c7] text-sm leading-relaxed font-medium uppercase tracking-wide">
                                        <p>
                                            By locking your CVT into the protocol, you provide liquidity and security 
                                            to the network. In exchange, the protocol issues rewards at a fixed 
                                            parity-adjusted rate.
                                        </p>
                                        <p>
                                            All assets are held in secure, locked Stellar accounts. 
                                            Withdrawals are governed by the Soroban smart contract maturity schedule.
                                        </p>
                                    </div>

                                    <div className="mt-10 pt-8 border-t border-[#45a29e]/10">
                                        <p className="text-[#66fcf1] font-black text-lg tracking-widest">
                                            PROTOCOL PARITY: 1 CVT = $1,336.00
                                        </p>
                                        <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-[0.4em] mt-2 opacity-60">
                                            Target Reconciliation Value · September 2015 Mainnet
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Sector */}
                    <div className="text-center pt-20">
                        <p className="text-[#45a29e] opacity-30 text-[9px] font-black uppercase tracking-[0.4em]">
                            &copy; 2026 THE FORTRESS | ARCHITECTED BY JAMES LAMBERT | LAMBERT TECH LLC
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default StakingPage;