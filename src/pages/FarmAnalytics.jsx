import { Link } from "react-router-dom";

export default function FarmAnalytics() {
  return <main className="min-h-screen bg-[#0b0c10] p-8 pt-28 text-white"><div className="mx-auto max-w-4xl space-y-6"><Link to="/liquidity-farms" className="text-sm text-cyan-300">Return to Farms</Link><h1 className="text-3xl font-bold">Yield Analytics</h1><p className="text-slate-400">Verified historical APY, liquidity depth, and reward data are unavailable. Demo charts and sample balances are not shown.</p></div></main>;
}
