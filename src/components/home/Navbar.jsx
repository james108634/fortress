import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useWallet } from "../../hooks/useWallet";
import { useAuth } from "../../lib/AuthContext";
import { Menu, X, Wallet, ArrowDownUp, ChevronDown, ShieldCheck, LogOut } from "lucide-react";
import NotificationCenter from "../notifications/NotificationCenter";

export const STELLAR_CONFIG = {
  networkPassphrase: "Public Global Stellar Network ; September 2015",
  horizonUrl: "https://horizon.stellar.org",
  allowHttp: false,
};

const navLinks = [
  { label: "Exchange",            to: "/exchange" },
  { label: "Dashboard",           to: "/dashboard" },
  { label: "Vault",               to: "/vault" },
  { label: "Mint",                to: "/mint" },
  { label: "Staking",             to: "/staking" },
  { label: "Staking Dashboard",   to: "/staking-dashboard" },
  { label: "Bonds",               to: "/bonds" },
  { label: "Bond Market",         to: "/bond-market" },
  { label: "Markets",             to: "/dashboard" },
  { label: "Governance",          to: "/governance" },
  { label: "Analytics",           to: "/analytics" },
  { label: "Pools",               to: "/pools" },
  { label: "Farms",               to: "/farms" },
  { label: "Farm Analytics",      to: "/farm-analytics" },
  { label: "Liquidity",           to: "/liquidity" },
  { label: "Liquidity Provider",  to: "/liquidity-provider" },
  { label: "Seed Liquidity",      to: "/seed-liquidity" },
  { label: "Portfolio",           to: "/portfolio" },
  { label: "Portfolio Dashboard", to: "/portfolio-dashboard" },
  { label: "Multi-Chain",         to: "/multichain-portfolio" },
  { label: "NFTs",                to: "/nfts" },
  { label: "NFT Marketplace",     to: "/nft-marketplace" },
  { label: "Insights",            to: "/nft-insights" },
  { label: "Equilibrium",         to: "/rebalance" },
  { label: "Activity",            to: "/activity" },
  { label: "Alerts",              to: "/alerts" },
  { label: "Whitepaper",          to: "/whitepaper" },
  { label: "Tokenomics",          to: "/tokenomics" },
  { label: "Founders Decree",     to: "/founders-decree" },
  { label: "Documents",           to: "/documents" },
  { label: "Security Audit",      to: "/security-audit" },
  { label: "Deployment Status",   to: "/deployment-status" },
];

function shortAddr(addr) {
  if (!addr) return "";
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const wallet = useWallet();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  async function handleSignOut() {
    try {
      await logout();
    } catch {
      // The local Fortress and BearTrap session is cleared even if the server is unavailable.
    } finally {
      navigate('/home', { replace: true });
    }
  }

  useEffect(() => {
    const handleResize = () => { if (window.innerWidth > 1280) setOpen(false); };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white/5 bg-[#050507]/80 backdrop-blur-2xl">
        <div className="max-w-[1540px] mx-auto px-6 h-20 flex items-center justify-between">
          
          <Link to="/" className="flex items-center gap-3 shrink-0 group transition-all">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/10 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6 text-black" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tighter text-white uppercase italic">
                The <span className="text-amber-500">Fortress</span>
              </span>
              <p className="text-[8px] text-slate-600 font-black uppercase tracking-[0.3em] -mt-1">Sept 2015 Mainnet</p>
            </div>
          </Link>

          <div className="hidden xl:flex items-center gap-1.5 bg-white/[0.01] border border-white/5 p-1 rounded-2xl">
            {navLinks.slice(0, 5).map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    isActive 
                      ? "bg-amber-500 text-black shadow-lg shadow-amber-500/10" 
                      : "text-slate-400 hover:text-white hover:bg-white/[0.02]"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {navLinks.length > 5 && (
              <div className="relative group/drop">
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/[0.02] transition-all">
                  More <ChevronDown className="w-3 h-3 group-hover/drop:rotate-180 transition-transform" />
                </button>
                <div className="absolute top-full right-0 mt-2 w-64 max-h-[70vh] overflow-y-auto bg-[#0a0a0f]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl p-2 opacity-0 invisible group-hover/drop:opacity-100 group-hover/drop:visible transition-all duration-200">
                  {navLinks.slice(5).map((link) => (
                    <NavLink
                      key={link.label}
                      to={link.to}
                      className={({ isActive }) =>
                        `flex items-center w-full px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          isActive ? "bg-amber-500 text-black" : "text-slate-400 hover:text-white hover:bg-white/[0.02]"
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/exchange"
              className="hidden sm:flex items-center justify-center w-11 h-11 rounded-xl bg-white/[0.02] border border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all"
              aria-label="Open exchange"
            >
              <ArrowDownUp className="w-4 h-4" />
            </Link>

            <NotificationCenter />

            <Link
              to="/vault"
              className={`flex items-center gap-3 px-5 py-2.5 rounded-xl transition-all border shadow-2xl ${
                wallet.isConnected
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/20"
                  : "bg-blue-600 border-blue-500 text-white shadow-blue-600/20 hover:bg-blue-500"
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-widest">
                {wallet.isConnected ? shortAddr(wallet.address) : "BearTrap"}
              </span>
            </Link>

            {isAuthenticated && (
              <button type="button" onClick={handleSignOut} className="hidden lg:inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:border-red-400/30 hover:text-red-300" aria-label="Sign out of The Fortress">
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            )}

            {!isAuthenticated && (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="rounded-xl border border-white/10 px-3 py-2.5 text-[9px] font-black uppercase tracking-widest text-slate-300 hover:border-[#66fcf1]/40 hover:text-white">Sign in</Link>
                <Link to="/register" className="rounded-xl bg-[#66fcf1] px-3 py-2.5 text-[9px] font-black uppercase tracking-widest text-[#0b0c10] hover:bg-[#45a29e]">Create account</Link>
              </div>
            )}

            <button 
              className="xl:hidden p-2 text-slate-500 hover:text-white transition-colors" 
              onClick={() => setOpen(!open)}
            >
              {open ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="xl:hidden fixed inset-0 top-20 bg-[#050507]/98 backdrop-blur-3xl overflow-y-auto pb-32 animate-in fade-in">
            <div className="px-8 py-10 space-y-4">
              <Link
                to="/exchange"
                className="block w-full p-4 text-2xl font-black text-amber-500 uppercase tracking-tighter hover:text-amber-400 transition-colors border-b border-amber-500/10"
                onClick={() => setOpen(false)}
              >
                Open Exchange
              </Link>
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  className="block w-full p-4 text-2xl font-black text-white uppercase tracking-tighter hover:text-amber-500 transition-colors border-b border-white/[0.02]"
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
              {isAuthenticated && (
                <button type="button" onClick={handleSignOut} className="block w-full border-b border-white/[0.02] p-4 text-left text-2xl font-black uppercase tracking-tighter text-red-300" aria-label="Sign out of The Fortress">
                  Sign out
                </button>
              )}
              {!isAuthenticated && (
                <div className="grid grid-cols-2 gap-3 pt-3">
                  <Link to="/login" className="rounded-xl border border-white/10 p-4 text-center text-sm font-black uppercase tracking-widest text-white" onClick={() => setOpen(false)}>Sign in</Link>
                  <Link to="/register" className="rounded-xl bg-[#66fcf1] p-4 text-center text-sm font-black uppercase tracking-widest text-[#0b0c10]" onClick={() => setOpen(false)}>Register</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

    </>
  );
}
