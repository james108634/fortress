/**
 * THE FORTRESS - PAGE 39: SeedLiquidity
 * Location: /home/zvhsjyvye6f7/fortress/src/pages/SeedLiquidity.js
 * Logic: Genesis protocol for bootstrapping Stellar native AMM pools.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Standardized to Fortress Production Aesthetic (#0b0c10).
 * - Migrated to unified fortressClient and hardened Mainnet issuers.
 * - Pure JavaScript Migration // Fortress UI Standardization.
 */

import React, { useState } from "react";
import { fortressClient } from "../api/fortressClient";
import Navbar from "../components/home/Navbar";
import { useWallet } from "../hooks/useWallet";
import { submitTransaction } from "../lib/stellarTx";
import { Droplets, CheckCircle2, AlertTriangle, Loader2, Zap, ShieldCheck } from "lucide-react";

const PAIRS = [
  { label: "CVT / XLM",  assetA: "CVT", assetB: "XLM",  assetBIssuer: null },
  { label: "CVT / USDC", assetA: "CVT", assetB: "USDC", assetBIssuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN" },
];

const STEPS = [
  { id: 1, label: "Trustline Init", desc: "Establishing ledger authorization for liquidity pool shares." },
  { id: 2, label: "Genesis Deposit", desc: "Seeding protocol reserves and defining initial market parity." },
];

export default function SeedLiquidity() {
  const wallet = useWallet();

  const [pair,      setPair]      = useState(PAIRS[0]);
  const [cvtIssuer, setCvtIssuer] = useState("GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND");
  const [amountA,   setAmountA]   = useState("");
  const [amountB,   setAmountB]   = useState("");
  const [step,      setStep]      = useState(1);
  const [loading,   setLoading]   = useState(false);
  const [status,    setStatus]    = useState(null);
  const [txHash,    setTxHash]    = useState(null);

  const impliedPrice =
    amountA && amountB
      ? (parseFloat(amountB) / parseFloat(amountA)).toFixed(6)
      : null;

  /**
   * EXECUTE_GENESIS_PROTOCOL
   * Logic: Requests prepared XDR from unified backend and initiates non-custodial signature.
   */
  async function handleStep() {
    if (!wallet.address || !cvtIssuer) return;
    setLoading(true);
    setStatus(null);
    try {
      // Logic: Request Genesis XDR from the unified Fortress backend
      const res = await fortressClient.submitTransaction(JSON.stringify({
        action:         step === 1 ? "CREATE_AMM_TRUSTLINE" : "AMM_GENESIS_DEPOSIT",
        wallet_address: wallet.address,
        asset_a_code:   pair.assetA,
        asset_a_issuer: cvtIssuer,
        asset_b_code:   pair.assetB,
        asset_b_issuer: pair.assetBIssuer,
        amount_a:       amountA,
        amount_b:       amountB,
      }));

      const xdr = res.xdr; 
      if (!xdr) throw new Error("Genesis XDR reconciliation failed. Verify backend mapping.");

      setStatus({ type: "info", msg: "Awaiting local BearTrap signature..." });

      const signed = await wallet.signTransaction(xdr, {
        networkPassphrase: "Public Global Stellar Network ; September 2015"
      });
      const submitted = await submitTransaction(signed);
      setTxHash(submitted.hash);

      if (step === 1) {
        setStatus({ type: "success", msg: "Trustline anchored. Ready for Genesis Deposit." });
        setStep(2);
      } else {
        setStatus({ type: "success", msg: "Protocol reserves seeded. Market is now live." });
      }
    } catch (e) {
      console.error("Genesis Error:", e);
      setStatus({ type: "error", msg: e.message || "Ledger communication failure." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] selection:bg-[#66fcf1]/30 font-inter">
      <Navbar />
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-xl mx-auto space-y-10">

          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-[2rem] bg-[#66fcf1]/10 border border-[#66fcf1]/20 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(102,252,241,0.1)]">
              <Droplets className="w-8 h-8 text-[#66fcf1]" />
            </div>
            <div className="space-y-1">
                <h1 className="text-4xl font-black tracking-tighter uppercase italic text-white">Genesis</h1>
                <p className="text-[#45a29e] text-[10px] font-black uppercase tracking-[0.3em]">
                    Liquidity Bootstrapping Protocol �� Mainnet Initialization
                </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {STEPS.map((s) => (
              <div key={s.id} className={`p-4 rounded-2xl border transition-all duration-500 shadow-lg ${
                step === s.id ? "bg-[#1f2833] border-[#66fcf1]/50" : 
                step > s.id ? "bg-emerald-900/10 border-emerald-500/30 opacity-60" : "bg-[#1f2833]/20 border-[#45a29e]/10 opacity-30"
              }`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${
                    step >= s.id ? "bg-[#66fcf1] text-[#0b0c10]" : "bg-[#45a29e]/10 text-[#45a29e]"
                  }`}>
                    {step > s.id ? <CheckCircle2 className="w-3 h-3" /> : s.id}
                  </div>
                  <span className={`text-[11px] font-black uppercase tracking-widest ${step === s.id ? "text-white" : "text-[#45a29e]"}`}>
                    {s.label}
                  </span>
                </div>
                <p className="text-[10px] text-[#45a29e] leading-relaxed font-bold uppercase opacity-80">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#1f2833] border border-[#45a29e]/30 rounded-[2.5rem] p-8 space-y-8 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            
            <div className="space-y-3">
              <label className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest ml-1">Instrument Pair</label>
              <div className="grid grid-cols-2 gap-3">
                {PAIRS.map(p => (
                  <button
                    key={p.label}
                    onClick={() => setPair(p)}
                    className={`py-4 rounded-2xl border text-[11px] font-black uppercase tracking-[0.2em] transition-all ${
                      pair.label === p.label
                        ? "bg-[#66fcf1] border-[#66fcf1] text-[#0b0c10] shadow-lg shadow-[#66fcf1]/10"
                        : "bg-[#0b0c10] border-[#45a29e]/30 text-[#45a29e] hover:border-[#66fcf1]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest ml-1">CVT Issuing Protocol Address</label>
              <div className="relative">
                <input
                    type="text"
                    value={cvtIssuer}
                    onChange={e => setCvtIssuer(e.target.value)}
                    placeholder="G... (CVT Master Public Key)"
                    className="w-full bg-[#0b0c10] border border-[#45a29e]/20 rounded-2xl px-5 py-4 text-[#66fcf1] font-mono text-xs outline-none focus:border-[#66fcf1]/50 transition-all shadow-inner"
                />
                <Zap className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#45a29e] opacity-20" />
              </div>
            </div>

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#45a29e] uppercase tracking-widest ml-1">CVT Reserve</label>
                    <input
                      type="number"
                      value={amountA}
                      onChange={e => setAmountA(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-[#0b0c10] border border-[#45a29e]/20 rounded-2xl px-5 py-4 text-white text-xl font-black outline-none shadow-inner"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-[#45a29e] uppercase tracking-widest ml-1">{pair.assetB} Reserve</label>
                    <input
                      type="number"
                      value={amountB}
                      onChange={e => setAmountB(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-[#0b0c10] border border-[#45a29e]/20 rounded-2xl px-5 py-4 text-white text-xl font-black outline-none shadow-inner"
                    />
                  </div>
                </div>

                {impliedPrice && (
                  <div className="bg-[#66fcf1]/5 border border-[#66fcf1]/20 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#66fcf1]" />
                        <span className="text-[10px] font-black text-[#45a29e] uppercase tracking-widest">Implied Parity</span>
                    </div>
                    <span className="text-[#66fcf1] font-black text-sm tracking-tight">1 CVT = {impliedPrice} {pair.assetB}</span>
                  </div>
                )}
              </div>
            )}

            {status && (
              <div className={`p-4 rounded-2xl border text-[11px] font-bold uppercase tracking-widest flex items-center gap-3 ${
                status.type === "error" ? "bg-red-900/20 border-red-500/30 text-red-400" :
                status.type === "success" ? "bg-emerald-900/20 border-emerald-500/30 text-emerald-400" :
                "bg-[#66fcf1]/10 border-[#66fcf1]/20 text-[#66fcf1]"
              }`}>
                {status.type === "error" ? <AlertTriangle className="w-4 h-4" /> : 
                 status.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <Loader2 className="w-4 h-4 animate-spin" />}
                {status.msg}
              </div>
            )}

            <button
              onClick={handleStep}
              disabled={loading || !wallet.address || !cvtIssuer || (step === 2 && (!amountA || !amountB))}
              className="w-full py-5 bg-[#66fcf1] hover:bg-[#45a29e] disabled:opacity-20 text-[#0b0c10] font-black uppercase tracking-[0.2em] text-[11px] rounded-2xl transition-all shadow-lg shadow-[#66fcf1]/10"
            >
              {loading ? "Processing Genesis..." : step === 1 ? "Initialize Protocol Trustline" : "Execute Genesis Deposit"}
            </button>

          </div>

          <div className="text-center opacity-40">
             <p className="text-[#45a29e] text-[9px] font-black uppercase tracking-[0.4em]">
                Uses Stellar Native Protocol 18 �� Liquidity is provisioned via non-custodial XDR signature
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
