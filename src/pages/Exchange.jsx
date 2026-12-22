import Navbar from '../components/home/Navbar';
import SwapInterface from '../components/trade/SwapInterface';

export default function Exchange() {
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-28">
        <header className="mx-auto mb-8 max-w-2xl text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#66fcf1]">Stellar main exchange</p>
          <h1 className="mt-3 text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">Exchange</h1>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            Live Stellar path quotes support CVT, XLM, and USDC when the ledger has a route. Sign with your connected LOBSTR wallet; Fortress never receives or stores your private key. Check the asset, issuer, route, and minimum received amount before signing.
          </p>
        </header>
        <SwapInterface />
      </main>
    </div>
  );
}
