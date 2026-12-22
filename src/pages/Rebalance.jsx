/**
 * THE FORTRESS - PAGE: Equilibrium (Rebalance)
 * Logic: Target-based portfolio allocation and atomic trade execution.
 * Hardening: Fixed pathing for WalletConnect and production ternary syntax.
 */

import { useState, useEffect } from "react";
import { fortressClient } from "../api/fortressClient";
import { useAuth } from "../lib/AuthContext";
import Navbar from "../components/home/Navbar";
import WalletConnect from "../components/dashboard/WalletConnect";
import UnifiedAssetDashboard from "../components/dashboard/UnifiedAssetDashboard";
import AllocationEditor from "../components/rebalance/AllocationEditor";
import RebalancePlan from "../components/rebalance/RebalancePlan";
import { BarChart2, CheckCircle2, AlertTriangle, Save, Loader2, RefreshCw, ShieldCheck } from "lucide-react";

const DEMO_ADDRESS = "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND";

export default function Rebalance() {
  const { user } = useAuth();
  const [address, setAddress] = useState(DEMO_ADDRESS);
  const [submittedAddress, setSubmitted] = useState(DEMO_ADDRESS);
  const [liveAssets, setLiveAssets] = useState([]);
  const [allocations, setAllocations] = useState({});
  const [config, setConfig] = useState(null);
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [planVisible, setPlanVisible] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const totalPct = Object.values(allocations).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const valid = Math.abs(totalPct - 100) < 0.1;

  useEffect(() => {
    if (!user) return;
    
    const syncConfig = async () => {
        try {
            const stats = await fortressClient.getExchangeStats();
            if (stats && stats.rebalanceConfig) {
              setConfig(stats.rebalanceConfig);
              setAllocations(JSON.parse(stats.rebalanceConfig.allocations));
            }
        } catch (e) {
            console.warn("The Fortress | Config sync deferred.");
        }
    };
    
    syncConfig();
  }, [user]);

  const saveConfig = async () => {
    if (!user || !valid) return;
    setSaving(true);
    try {
      const payload = {
        user_email: user.email,
        allocations: JSON.stringify(allocations),
      };
      
      await fortressClient.submitTransaction(JSON.stringify({
        event: "ARCHIVE_TARGETS",
        payload
      }));

      setStatusMsg({ type: "success", text: "Equilibrium targets archived." });
    } catch (err) {
      setStatusMsg({ type: "error", text: "Archive failed. Uplink error." });
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMsg(null), 3000);
    }
  };

  const executeRebalance = async (trades) => {
    setExecuting(true);
    setStatusMsg(null);
    const errors = [];
    
    for (const trade of trades) {
      if (trade.action === "hold") continue;
      try {
        const fromAsset = trade.action === "sell"
          ? { code: trade.symbol, issuer: trade.issuer || null }
          : null;
          
        const toAsset = trade.action === "buy"
          ? { code: trade.symbol, issuer: trade.issuer || null }
          : null;

        await fortressClient.submitTransaction(JSON.stringify({
          action: "EXECUTE_ATOMIC_SWAP",
          payload: {
              from_asset: fromAsset,
              to_asset: toAsset,
              from_amount: trade.tradeUnits.toFixed(7),
              min_received: (trade.tradeUnits * 0.99).toFixed(7),
          }
        }));
      } catch (e) {
        errors.push(`${trade.symbol}: ${e.message}`);
      }
    }

    if (errors.length) {
      setStatusMsg({ type: "error", text: `Recalibration partial: ${errors.length} trades failed.` });
    } else {
      setStatusMsg({ type: "success", text: `Equilibrium reached. All trades finalized.` });
      setConfig((c) => ({ ...c, last_executed: new Date().toISOString() }));
    }
    setExecuting(false);
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-inter">
      <Navbar />
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#45a29e]/30 pb-8">
            <div>
              <h1 className="text-4xl font-black tracking-tighter uppercase italic flex items-center gap-4 text-white">
                <RefreshCw className="w-9 h-9 text-[#66fcf1]" />
                Equilibrium
              </h1>
              <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                Portfolio Rebalancing � Atomic Pathing
              </p>
            </div>
          </div>

          <WalletConnect address={address} setAddress={setAddress} onLoad={() => setSubmitted(address)} />

          {submittedAddress && (
            <div className="space-y-8">
              <div className="hidden">
                <UnifiedAssetDashboard address={submittedAddress} onAssetsLoaded={setLiveAssets} />
              </div>
              
              {liveAssets.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2rem] p-8">
                       <AllocationEditor assets={liveAssets} allocations={allocations} onChange={setAllocations} />
                    </div>

                    <div className="flex gap-4">
                      <button onClick={saveConfig} disabled={!valid || saving} className="flex-1 p-4 bg-[#0b0c10] border border-[#45a29e]/30 text-[#45a29e] rounded-xl uppercase font-black text-[11px] tracking-widest transition-all">
                        {saving ? <Loader2 className="animate-spin" /> : <Save />} Archive
                      </button>
                      <button onClick={() => setPlanVisible(!planVisible)} disabled={!valid} className="flex-1 p-4 bg-[#66fcf1] text-[#0b0c10] rounded-xl uppercase font-black text-[11px] tracking-widest transition-all">
                        <BarChart2 /> {planVisible ? "Mask Plan" : "Calculate"}
                      </button>
                    </div>
                  </div>

                  <div>
                    {planVisible && valid && (
                      <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2rem] p-8">
                         <RebalancePlan assets={liveAssets} allocations={allocations} onExecute={executeRebalance} executing={executing} />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

