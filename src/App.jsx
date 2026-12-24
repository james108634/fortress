import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from './lib/query-client';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { BearTrapProvider } from './beartrap/BearTrapContext.jsx';
import { Toaster } from './components/ui/toaster';
import AlfredConcierge from './components/alfred/AlfredConcierge';
import FeatureUnavailable from './components/FeatureUnavailable';

import Activity from './pages/Activity';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import BondDashboard from './pages/BondDashboard';
import BondMarket from './pages/BondMarket';
import Dashboard from './pages/Dashboard';
import DeploymentStatus from './pages/DeploymentStatus';
import Documents from './pages/Documents';
import Exchange from './pages/Exchange';
import FounderGate from './pages/FounderGate';
import FarmAnalytics from './pages/FarmAnalytics';
import FoundersDecree from './pages/FoundersDecree';
import Governance from './pages/Governance';
import Home from './pages/Home';
import Liquidity from './pages/Liquidity';
import LiquidityFarms from './pages/LiquidityFarms';
import LiquidityPools from './pages/LiquidityPools';
import LiquidityProvider from './pages/LiquidityProvider';
import Mint from './pages/Mint';
import MultiChainPortfolio from './pages/MultiChainPortfolio';
import NFTInsights from './pages/NFTInsights';
import NFTMarketplace from './pages/NFTMarketplace';
import NFTs from './pages/NFTs';
import Portfolio from './pages/Portfolio';
import PortfolioDashboard from './pages/PortfolioDashboard';
import Rebalance from './pages/Rebalance';
import Register from './pages/Register';
import SecurityAudit from './pages/SecurityAudit';
import SeedLiquidity from './pages/SeedLiquidity';
import Staking from './pages/Staking';
import StakingDashboard from './pages/StakingDashboard';
import Tokenomics from './pages/Tokenomics';
import Whitepaper from './pages/Whitepaper';

function ProtectedFallback() {
  const { isLoadingAuth } = useAuth();
  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#050507]">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500" role="status">
          Restoring Fortress session
        </p>
      </div>
    );
  }
  return <FeatureUnavailable />;
}

function FortressRoutes() {
  const auth = useAuth();
  const userLayer = auth.user?.tier === 'FOUNDER' ? 1 : auth.user?.tier === 'ADMIN' ? 2 : 3;

  return (
    <BearTrapProvider user={auth.user} isAuthenticated={auth.isAuthenticated} sessionEvent={auth.sessionEvent}>
      {auth.isAuthenticated && auth.user && !auth.isLoadingAuth && (
        <AlfredConcierge
          key={`${auth.user.id}:${auth.sessionEvent.id}`}
          user={auth.user}
          userLayer={userLayer}
          sessionEvent={auth.sessionEvent}
        />
      )}
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/beartrap" element={<Dashboard />} />
        <Route path="/vault" element={<Dashboard />} />
        <Route path="/exchange" element={<Exchange />} />
        <Route path="/founder-gate" element={<FounderGate />} />
        <Route path="/trade" element={<Navigate to="/exchange" replace />} />

        <Route path="/activity" element={<Activity />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/bonds" element={<BondDashboard />} />
        <Route path="/bond-dashboard" element={<BondDashboard />} />
        <Route path="/bond-market" element={<BondMarket />} />
        <Route path="/deployment-status" element={<DeploymentStatus />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/farm-analytics" element={<FarmAnalytics />} />
        <Route path="/founders-decree" element={<FoundersDecree />} />
        <Route path="/governance" element={<Governance />} />
        <Route path="/liquidity" element={<Liquidity />} />
        <Route path="/farms" element={<LiquidityFarms />} />
        <Route path="/liquidity-farms" element={<LiquidityFarms />} />
        <Route path="/pools" element={<LiquidityPools />} />
        <Route path="/liquidity-pools" element={<LiquidityPools />} />
        <Route path="/liquidity-provider" element={<LiquidityProvider />} />
        <Route path="/mint" element={<Mint />} />
        <Route path="/multichain-portfolio" element={<MultiChainPortfolio />} />
        <Route path="/multi-chain-portfolio" element={<MultiChainPortfolio />} />
        <Route path="/nft-insights" element={<NFTInsights />} />
        <Route path="/nft-marketplace" element={<NFTMarketplace />} />
        <Route path="/nfts" element={<NFTs />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/portfolio-dashboard" element={<PortfolioDashboard />} />
        <Route path="/rebalance" element={<Rebalance />} />
        <Route path="/security-audit" element={<SecurityAudit />} />
        <Route path="/seed-liquidity" element={<SeedLiquidity />} />
        <Route path="/staking" element={<Staking />} />
        <Route path="/staking-dashboard" element={<StakingDashboard />} />
        <Route path="/tokenomics" element={<Tokenomics />} />
        <Route path="/whitepaper" element={<Whitepaper />} />

        <Route path="/verify-email" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/registration" element={<Navigate to="/register" replace />} />
        <Route path="/login" element={<Register />} />
        <Route path="/alfred" element={<Navigate to="/dashboard?assistant=open" replace />} />
        <Route path="*" element={<ProtectedFallback />} />
      </Routes>
    </BearTrapProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <FortressRoutes />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}
