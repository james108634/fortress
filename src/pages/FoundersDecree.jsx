import React from 'react';
import { useNavigate } from 'react-router-dom';

const FoundersDecree = () => {
  const navigate = useNavigate();

  return (
    <div className="welcome-container bg-[#0b0c10] min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-2xl space-y-6">
        <h1 className="text-4xl font-black text-white uppercase tracking-tight italic">
          The Founder's Decree
        </h1>
        <div className="text-[#c5c6c7] text-sm font-medium space-y-4 text-left border border-[#45a29e]/20 p-8 rounded-3xl bg-[#1f2833]/20">
          <p><strong>The Fortress provides a limited Stellar DEX interface.</strong> XLM and USDC swaps use live Stellar path quotes and require your browser wallet to sign each transaction.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>The Fortress never receives or stores your private key. Verify each asset, route, minimum receive amount, and wallet prompt yourself.</li>
            <li>Only the shown Stellar XLM/USDC swap flow is enabled here. CVT, cross-chain swaps, order management, staking, vault, and liquidity operations are unavailable.</li>
            <li>Dashboard market quotes are reference data and are not executable swap quotes.</li>
            <li>CVT supply, issuer controls, distribution, and contract state have not been independently verified for this release.</li>
          </ul>
        </div>
        <button 
          onClick={() => navigate('/register')}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-blue-600/10"
        >
          Acknowledge & Proceed
        </button>
      </div>
    </div>
  );
};

export default FoundersDecree;
