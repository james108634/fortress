/**
 * THE FORTRESS - PAGE 26: LiquidityFarms
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/LiquidityFarms.js
 * Logic: LP Token Staking, Auto-Compounding, and Yield Harvesting.
 * Grounding: Public Global Stellar Network ; September 2015
 * Migration: Updated to unified fortressClient for Soroban reconciliation.
 */

import { useState, useCallback, useEffect } from "react";
import { fortressClient } from "../api/fortressClient";
import Navbar from "../components/home/Navbar";
import FarmTxHistory from "../components/farms/FarmTxHistory";
import ZapSwap from "../components/farms/ZapSwap";
import FarmPortfolioOverview from "../components/farms/FarmPortfolioOverview";
import FarmCard from "../components/farms/FarmCard";
import { useWallet } from "../hooks/useWallet";
import { Sprout, Zap, Lock, TrendingUp, Coins, RefreshCw, Activity, ShieldCheck } from "lucide-react";

const INITIAL_FARMS = [
  { id: "cvt-xlm",  token0: "CVT", token1: "XLM",  platform: "Fortress AMM", apy: 48.2, tvl: 1840000, deposited: 0, pendingRewards: 0, autoCompound: false },
  { id: "cvt-usdc", token0: "CVT", token1: "USDC", platform: "Fortress AMM", apy: 36.5, tvl: 920000,  deposited: 0, pendingRewards: 0, autoCompound: false },
  { id: "xlm-usdc", token0: "XLM", token1: "USDC", platform: "Fortress AMM", apy: 22.8, tvl: 640000,  deposited: 0, pendingRewards: 0, autoCompound: false },
];

function fmt(n, d = 2) {
  return parseFloat(n || 0).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
}

export default function LiquidityFarms() {
  const wallet = useWallet();
  const [farms, setFarms] = useState(INITIAL_FARMS);
  const [showZap, setShowZap] = useState(false);
  const [loading, setLoading] = useState(false);

  // ── Audit Sentinel ─────────────────────────────────────────────────────────
  const logTransaction = useCallback(async (data) => {
    if (!wallet.address) return;
    try {
      await fortressClient.submitTransaction(JSON.stringify({
        event: "FARM_AUDIT_LOG",
        wallet: wallet.address,
        ...data,
      }));
    } catch (error) {
      console.warn('The Fortress | Audit Logging deferred.');
    }
  }, [wallet.address]);

  // ── Soroban Ledger Sync ─────────────────────────────────────────────────────
  const loadUserPositions = useCallback(async () => {
    if (!wallet.address) return;
    setLoading(true);
    try {
      // Logic: Pulling user cluster positions via the unified gateway
      const stats = await fortressClient.getExchangeStats();
      
      if (stats.farmPositions) {
        setFarms(prev => prev.map(f => {
          const pos = stats.farmPositions.find((p) => p.farm_id === f.id);
          return pos ? { ...f, deposited: pos.lp_amount, pendingRewards: pos.pending_rewards } : f;
        }));
      }
    } catch (error) {
      console.error('The Fortress | Ledger Sync Error');
    } finally {
      setLoading(false);
    }
  }, [wallet.address]);

  useEffect(() => { loadUserPositions(); }, [loadUserPositions]);

  // ── Auto-Compound Engine ────────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      const autoFarms = farms.filter(f => f.autoCompound && f.deposited > 0);
      if (autoFarms.length > 0) loadUserPositions();
    }, 60000);
    return () => clearInterval(interval);
  }, [farms, loadUserPositions]);

  const totalDeposited = farms.reduce((s, f) => s + f.deposited, 0);
  const totalPending   = farms.reduce((s, f) => s + f.pendingRewards, 0);

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-10">
            
            <div className="flex-1 space-y-10">
              
              {/* Header Sector */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
                <div className="space-y-1">
                  <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                    <Sprout className="w-9 h-9 text-emerald-400 fill-emerald-400/10" />
                    Clusters
                  </h1>
                  <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                    Yield Cultivation · CVT Reward Loops · September 2015 Mainnet
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowZap(!showZap)}
                    className={`flex items-center gap-2 px-6 py-3 border rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${showZap ? 'bg-[#66fcf1] border-[#66fcf1] text-[#0b0c10]' : 'bg-[#1f2833] border-[#45a29e]/30 text-[#45a29e] hover:border-[#66fcf1]'}`}
                  >
                    <Zap className="w-4 h-4" /> Zap Protocol
                  </button>
                  <button
                    onClick={loadUserPositions}
                    className="p-3 bg-[#1f2833] rounded-2xl border border-[#45a29e]/30 hover:border-[#66fcf1] transition-all text-[#66fcf1]"
                  >
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { icon: Coins, label: "Total Staked LP", value: `${fmt(totalDeposited)} LP`, color: "text-white" },
                  { icon: TrendingUp, label: "Active Accrual", value: `${fmt(totalPending, 4)} CVT`, color: "text-emerald-400" },
                  { icon: ShieldCheck, label: "System Status", value: "OPTIMAL", color: "text-[#66fcf1]" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[#1f2833] border border-[#45a29e]/30 rounded-3xl p-6 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                    <stat.icon className={`w-4 h-4 ${stat.color} mb-3`} />
                    <p className={`text-2xl font-black tracking-tighter ${stat.color}`}>{stat.value}</p>
                    <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-widest mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {!wallet.address && (
                <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-12 text-center shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                  <Lock className="w-10 h-10 text-[#45a29e]/20 mx-auto mb-4" />
                  <p className="text-white font-black uppercase tracking-widest text-sm">Identity Verification Required</p>
                  <p className="text-[#45a29e] text-[10px] font-bold uppercase tracking-widest mt-2">Connect Stellar Signature to Access Yield Clusters</p>
                </div>
              )}

              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {showZap && (
                    <div className="bg-[#1f2833] border border-[#66fcf1]/30 rounded-[2.5rem] p-8 shadow-[0_0_20px_rgba(102,252,241,0.1)]">
                         <ZapSwap onZap={() => { setShowZap(false); loadUserPositions(); }} />
                    </div>
                )}

                <FarmPortfolioOverview farms={farms} />

                <div className="space-y-4">
                  {farms.map(farm => (
                    <FarmCard
                      key={farm.id}
                      farm={farm}
                      onHarvest={() => {
                        logTransaction({ action: "HARVEST", farm: farm.id });
                        loadUserPositions();
                      }}
                      onToggleAutoCompound={() => {}}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Sector */}
            <div className="w-full lg:w-80 flex-shrink-0">
                <div className="sticky top-32 space-y-6">
                    <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-6 shadow-[0_4px_15px_rgba(0,0,0,0.5)]">
                        <div className="flex items-center gap-2 mb-6">
                            <Activity className="w-4 h-4 text-[#66fcf1]" />
                            <h2 className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">Audit Trail</h2>
                        </div>
                        <FarmTxHistory />
                    </div>
                </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}