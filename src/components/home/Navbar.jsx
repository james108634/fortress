import { useState, useEffect, useRef } from "react";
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
  const [moreOpen, setMoreOpen] = useState(false);
  const navRef = useRef(null);
  const wallet = useWallet();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  async function handleSignOut() {
    try {
      await logout();
    } catch {
      // The local Fortress and BearTrap session is cleared even if the server is unavailable.
    } finally {
      setOpen(false);
      setMoreOpen(false);
      navigate("/home", { replace: true });
    }
  }

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1280) setOpen(false);
    };
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpen(false);
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-[100] border-b border-white/5 bg-[#050507]/80 backdrop-blur-2xl"
    >
      <div className="relative max-w-[1540px] mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 shrink-0 group transition-all">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/10 group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-6 h-6 text-black" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tighter text-white uppercase italic">
              The <span className="text-amber-500">Fortress</span>
            </span>
            <p className="text-[8px] text-slate-600 font-black uppercase tracking-[0.3em] -mt-1">
              Sept 2015 Mainnet
            </p>
          </div>
        </Link>

        <div className="hidden xl:flex items-center gap-1.5 bg-white/[0.01] border border-white/5 p-1 rounded-2xl">
          {navLinks.slice(0, 5).map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              onClick={() => setMoreOpen(false)}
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
            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/[0.02] transition-all"
              >
                More
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                />
              </button>

              {moreOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 max-h-[70vh] overflow-y-auto bg-[#0a0a0f]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl p-2 z-[110]">
                  {navLinks.slice(5).map((link) => (
                    <NavLink
                      key={link.label}
                      to={link.to}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center w-full px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          isActive
                            ? "bg-amber-500 text-black"
                            : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </div>
              )}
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
            <button
              type="button"
              onClick={handleSignOut}
              className="hidden lg:inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:border-red-400/30 hover:text-red-300"
              aria-label="Sign out of The Fortress"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          )}

          {!isAuthenticated && (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-xl border border-white/10 px-3 py-2.5 text-[9px] font-black uppercase tracking-widest text-slate-300 hover:border-[#66fcf1]/40 hover:text-white"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#66fcf1] px-3 py-2.5 text-[9px] font-black uppercase tracking-widest text-[#0b0c10] hover:bg-[#45a29e]"
              >
                Create account
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            className="xl:hidden p-2 text-slate-400 hover:text-white transition-colors"
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {open && (
          <div className="xl:hidden absolute top-full right-6 mt-2 w-72 max-h-[75vh] overflow-y-auto bg-[#0a0a0f]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl p-2 z-[110]">
            {navLinks.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block w-full px-4 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                    isActive
                      ? "bg-amber-500 text-black"
                      : "text-slate-300 hover:text-white hover:bg-white/[0.04]"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}

            <div className="mt-2 pt-2 border-t border-white/10">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="block w-full px-4 py-2.5 rounded-xl text-left text-[11px] font-black uppercase tracking-widest text-red-300 hover:bg-red-500/10"
                  aria-label="Sign out of The Fortress"
                >
                  Sign out
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2 p-1">
                  <Link
                    to="/login"
                    className="rounded-xl border border-white/10 py-2.5 text-center text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/[0.04]"
                    onClick={() => setOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-xl bg-[#66fcf1] py-2.5 text-center text-[10px] font-black uppercase tracking-widest text-[#0b0c10] hover:bg-[#45a29e]"
                    onClick={() => setOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
