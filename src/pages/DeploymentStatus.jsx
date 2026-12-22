/**
 * THE FORTRESS - PAGE 19: DeploymentStatus
 * Logic: Admin-only verification panel for Soroban smart contracts.
 */

import { useEffect, useState, useCallback } from 'react';
import { fortressClient } from '../api/fortressClient';
import { CheckCircle2, AlertCircle, Loader2, RefreshCw, Lock, Copy, Terminal } from 'lucide-react';

export default function DeploymentStatus() {
  const [contracts, setContracts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [verifiedAt, setVerifiedAt] = useState(null);
  const [copied, setCopied] = useState(null);

  const verify = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fortressClient.getExchangeStats();
      
      if (response && response.contracts) {
        setContracts(response.contracts);
        setVerifiedAt(new Date().toLocaleString());
      } else {
        // Corrected Object structure for UI compatibility
        setContracts({
          "Fortress_Swap_V1": { deployed: false, address: null },
          "CVT_Token_Root": { deployed: false, address: null },
          "Bridge_Oracle": { deployed: false, address: null }
        });
        setVerifiedAt(new Date().toLocaleString());
      }
    } catch (err) {
      console.error("The Fortress | Deployment Check Failed:", err);
      setError(err.message || 'System integrity check failed. Verify RPC connectivity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verify();
  }, [verify]);

  const copyAddress = (address) => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(address);
    setTimeout(() => setCopied(null), 2000);
  };

  const deployedCount = contracts ? Object.values(contracts).filter((c) => c.deployed).length : 0;
  const totalCount = contracts ? Object.keys(contracts).length : 0;

  if (loading && !contracts) {
    return (
      <div className="min-h-screen bg-[#0b0c10] pt-24 pb-12 flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <Loader2 className="w-10 h-10 text-[#66fcf1] animate-spin" />
          <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.4em]">Reconciling Ledger Status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-inter">
      <div className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <div className="mb-12 flex items-end justify-between border-b border-[#45a29e]/30 pb-8">
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tighter uppercase italic flex items-center gap-4 text-white">
              <Terminal className="w-9 h-9 text-[#66fcf1]" /> Integrity
            </h1>
            <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">Architect Console · Smart Contract Reconciliation</p>
          </div>
          <button onClick={verify} disabled={loading} className="px-6 py-3 bg-[#1f2833] border border-[#45a29e]/30 text-[#66fcf1] rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Force Re-Verify
          </button>
        </div>

        {contracts && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            {[
              { label: "Deployment Sync", value: `${deployedCount}/${totalCount}`, color: "text-[#66fcf1]" },
              { label: "Network State", value: deployedCount === totalCount ? 'OPTIMAL' : 'PARTIAL', color: deployedCount === totalCount ? 'text-emerald-400' : 'text-red-400' },
              { label: "Last Verified", value: verifiedAt || 'PENDING', color: "text-[#45a29e]", small: true }
            ].map((stat) => (
              <div key={stat.label} className="bg-[#1f2833] border border-[#45a29e]/30 rounded-3xl p-6">
                <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-widest mb-2">{stat.label}</p>
                <p className={`font-black tracking-tighter ${stat.small ? 'text-sm' : 'text-3xl'} ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {contracts && Object.entries(contracts).map(([name, contract]) => (
            <div key={name} className={`rounded-[2rem] border p-6 ${contract.deployed ? 'bg-[#1f2833] border-[#45a29e]/30' : 'bg-red-900/10 border-red-500/20'}`}>
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-2xl ${contract.deployed ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                  {contract.deployed ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 text-red-500" />}
                </div>
                <div>
                  <h3 className="text-white font-black text-xl">{name}</h3>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${contract.deployed ? 'text-emerald-500' : 'text-red-400'}`}>
                    {contract.deployed ? 'On-Chain Verified' : 'Missing From Ledger'}
                  </p>
                </div>
              </div>
              {contract.address && (
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-[#0b0c10] px-4 py-3 rounded-xl text-xs font-mono truncate border border-[#45a29e]/20">{contract.address}</code>
                  <button onClick={() => copyAddress(contract.address)} className="p-3 bg-[#0b0c10] border border-[#45a29e]/30 text-[#45a29e]">
                    {copied === contract.address ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
