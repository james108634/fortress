import { Link } from "react-router-dom";
import { ArrowUpRight, ShieldAlert, Sparkles } from "lucide-react";
import Navbar from "../components/home/Navbar";
import Markets from "../components/home/Markets";
import WalletConnect from "../components/dashboard/WalletConnect";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-10 px-6 pb-20 pt-32">
        <header className="space-y-3 border-b border-[#45a29e]/30 pb-8">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#66fcf1]">The Fortress</p>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter text-white sm:text-5xl">Dashboard</h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            External reference market data is separate from live Stellar CVT, XLM, and USDC swap quotes on the Exchange page.
          </p>
        </header>

        <WalletConnect />

        <section className="grid gap-5 lg:grid-cols-2">
          <article className="rounded-3xl border border-amber-500/20 bg-[#1f2833] p-7">
            <div className="flex items-center gap-3 text-amber-300">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="text-xs font-black uppercase tracking-widest">Stellar wallet-signed swaps</h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Exchange requests path quotes for CVT, XLM, and USDC on Stellar and signs through your connected LOBSTR wallet. Routes with no live liquidity remain unavailable. Cross-chain swaps, staking, and liquidity operations are not enabled yet.
            </p>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Use only the LOBSTR account you intentionally connected. Do not send assets to a Fortress-controlled address; verify each asset and issuer in the LOBSTR signing prompt.
            </p>
          </article>

          <article className="rounded-3xl border border-[#45a29e]/30 bg-[#1f2833] p-7">
            <div className="flex items-center gap-3 text-[#66fcf1]">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-xs font-black uppercase tracking-widest">A.L.F.R.E.D. Concierge</h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Alfred follows the access rules for your authenticated Fortress session. His identity stays fixed;
              language is the only user-adjustable setting.
            </p>
            <Link to="/alfred" className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#66fcf1] hover:text-white">
              Open Alfred <ArrowUpRight className="h-4 w-4" />
            </Link>
          </article>
        </section>

        <Markets />
      </main>
    </div>
  );
}
