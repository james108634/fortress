import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, KeyRound } from "lucide-react";
import { useAuth } from "../lib/AuthContext";

export default function FounderGate() {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshSession } = useAuth();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/founder-access", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: key.trim() }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.error || "Access denied.");
      }
      await refreshSession();
      navigate("/exchange", { replace: true });
    } catch (err) {
      setError(err.message || "Access denied.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0a0a0f]/95 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-black" />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-wider text-white">
              Founder Gate
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500">
              Direct Exchange Entry
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
              Founder Access Key
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Paste your founder key"
                autoComplete="off"
                required
                className="w-full rounded-xl border border-white/10 bg-black/50 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !key.trim()}
            className="w-full rounded-xl bg-amber-500 py-3 text-xs font-black uppercase tracking-widest text-black hover:bg-amber-400 disabled:opacity-50 transition-all"
          >
            {submitting ? "Verifying..." : "Enter Exchange"}
          </button>
        </form>
      </div>
    </div>
  );
}
