import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import Navbar from "../components/home/Navbar";
import Hero from "../components/home/Hero";
import Markets from "../components/home/Markets";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7]">
      <Navbar />
      <Hero />
      <main className="mx-auto max-w-7xl px-6 pb-16 pt-32">
        <section className="mx-auto max-w-4xl rounded-3xl border border-amber-500/20 bg-[#1f2833] p-8 text-center sm:p-12">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-300" />
          <p className="mt-5 text-[10px] font-black uppercase tracking-[0.3em] text-amber-300">Stellar exchange beta</p>
          <h1 className="mt-3 text-4xl font-black uppercase italic tracking-tighter text-white sm:text-5xl">The Fortress</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300">
            The Stellar Exchange requests live CVT, XLM, and USDC path quotes and uses your connected LOBSTR wallet for signatures. The Fortress never receives or stores your private key. Cross-chain swaps, staking, and vault actions remain unavailable.
          </p>
          <p className="mt-3 text-xs leading-6 text-slate-400">Review the asset, issuer, quote, minimum receive amount, and wallet signing prompt before confirming a swap.</p>
          <Link to="/exchange" className="mt-7 inline-flex rounded-xl bg-[#66fcf1] px-5 py-3 text-xs font-black uppercase tracking-widest text-[#0b0c10] hover:bg-[#45a29e]">
            Open exchange
          </Link>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link to="/login" className="inline-flex rounded-xl border border-white/15 px-5 py-3 text-xs font-black uppercase tracking-widest text-white hover:border-[#66fcf1]/50">Owner / account sign in</Link>
            <Link to="/register" className="inline-flex rounded-xl border border-[#66fcf1]/30 px-5 py-3 text-xs font-black uppercase tracking-widest text-[#66fcf1] hover:bg-[#66fcf1]/10">Create account</Link>
          </div>
        </section>
      </main>
      <Markets />
    </div>
  );
}
