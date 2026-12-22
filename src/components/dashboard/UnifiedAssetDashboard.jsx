import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Wallet, ShieldCheck } from "lucide-react";

const HORIZON = "https://horizon.stellar.org";

export default function UnifiedAssetDashboard({ address, onAssetsLoaded }) {
  const [assets, setAssets] = useState([]);
  const [totalUsd, setTotalUsd] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError("");
    try {
      const [accountResponse, marketResponse] = await Promise.all([
        fetch(`${HORIZON}/accounts/${encodeURIComponent(address)}`),
        fetch("/api/market-data", { headers: { Accept: "application/json" } })
      ]);
      if (!accountResponse.ok) throw new Error("The public ledger balance could not be loaded.");
      const account = await accountResponse.json();
      const marketPayload = marketResponse.ok ? await marketResponse.json() : {};
      const prices = new Map((Array.isArray(marketPayload.markets) ? marketPayload.markets : [])
        .map((entry) => [String(entry.ticker || "").toUpperCase(), Number(entry.priceUsd)])
        .filter(([, price]) => Number.isFinite(price) && price >= 0));
      const rows = (Array.isArray(account.balances) ? account.balances : []).map((balance) => {
        const symbol = balance.asset_type === "native" ? "XLM" : String(balance.asset_code || "Unknown").toUpperCase();
        const amount = Number(balance.balance);
        const price = symbol === "CVT" ? null : (prices.get(symbol) ?? null);
        return { symbol, balance: balance.balance, price, usdValue: Number.isFinite(amount) && price !== null ? amount * price : null };
      }).filter((entry) => Number(entry.balance) > 0);
      const total = rows.length && rows.every((row) => row.usdValue !== null)
        ? rows.reduce((sum, row) => sum + row.usdValue, 0)
        : null;
      setAssets(rows);
      setTotalUsd(total);
      onAssetsLoaded?.(rows);
    } catch (loadError) {
      setError(loadError.message || "Portfolio data is unavailable.");
      setAssets([]);
      setTotalUsd(null);
    } finally {
      setLoading(false);
    }
  }, [address, onAssetsLoaded]);

  useEffect(() => { load(); }, [load]);

  return (
    <section className="space-y-6 text-white">
      <div className="flex items-center justify-between rounded-3xl border border-white/10 bg-[#050507] p-6">
        <div className="flex items-center gap-3"><Wallet className="h-5 w-5 text-blue-400" /><div><h2 className="text-xs font-bold uppercase tracking-widest">Portfolio value</h2><p className="mt-2 text-3xl font-black">{totalUsd === null ? "Unavailable" : `$${totalUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}</p></div></div>
        <button onClick={load} disabled={loading || !address} className="rounded-xl border border-white/10 px-4 py-3 text-xs disabled:opacity-50"><RefreshCw className={`mr-2 inline h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh</button>
      </div>
      {error && <p role="status" className="text-sm text-amber-300">{error}</p>}
      {!error && totalUsd === null && assets.length > 0 && <p className="text-sm text-slate-400">At least one asset has no verified market reference price. No estimated portfolio total is shown.</p>}
      <div className="grid gap-4 md:grid-cols-3">{assets.map((asset) => <article key={asset.symbol} className="rounded-2xl border border-white/10 bg-[#0d0d14] p-5"><h3 className="flex items-center gap-2 font-bold">{asset.symbol}{asset.symbol === "CVT" && <ShieldCheck className="h-4 w-4 text-blue-400" />}</h3><p className="mt-4 font-mono">{asset.balance} {asset.symbol}</p><p className="mt-2 text-sm text-slate-400">{asset.usdValue === null ? "USD value unavailable" : `$${asset.usdValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}</p></article>)}</div>
    </section>
  );
}
