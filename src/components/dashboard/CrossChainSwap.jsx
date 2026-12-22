import { ArrowDownUp, ShieldCheck, Zap } from "lucide-react";

const ASSETS = ["CVT", "XLM", "BTC", "ETH", "PI"];

export default function CrossChainSwap() {
  return (
    <section className="mx-auto max-w-xl space-y-6 rounded-3xl border border-blue-500/20 bg-[#0b0c10] p-6 text-white">
      <header className="flex items-center gap-3"><Zap className="h-6 w-6 text-blue-400" /><div><h2 className="font-black tracking-widest">BEARTRAP</h2><p className="text-xs text-slate-400">Non-custodial wallet tooling</p></div></header>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3"><select aria-label="Source asset" className="rounded-xl bg-slate-900 p-3">{ASSETS.map((asset) => <option key={asset}>{asset}</option>)}</select><ArrowDownUp className="h-4 w-4 text-slate-400" /><select aria-label="Destination asset" className="rounded-xl bg-slate-900 p-3">{ASSETS.map((asset) => <option key={asset}>{asset}</option>)}</select></div>
      <div className="rounded-2xl border border-white/10 p-4"><p className="font-bold">Swap quotes unavailable</p><p className="mt-2 text-sm text-slate-400">No verified routing or settlement integration is configured. Swap execution is disabled.</p></div>
      <p className="flex items-center gap-2 text-xs text-emerald-300"><ShieldCheck className="h-4 w-4" />Private keys remain in the user’s device. BearTrap never holds keys.</p>
    </section>
  );
}
