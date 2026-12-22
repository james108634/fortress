import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export default function UserNotRegisteredError() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-[#050507] p-6 text-slate-200">
      <section className="w-full max-w-xl rounded-3xl border border-[#45a29e]/20 bg-[#0a0a0f] p-8 text-center shadow-2xl">
        <ShieldCheck className="mx-auto h-12 w-12 text-[#66fcf1]" />
        <h1 className="mt-6 text-2xl font-black uppercase tracking-tight text-white">The Fortress is open</h1>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          Dashboard, exchange, staking, and vault routes are directly accessible. BearTrap is the built-in wallet engine; this release enables local Stellar signing only when an account wallet is provisioned and unlocked.
        </p>
        <Link to="/dashboard" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#66fcf1] px-5 py-3 text-xs font-black uppercase tracking-widest text-[#0b0c10]">
          Open dashboard <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
