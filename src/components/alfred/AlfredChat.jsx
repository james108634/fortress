import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Languages, Loader2, Send, Shield } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useWallet } from '../../hooks/useWallet';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' }
];

const TIER_LABELS = { 1: 'FOUNDER', 2: 'ADMIN', 3: 'USER' };

function welcomeMessage(name, kind) {
  if (kind === 'activation' || kind === 'registration') {
    return `Welcome to The Fortress, ${name}.\n\n- Step 1: Dashboard → Markets shows external reference data, not executable swap quotes.\n- Step 2: Exchange requests live Stellar path quotes for CVT, XLM, and USDC. Connect LOBSTR and review the exact asset, route, and minimum receive amount before approving.\n- Step 3: Cross-chain swaps, staking, and liquidity actions are not enabled yet.\n- Step 4: LOBSTR signs in your wallet. The Fortress never receives or stores your private key.`;
  }
  return `Welcome back, ${name}. I’m here across your Fortress routes.\n\n- I can explain the current page and verified platform mechanics.\n- I only report market or BearTrap values supplied by current live data.\n- Your conversation stays in this active session and clears when you sign out.`;
}

export default function AlfredChat({ user, userLayer, sessionEvent, compact = false }) {
  const location = useLocation();
  const wallet = useWallet();
  const tierLabel = TIER_LABELS[userLayer] || 'USER';
  const displayName = tierLabel === 'FOUNDER'
    ? 'James'
    : (user?.username || user?.email?.split('@')[0] || 'Fortress user');
  const [messages, setMessages] = useState(() => [{
    role: 'assistant',
    content: welcomeMessage(displayName, sessionEvent?.type)
  }]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const history = messages.slice(-6).map((message) => {
      const speaker = message.role === 'assistant' ? 'A.L.F.R.E.D.' : 'User';
      return `${speaker}: ${message.content}`.slice(0, 1000);
    });
    setMessages((previous) => [...previous, { role: 'user', content: text }]);
    setInput('');
    setError('');
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;

    const context = {
      route: location.pathname,
      wallet: {
        engine: 'BearTrap',
        serviceStatus: wallet.serviceStatus,
        sessionStatus: wallet.walletStatus,
        activeChain: wallet.chain,
        addresses: wallet.addresses,
        balances: wallet.balances
          .filter((entry) => entry.ok)
          .map(({ chain, asset, balance }) => ({ chain, asset, balance }))
      }
    };

    try {
      await fetch('/api/market-data', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(9000)])
      });
    } catch {
      // Alfred receives an explicit unavailable status instead of invented quotes.
    }
    if (controller.signal.aborted) return;

    try {
      const response = await fetch('/api/alfred/chat', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history, context, language }),
        signal: controller.signal
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'A.L.F.R.E.D. could not process this request.');
      if (typeof result.reply !== 'string' || !result.reply.trim()) {
        throw new Error('A.L.F.R.E.D. returned an empty response.');
      }
      setMessages((previous) => [...previous, { role: 'assistant', content: result.reply }]);
    } catch (requestError) {
      if (requestError.name !== 'AbortError') setError(requestError.message || 'A.L.F.R.E.D. is temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={[
      'flex flex-col overflow-hidden border border-[#45a29e]/30 bg-[#0b0c10] font-inter',
      compact ? 'h-[min(68vh,34rem)] rounded-b-2xl' : 'h-[calc(100vh-220px)] min-h-[500px] rounded-3xl'
    ].join(' ')} aria-label="A.L.F.R.E.D. conversation">
      <header className="flex items-center justify-between gap-3 border-b border-[#45a29e]/20 bg-[#1f2833] px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-black uppercase tracking-widest text-[#66fcf1]">A.L.F.R.E.D. // {displayName} // {tierLabel}</p>
          <p className="mt-1 truncate text-[9px] text-slate-400">Current view: {location.pathname}</p>
        </div>
        <label className="flex shrink-0 items-center gap-2 text-[#c5c6c7]">
          <Languages className="h-4 w-4 text-[#66fcf1]" />
          <span className="sr-only">A.L.F.R.E.D. response language</span>
          <select aria-label="A.L.F.R.E.D. response language" value={language} onChange={(event) => setLanguage(event.target.value)} className="rounded-lg border border-[#45a29e]/30 bg-[#0b0c10] px-2 py-1 text-[10px] text-white focus:border-[#66fcf1] focus:outline-none">
            {LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
        </label>
      </header>

      {userLayer !== 1 && (
        <p className="border-b border-white/5 bg-black/20 px-4 py-2 text-[10px] leading-5 text-slate-400">
          Factual Fortress guidance, platform mechanics, and neutral market data only. Advice and recommendations are unavailable.
        </p>
      )}
      {userLayer === 1 && (
        <p className="border-b border-white/5 bg-black/20 px-4 py-2 text-[10px] leading-5 text-slate-400">Founder session · current view and BearTrap status are included when available.</p>
      )}

      <div aria-live="polite" className="flex-1 space-y-5 overflow-y-auto bg-[#0b0c10] px-4 py-5 sm:px-6">
        {messages.map((message, index) => (
          <div key={`${index}:${message.role}`} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {message.role === 'assistant' && (
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#45a29e]/30 bg-[#1f2833]">
                <Shield className="h-4 w-4 text-[#66fcf1]" />
              </div>
            )}
            <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${message.role === 'user' ? 'rounded-tr-none bg-[#66fcf1] font-semibold text-[#0b0c10]' : 'rounded-tl-none border border-[#45a29e]/20 bg-[#1f2833] text-[#c5c6c7]'}`}>
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && <p className="flex items-center gap-2 text-xs text-[#45a29e]" role="status"><Loader2 className="h-4 w-4 animate-spin" />A.L.F.R.E.D. is preparing a response.</p>}
        {error && <p role="alert" className="rounded-xl border border-red-700/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="border-t border-[#45a29e]/20 bg-[#1f2833]/40 p-4">
        <div className="relative flex items-center">
          <input value={input} onChange={(event) => setInput(event.target.value)} maxLength={2000} aria-label="Message A.L.F.R.E.D." placeholder={`Ask about ${location.pathname}…`} className="w-full rounded-full border border-[#45a29e]/30 bg-[#0b0c10] py-3 pl-5 pr-14 text-sm text-white outline-none placeholder-[#45a29e]/50 focus:border-[#66fcf1]/60" />
          <button type="submit" aria-label="Send message" disabled={loading || !input.trim()} className="absolute right-2 rounded-full bg-[#66fcf1] p-2.5 text-[#0b0c10] transition-colors hover:bg-[#45a29e] disabled:opacity-40">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </form>
    </section>
  );
}
