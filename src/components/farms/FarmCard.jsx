/**
 * THE FORTRESS - COMPONENT: FarmCard
 * Logic: Renders yield farming position details and staking interactions.
 */

import React from 'react';
import { fortressClient } from '../../api/fortressClient';
import { useAuth } from '../../lib/AuthContext';
import { Leaf, ArrowRight, Loader2 } from 'lucide-react';

export default function FarmCard({ farm }) {
  const { user } = useAuth();
  const [staking, setStaking] = React.useState(false);

  const handleStake = async () => {
    if (!user) return;
    setStaking(true);
    try {
      await fortressClient.submitTransaction(JSON.stringify({
        event: "FARM_LIQUIDITY_STAKED",
        user: user.email,
        metadata: `Farm liquidity for ${farm.token1}`,
        severity: "info"
      }));
      alert("Staking sequence initiated.");
    } catch (e) {
      console.error("Staking failed:", e);
    } finally {
      setStaking(false);
    }
  };

  return (
    <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2rem] p-6 shadow-lg">
      <div className="flex items-center gap-4 mb-6">
        <div className="p-4 bg-[#66fcf1]/10 rounded-2xl">
          <Leaf className="w-6 h-6 text-[#66fcf1]" />
        </div>
        <div>
          <h3 className="text-white font-black text-lg uppercase">{farm.token1} / {farm.token2}</h3>
          <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest">{farm.apr}% APR</p>
        </div>
      </div>

      <button 
        onClick={handleStake}
        disabled={staking}
        className="w-full flex items-center justify-center gap-2 py-3 bg-[#66fcf1] text-[#0b0c10] rounded-xl font-black text-[11px] uppercase tracking-widest transition-all hover:bg-[#45a29e]"
      >
        {staking ? <Loader2 className="animate-spin w-4 h-4" /> : "Stake Liquidity"}
        {!staking && <ArrowRight className="w-4 h-4" />}
      </button>
    </div>
  );
}
