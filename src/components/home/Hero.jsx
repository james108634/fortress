/**
 * Hero.jsx
 * The primary entry coordinate for The Fortress.
 * Grounding: Public Global Stellar Network ; September 2015
 * Focus: High-integrity trading and Beartrap multi-chain interoperability.
 * Hardening: Stripped explicit TypeScript constraints to guarantee error-free production runtime compilation.
 */

import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  ShieldCheck, 
  Activity 
} from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 overflow-hidden bg-[#050508]">
      {/* Structural Background Layers */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Dynamic Auras */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-amber-500/[0.03] rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-blue-600/[0.03] rounded-full blur-[100px]" />
        
        {/* Architectural Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center z-10">
        {/* Protocol Attestation Badge */}
        <div className="inline-flex items-center gap-3 bg-[#0d0d14] border border-amber-500/20 text-amber-500 text-[10px] font-black uppercase tracking-[0.3em] px-6 py-2.5 rounded-full mb-10 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-1000">
          <ShieldCheck className="w-3.5 h-3.5" />
          Stellar CVT / XLM / USDC · LOBSTR signing
        </div>

        {/* The Core Directive */}
        <h1 className="text-6xl sm:text-7xl lg:text-9xl font-black tracking-tighter leading-[0.9] mb-8 text-white">
          UNYIELDING
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-600">
            CONVICTION.
          </span>
        </h1>

        <p className="text-slate-500 text-lg sm:text-xl max-w-3xl mx-auto mb-12 leading-relaxed font-medium italic">
          Explore the Fortress exchange using live Stellar path quotes and LOBSTR wallet signatures. The Fortress never holds your private key.
        </p>

        {/* Command Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-20">
          <Link 
            to="/exchange"
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-widest px-10 py-5 rounded-2xl text-xs transition-all hover:scale-105 shadow-2xl shadow-amber-500/20 active:scale-95"
          >
            Open Exchange
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link 
            to="/dashboard" 
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-white/[0.02] border border-white/10 hover:border-amber-500/30 text-white font-black uppercase tracking-widest px-10 py-5 rounded-2xl text-xs transition-all hover:bg-white/[0.05] active:scale-95"
          >
            <Activity className="w-4 h-4" />
            Open Dashboard
          </Link>
        </div>

        {/* Operational Trust Matrix */}
        <div className="flex flex-wrap items-center justify-center gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">
          <div className="flex items-center gap-3 group transition-colors hover:text-white">
            <ShieldCheck className="w-4 h-4 text-amber-500/50 group-hover:text-amber-500" />
            Live reference market data
          </div>
          <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-800" />
          <div className="flex items-center gap-3 group transition-colors hover:text-white">
            <ShieldCheck className="w-4 h-4 text-amber-500/50 group-hover:text-amber-500" />
            No fabricated balances or fills
          </div>
          <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-800" />
          <div className="flex items-center gap-3 group transition-colors hover:text-white">
            <Activity className="w-4 h-4 text-amber-500/50 group-hover:text-amber-500" />
            You approve each swap
          </div>
        </div>
      </div>

      {/* Decorative Structural Accents */}
      <div className="absolute bottom-10 left-10 opacity-20 hidden lg:block">
        <p className="text-[9px] text-slate-600 font-mono vertical-text tracking-widest">
          SECURE_UPLINK_ESTABLISHED // PORT: 443
        </p>
      </div>
    </section>
  );
}
