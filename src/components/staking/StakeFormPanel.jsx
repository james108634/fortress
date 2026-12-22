import { useState } from "react";
// Uses your Soroban RPC or SDK-generated bindings
import { cvtToken, stakingContract } from "../../lib/stellar/contracts"; 
import { useWallet } from "../../hooks/useWallet";
import { submitTransaction } from "../../lib/stellarTx";
import { Lock, Info, AlertTriangle, CheckCircle2, Loader2, Coins } from "lucide-react";

/**
 * PRODUCTION HARDENING:
 * 1. Removed all Base44 placeholders.
 * 2. Implemented dual-step logic: Approve -> Stake.
 * 3. Uses BigInt for precise token handling (7 decimals).
 */

const LOCK_PERIODS = [
  { label: "7 Days", days: 7, multiplier: 1.1 },
  { label: "30 Days", days: 30, multiplier: 1.5 },
  { label: "90 Days", days: 90, multiplier: 2.5 },
];

export default function StakeFormPanel({ userBalance = 0, cvtPrice = 0 }) {
  const [amount, setAmount] = useState("");
  const [lockPeriod, setLockPeriod] = useState(LOCK_PERIODS[1]); // Default 30 Days
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("idle"); // Fixed: Removed TypeScript generic type
  const [status, setStatus] = useState(null);
  
  const wallet = useWallet();

  // Convert float input to Stellar's 7-decimal integer (Stroops)
  const toStroops = (val) => BigInt(Math.floor(parseFloat(val || "0") * 10**7));

  const handleStake = async () => {
    if (!wallet.address) return setStatus({ type: "error", msg: "No BearTrap Stellar wallet is provisioned for this account." });
    if (!amount || parseFloat(amount) <= 0) return setStatus({ type: "error", msg: "Enter a valid amount." });

    setLoading(true);
    setStatus(null);

    try {
      const amountRaw = toStroops(amount);

      // STEP 1: APPROVE (Allow contract to spend user CVT)
      setStep("approving");
      const approveXdr = await cvtToken.approve({
        spender: stakingContract.address,
        amount: amountRaw,
        from: wallet.address
      });
      const signedApprove = await wallet.signTransaction(approveXdr);
      await submitTransaction(signedApprove);

      // STEP 2: STAKE (Call the actual staking function)
      setStep("staking");
      const stakeXdr = await stakingContract.deposit({
        user: wallet.address,
        amount: amountRaw,
        lock_days: lockPeriod.days
      });
      const signedStake = await wallet.signTransaction(stakeXdr);
      await submitTransaction(signedStake);

      setStatus({ type: "success", msg: `Successfully staked ${amount} CVT for ${lockPeriod.label}.` });
      setAmount("");
    } catch (e) { // Fixed: Removed  typing
      console.error(e);
      setStatus({ type: "error", msg: e.message || "Transaction failed." });
    } finally {
      setLoading(false);
      setStep("idle");
    }
  };

  return (
    <div className="bg-[#0e0e16] border border-white/10 rounded-3xl p-6 shadow-2xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-amber-500/20 p-2 rounded-xl">
          <Lock className="w-5 h-5 text-amber-500" />
        </div>
        <div>
          <h2 className="text-white font-black text-lg uppercase tracking-tight">Lock Liquidity</h2>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Protocol Staking V2</p>
        </div>
      </div>

      {/* Input Section */}
      <div className="space-y-4 mb-8">
        <div className="flex justify-between items-end mb-1 px-1">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Amount to Stake</label>
          <span className="text-[10px] font-bold text-slate-400">Balance CVT</span>
        </div>
        
        <div className="relative group">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full bg-black/40 border border-white/10 focus:border-amber-500/50 rounded-2xl py-5 px-6 text-2xl font-mono font-black text-white outline-none transition-all placeholder:text-white/5"
          />
          <button 
            onClick={() => setAmount(userBalance.toString())}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-[10px] font-black px-3 py-1.5 rounded-lg border border-amber-500/20 transition-all"
          >
            MAX
          </button>
        </div>
      </div>

      {/* Duration Selector */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {LOCK_PERIODS.map((p) => (
          <button
            key={p.days}
            onClick={() => setLockPeriod(p)}
            className={`flex flex-col items-center py-4 rounded-2xl border transition-all ${
              lockPeriod.days === p.days 
              ? "bg-amber-500/10 border-amber-500 text-amber-500" 
              : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20"
            }`}
          >
            <span className="text-[10px] font-black uppercase mb-1">{p.label}</span>
            <span className="text-xs font-bold">{p.multiplier}x</span>
          </button>
        ))}
      </div>

      {/* Yield Projection */}
      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 mb-8">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2 text-emerald-400">
            <Coins className="w-3.5 h-3.5" />
            <span className="text-[10px] font-black uppercase tracking-widest">Projected APR</span>
          </div>
          <span className="text-emerald-400 font-mono font-black text-sm">~{(lockPeriod.multiplier * 12).toFixed(1)}%</span>
        </div>
        <p className="text-[9px] text-emerald-500/60 font-bold leading-relaxed uppercase">
          Locking {amount || "0"} CVT will grant you an estimated {(parseFloat(amount || "0") * lockPeriod.multiplier).toFixed(2)} voting power units.
        </p>
      </div>

      <button
        onClick={handleStake}
        disabled={loading || !amount}
        className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-20 text-black font-black py-5 rounded-2xl text-sm transition-all shadow-xl shadow-amber-500/10 active:scale-[0.98] uppercase tracking-tighter flex items-center justify-center gap-3"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{step === "approving" ? "Approving CVT..." : "Staking Funds..."}</span>
          </>
        ) : (
          "Initiate Stake"
        )}
      </button>

      {status && (
        <div className={`mt-6 flex items-start gap-3 p-4 rounded-2xl border ${
          status.type === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-400"
        }`}>
          {status.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
          <p className="text-[10px] font-bold uppercase leading-normal">{status.msg}</p>
        </div>
      )}
    </div>
  );
}
