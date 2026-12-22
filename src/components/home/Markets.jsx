import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, Globe, Search, TrendingDown, TrendingUp } from "lucide-react";

export default function MarketMonitor() {
  const [search, setSearch] = useState("");
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [marketSource, setMarketSource] = useState("");
  const [marketDataStale, setMarketDataStale] = useState(false);
  const [marketCacheTimestamp, setMarketCacheTimestamp] = useState("");

  useEffect(() => {
    let active = true;
    async function loadMarkets() {
      try {
        const response = await fetch("/api/market-data", { cache: "no-store" });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Reference market data is unavailable.");
        if (active) {
          setMarkets(Array.isArray(result.markets) ? result.markets : []);
          setMarketSource(typeof result.source === "string" ? result.source : "");
          setMarketDataStale(response.headers.get("X-Market-Data-Stale") === "true");
          setMarketCacheTimestamp(response.headers.get("X-Market-Data-Cached-At") || "");
          setError("");
        }
      } catch {
        if (active) {
          setMarkets([]);
          setMarketSource("");
          setMarketDataStale(false);
          setMarketCacheTimestamp("");
          setError("Reference market data is unavailable. No estimated prices are shown.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMarkets();
    const timer = window.setInterval(loadMarkets, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const filteredMarkets = useMemo(() => {
    const query = search.toLowerCase();
    return markets.filter((market) =>
      market.name.toLowerCase().includes(query) || market.ticker.toLowerCase().includes(query)
    );
  }, [markets, search]);

  const latestUpdate = markets.length
    ? Math.min(...markets.map((market) => market.updatedAt).filter(Number.isFinite)) * 1000
    : null;
  const formatUsd = (value) => Number.isFinite(value)
    ? new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 6
      }).format(value)
    : "—";
  const formatVolume = (value) => Number.isFinite(value)
    ? new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 2 }).format(value) + " USD"
    : "—";

  return (
    <section id="markets" className="py-24 bg-[#050508] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/[0.02] blur-[120px] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-amber-500/50" />
              <span className="text-amber-500 text-[10px] font-black uppercase tracking-[0.4em]">Reference Market Data</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tighter">
              Market <span className="text-slate-500">Overview</span>
            </h2>
          </div>
          <div className="relative w-full md:w-80 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-amber-500 transition-colors" />
            <input
              type="text"
              placeholder="Search ticker..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white text-xs font-bold outline-none focus:border-amber-500/30 focus:bg-white/[0.04] transition-all"
            />
          </div>
        </div>

        <div className="bg-[#0d0d14] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.03] bg-white/[0.01]">
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-600">Asset</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-600">Reference Price</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-600">24H Change</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-600 hidden lg:table-cell">Aggregate 24H Volume</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-600">Data Type</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.02]">
                {filteredMarkets.map((market) => {
                  const change = market.change24hPct;
                  const positive = Number.isFinite(change) && change >= 0;
                  return (
                    <tr key={market.ticker} className="hover:bg-white/[0.01] transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-black border border-white/10 flex items-center justify-center">
                            <span className="text-white font-black text-xs">{market.ticker.charAt(0)}</span>
                          </div>
                          <div>
                            <div className="text-white font-black text-sm tracking-tight">{market.name}</div>
                            <div className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">{market.ticker}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right text-white font-mono font-bold text-sm">
                        {formatUsd(market.priceUsd)}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <span className={"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-black text-[10px] border " +
                          (positive ? "text-emerald-500 bg-emerald-500/5 border-emerald-500/10" : "text-rose-500 bg-rose-500/5 border-rose-500/10")}>
                          {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {Number.isFinite(change) ? Math.abs(change).toFixed(2) + "%" : "—"}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right hidden lg:table-cell text-slate-500 font-mono text-[11px] font-bold">
                        {formatVolume(market.volume24hUsd)}
                      </td>
                      <td className="px-8 py-5 text-right text-slate-600 text-[9px] font-black uppercase tracking-widest">Aggregate</td>
                      <td className="px-8 py-5 text-right">
                        <Link to="/exchange" className="inline-flex rounded-lg border border-amber-500/20 px-3 py-2 text-[9px] font-black uppercase tracking-widest text-amber-400 hover:bg-amber-500/10">
                          Open exchange
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {!loading && filteredMarkets.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-8 py-12 text-center text-sm text-slate-500">
                      {error || "No matching reference markets are available."}
                    </td>
                  </tr>
                )}
                {loading && (
                  <tr>
                    <td colSpan="6" className="px-8 py-12 text-center text-sm text-slate-500" role="status">
                      Loading current reference market data…
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-5 px-8">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-slate-700" />
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
                {Number.isFinite(latestUpdate) ? "Updated " + new Date(latestUpdate).toLocaleTimeString() : "No timestamp available"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-slate-700" />
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
                Data source: {marketSource || "Unavailable"}
              </span>
            </div>
            {marketDataStale && (
              <span className="text-[9px] text-amber-500 font-black uppercase tracking-widest">
                Showing cached quotes{marketCacheTimestamp && Number.isFinite(Date.parse(marketCacheTimestamp))
                  ? " · cached " + new Date(marketCacheTimestamp).toLocaleTimeString()
                  : ""}
              </span>
            )}
          </div>
          <span className="text-slate-600 text-[9px] font-black uppercase tracking-widest text-center">
            Aggregate quotes are not Fortress executable order prices.
          </span>
        </div>
      </div>
    </section>
  );
}
