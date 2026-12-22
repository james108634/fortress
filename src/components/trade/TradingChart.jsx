import { ShieldCheck, TrendingUp } from "lucide-react";

export default function TradingChart({ pair }) {
  const symbol = pair?.base?.code || "CVT";
  return (
    <section className="rounded-3xl border border-white/10 bg-[#0e0e16]/80 p-6 text-white">
      <div className="flex items-center gap-3">
        <TrendingUp className="h-5 w-5 text-amber-500" />
        <h3 className="text-sm font-black uppercase tracking-widest">{symbol} / USD</h3>
      </div>
      <div className="flex h-72 flex-col items-center justify-center gap-3 text-center">
        <ShieldCheck className="h-8 w-8 text-slate-500" />
        <p className="text-sm font-bold">Historical price data unavailable</p>
        <p className="max-w-md text-xs text-slate-500">No verified OHLC source is configured for this asset. No estimated or simulated prices are displayed.</p>
      </div>
    </section>
  );
}
