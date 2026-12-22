import { Link } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import Navbar from "./home/Navbar";

export default function FeatureUnavailable() {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7]">
      <Navbar />
      <main className="min-h-[80vh] flex items-center justify-center px-6 pt-24 pb-12">
        <section className="w-full max-w-2xl rounded-3xl border border-amber-500/20 bg-[#1f2833] p-8 sm:p-12 text-center">
          <ShieldAlert className="mx-auto mb-6 h-10 w-10 text-amber-400" />
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            Feature unavailable
          </h1>
          <p className="mt-5 text-sm leading-7 text-slate-300">
            This release does not have a verified integration for this feature. No account balances, order activity,
            liquidity, staking rewards, or transaction results are being reported here.
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            Exchange operations are disabled until the relevant contracts, wallet flow, and settlement service have
            been independently verified.
          </p>
          <Link
            to="/dashboard"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#66fcf1] px-5 py-3 text-xs font-black uppercase tracking-widest text-[#0b0c10] hover:bg-[#45a29e]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to dashboard
          </Link>
        </section>
      </main>
    </div>
  );
}
