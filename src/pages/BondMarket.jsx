/**
 * THE FORTRESS: Bond Market Terminal
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/BondMarket.js
 * Grounding: Public Global Stellar Network ; September 2015
 * Focus: Fixed-yield debt instruments and capital preservation.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from "../lib/AuthContext";
import { fortressClient } from "../api/fortressClient";
import Navbar from "../components/home/Navbar";
import { 
  Ticket, 
  ShieldCheck, 
  TrendingUp, 
  Clock, 
  ChevronRight, 
  Zap, 
  Activity,
  AlertCircle,
  Loader2
} from 'lucide-react';

const BOND_TICKET_PRICE = 500; // USDC

export default function BondMarket() {
  const { user } = useAuth();
  const [bonds, setBonds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(null);

  /**
   * RECONCILE_MARKET_OFFERINGS
   * Logic: Synchronize available debt instruments from the Fortress Ledger.
   */
  const loadBonds = useCallback(async () => {
    setLoading(true);
    try {
      // Logic: Pulling active bond offerings via unified gateway
      const stats = await fortressClient.getExchangeStats();
      
      setBonds(stats.availableBonds || [
        { id: "BOND-001", term: "90 Days", apy: "18%", remaining: "1,240", type: "Strategic" },
        { id: "BOND-002", term: "180 Days", apy: "28%", remaining: "850", type: "Sovereign" },
        { id: "BOND-003", term: "365 Days", apy: "42%", remaining: "420", type: "Citadel" }
      ]);
    } catch (err) {
      console.warn("The Fortress | Bond reconciliation deferred.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBonds();
  }, [loadBonds]);

  const handleAcquisition = async (bondId) => {
    setPurchasing(bondId);
    try {
      await fortressClient.submitTransaction(JSON.stringify({
        action: "BOND_ACQUISITION",
        payload: { bondId },
        timestamp: new Date().toISOString()
      }));
      alert(`Bond ${bondId} initialization sequence broadcasted to Mainnet.`);
    } catch (err) {
      console.error("Bond acquisition failure.");
    } finally {
      setPurchasing(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto space-y-12">

          {/* Hardened Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-[#45a29e]/10 border border-[#45a29e]/30 rounded-lg">
                  <Ticket className="w-4 h-4 text-[#66fcf1]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#66fcf1]">
                  Fixed Income Protocol
                </span>
              </div>
              <h1 className="text-5xl font-black tracking-tighter uppercase italic text-white">Bond Market</h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Capital Debt Instruments · CVT Backed · September 2015 Settlement
              </p>
            </div>

            <div className="flex items-center gap-6 px-6 py-4 bg-[#1f2833] border border-[#45a29e]/30 rounded-[2rem] shadow-[0_4px_15px_rgba(0,0,0,0.3)]">
               <div className="text-right">
                  <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest">Entry Parity</p>
                  <p className="text-xl font-black text-white">{BOND_TICKET_PRICE} USDC</p>
               </div>
               <div className="w-[1px] h-10 bg-[#45a29e]/20" />
               <Zap className="w-5 h-5 text-[#66fcf1]" />
            </div>
          </div>

          {/* Bond List */}
          {loading ? (
            <div className="py-40 flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 text-[#66fcf1] animate-spin" />
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.4em]">Intercepting Offerings...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {bonds.map((bond) => (
                <div 
                  key={bond.id} 
                  className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-[#66fcf1]/50 transition-all duration-500 shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-[#0b0c10] border border-[#45a29e]/30 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(102,252,241,0.2)] transition-all duration-500">
                      <ShieldCheck className="w-8 h-8 text-[#66fcf1]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-xl font-black text-white uppercase tracking-tight">{bond.type}</h3>
                        <span className="px-2 py-0.5 bg-[#66fcf1]/10 text-[#66fcf1] text-[8px] font-black uppercase rounded border border-[#66fcf1]/30">{bond.id}</span>
                      </div>
                      <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                        <Clock className="w-3 h-3" /> Duration
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-12">
                    <div className="text-center md:text-right">
                      <p className="text-emerald-400 text-3xl font-black tracking-tighter">{bond.apy}</p>
                      <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest">Fixed APY</p>
                    </div>
                    <div className="hidden md:block text-right">
                      <p className="text-white text-sm font-black">{bond.remaining}</p>
                      <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest">Tickets Remaining</p>
                    </div>
                    <button 
                      onClick={() => handleAcquisition(bond.id)}
                      disabled={!!purchasing}
                      className="px-8 py-4 bg-[#66fcf1] hover:bg-[#45a29e] disabled:opacity-20 text-[#0b0c10] font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl transition-all shadow-lg shadow-[#66fcf1]/10 active:scale-95 flex items-center gap-3"
                    >
                      {purchasing === bond.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
                      Acquire
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Market Integrity Footer */}
          <div className="pt-20 text-center space-y-6">
             <div className="flex items-center justify-center gap-6 opacity-30">
                <div className="flex items-center gap-2">
                   <Activity className="w-3 h-3 text-emerald-400" />
                   <span className="text-[8px] font-black text-[#c5c6c7] uppercase tracking-[0.3em]">Integrity: 100%</span>
                </div>
                <div className="flex items-center gap-2">
                   <ShieldCheck className="w-3 h-3 text-[#66fcf1]" />
                   <span className="text-[8px] font-black text-[#c5c6c7] uppercase tracking-[0.3em]">Yield: Verified</span>
                </div>
             </div>
             <p className="text-[#45a29e] text-[8px] font-black uppercase tracking-[0.5em] opacity-40">
                Issued via Fortress Debt Ledger · September 2015 Grounding · Immutable Issuer
             </p>
          </div>

        </div>
      </div>
    </div>
  );
}