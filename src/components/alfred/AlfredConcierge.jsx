import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, X, Maximize2 } from 'lucide-react';
import AlfredChat from './AlfredChat';

export default function AlfredConcierge({ user, userLayer, sessionEvent }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="fixed bottom-5 right-5 z-[120]">
      <section className={`${open ? 'mb-3' : 'hidden'} w-[min(94vw,28rem)] overflow-hidden rounded-2xl border border-[#45a29e]/40 bg-[#0b0c10] shadow-2xl`} aria-label="A.L.F.R.E.D. exchange companion" aria-hidden={!open}>
          <header className="flex items-center justify-between border-b border-[#45a29e]/20 bg-[#1f2833] px-4 py-3">
            <span className="text-xs font-black uppercase tracking-widest text-[#66fcf1]">A.L.F.R.E.D. · Fortress session</span>
            <div className="flex items-center gap-2">
              <Link to="/alfred" className="rounded-lg p-1.5 text-[#c5c6c7] hover:text-[#66fcf1]" aria-label="Focus A.L.F.R.E.D. companion">
                <Maximize2 size={16} />
              </Link>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-[#c5c6c7] hover:text-white" aria-label="Minimize A.L.F.R.E.D. companion">
                <X size={16} />
              </button>
            </div>
          </header>
          <AlfredChat user={user} userLayer={userLayer} sessionEvent={sessionEvent} compact />
      </section>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Minimize A.L.F.R.E.D. companion' : 'Open A.L.F.R.E.D. companion'}
        className="ml-auto flex items-center gap-2 rounded-full bg-[#66fcf1] px-5 py-3 text-xs font-black uppercase tracking-widest text-[#0b0c10] shadow-xl shadow-black/40 transition-colors hover:bg-[#45a29e]"
      >
        {open ? <X size={16} /> : <Bot size={16} />}
        {open ? 'Minimize Alfred' : 'Ask Alfred'}
      </button>
    </div>
  );
}
