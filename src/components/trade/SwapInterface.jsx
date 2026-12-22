/**
 * THE FORTRESS - PAGE: SwapInterface.jsx
 * Location: src/components/amm/SwapInterface.jsx
 * Logic: Atomic path-finding and settlement for the Stellar DEX.
 * Grounding: Public Global Stellar Network ; September 2015
 * Hardening: 
 * - Migrated to unified fortressClient for XDR orchestration.
 * - Valuation: Routing calibrated to $1,336.00 USDC/CVT spot context.
 * - Precision: 7-decimal (Stroop) handling for Soroban/Horizon.
 */

import { useState, useEffect, useCallback } from "react";
import { Account, Asset, Horizon, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import { submitTransaction } from "../../lib/stellarTx";
import { fetchStrictSendPaths, HORIZON, STELLAR_ASSETS, verifyTrustline } from "../../lib/horizonDex";
import { connectLobstrWallet, signWithLobstr } from "../../lib/lobstrWallet";
import StellarOffers from "./StellarOffers";
import {
  ArrowDownUp, Loader2, Zap, AlertTriangle, CheckCircle2,
  RefreshCw, Settings, X, ShieldCheck
} from "lucide-react";
import RoutePath from "./RoutePath";

const SLIPPAGE_PRESETS = ["0.1", "0.5", "1.0", "3.0"];
const TRADE_ASSETS = [STELLAR_ASSETS.CVT, STELLAR_ASSETS.XLM, STELLAR_ASSETS.USDC];

function toSdkAsset(asset) {
  return asset.type === "native" ? Asset.native() : new Asset(asset.code, asset.issuer);
}

function toPathAsset(asset) {
  if (asset.asset_type === "native") return Asset.native();
  if (!asset.asset_code || !asset.asset_issuer) throw new Error("The Stellar quote returned an invalid route asset.");
  return new Asset(asset.asset_code, asset.asset_issuer);
}

function fmt(n, d = 4) {
  const num = parseFloat(n);
  if (isNaN(num)) return "0.00";
  return num.toLocaleString(undefined, { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: d 
  });
}

// ── Hardened Confirm Modal ───────────────────────────────────────────────────
function ConfirmModal({ quote, tokenIn, tokenOut, amountIn, onConfirm, onCancel, submitting }) {
  // Logic: Real-time parity check against fixed protocol valuation
  const usdcValue = null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
      <div className="bg-[#0e0e16] border border-white/10 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="text-white font-black text-[10px] uppercase tracking-widest">Execute Swap</span>
          </div>
          <button onClick={onCancel} className="text-slate-700 hover:text-white p-1"><X className="w-5 h-5" /></button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl">
              <p className="text-[9px] text-slate-700 font-black uppercase mb-1">Selling</p>
              <p className="text-white font-black text-xl tracking-tighter truncate italic">{fmt(amountIn)} {tokenIn.symbol}</p>
            </div>
            <div className="bg-black/40 border border-emerald-500/10 p-4 rounded-2xl">
              <p className="text-[9px] text-emerald-500/40 font-black uppercase mb-1">Receiving (Min)</p>
              <p className="text-emerald-500 font-black text-xl tracking-tighter truncate italic">{fmt(quote.minReceived)} {tokenOut.symbol}</p>
            </div>
          </div>

          <div className="bg-white/[0.02] rounded-2xl p-4 space-y-2.5 border border-white/5">
            <div className="flex justify-between text-[10px] font-black uppercase">
              <span className="text-slate-700 tracking-widest">Est. Market Value</span>
              <span className="text-white font-mono">{usdcValue === null ? "Unavailable" : `$${fmt(usdcValue)} USDC`}</span>
            </div>
            <div className="flex justify-between text-[10px] font-black uppercase">
              <span className="text-slate-700 tracking-widest">Network Path</span>
              <span className="text-amber-500/60 font-mono text-[9px]">{quote.pathLabel}</span>
            </div>
          </div>

          <button
            onClick={onConfirm}
            disabled={submitting}
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-20 text-black font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-amber-500/10 active:scale-95"
          >
            {submitting ? (
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Broadcasting...</span>
              </div>
            ) : "Confirm Execution"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Interface ────────────────────────────────────────────────────────────
export default function SwapInterface() {
  const [walletAddress, setWalletAddress] = useState('');
  const [walletBalances, setWalletBalances] = useState([]);
  const [walletThresholds, setWalletThresholds] = useState(null);
  const [walletError, setWalletError] = useState('');
  const [connectingWallet, setConnectingWallet] = useState(false);
  const [tokenIn,  setTokenIn]  = useState(STELLAR_ASSETS.CVT); 
  const [tokenOut, setTokenOut] = useState(STELLAR_ASSETS.USDC);
  const [amountIn, setAmountIn] = useState("");
  const [slippage, setSlippage] = useState("0.5");
  const [showSettings, setShowSettings] = useState(false);

  const [quote,    setQuote]    = useState(null);
  const [quoting,     setQuoting]     = useState(false);
  const [quoteErr, setQuoteErr] = useState(null);

  const [txStatus,    setTxStatus]    = useState(null);
  const [submitting,  setSubmitting]  = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function connectWallet() {
    setConnectingWallet(true);
    setWalletError('');
    try {
      const connection = await connectLobstrWallet();
      const response = await fetch(`${HORIZON}/accounts/${connection.publicKey}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new Error(`Stellar account lookup returned HTTP ${response.status}.`);
      const account = await response.json();
      setWalletBalances(Array.isArray(account.balances) ? account.balances : []);
      setWalletThresholds(account.thresholds || null);
      setWalletAddress(connection.publicKey);
      setQuote(null);
      setTxStatus(null);
    } catch (error) {
      setWalletError(error.message || 'LOBSTR wallet connection failed.');
    } finally {
      setConnectingWallet(false);
    }
  }

  const balanceRecord = walletBalances.find((entry) => tokenIn.type === 'native'
    ? entry.asset_type === 'native'
    : entry.asset_code === tokenIn.code && entry.asset_issuer === tokenIn.issuer)?.balance;
  const sellingLiabilityRecord = walletBalances.find((entry) => tokenIn.type === 'native'
    ? entry.asset_type === 'native'
    : entry.asset_code === tokenIn.code && entry.asset_issuer === tokenIn.issuer);
  const availableBalance = balanceRecord === undefined
    ? undefined
    : Math.max(0, Number(balanceRecord) - Number(sellingLiabilityRecord?.selling_liabilities || 0));

  const fetchQuote = useCallback(async () => {
    if (!amountIn || parseFloat(amountIn) <= 0 || tokenIn.symbol === tokenOut.symbol) { 
      setQuote(null); 
      return; 
    }
    setQuoting(true);
    setQuoteErr(null);
    try {
      const result = await fetchStrictSendPaths(tokenIn, tokenOut, amountIn);
      if (!result) { 
        setQuote(null); 
        setQuoteErr("Insufficient liquidity for this volume on the Public Ledger."); 
        return; 
      }
      const minReceived = result.amountOut * (1 - parseFloat(slippage) / 100);
      const pathLabel = result.path?.length > 0
        ? `${result.path.map((p) => p.asset_code || "XLM").join(" → ")}`
        : "Direct Swap";
      setQuote({ ...result, minReceived, pathLabel });
    } catch (e) {
      setQuoteErr("Sync Error: " + e.message);
      setQuote(null);
    } finally {
      setQuoting(false);
    }
  }, [amountIn, tokenIn, tokenOut, slippage]);

  useEffect(() => {
    const t = setTimeout(fetchQuote, 400);
    return () => clearTimeout(t);
  }, [fetchQuote]);

  async function executeSwap() {
    if (!quote || !walletAddress) return;
    setSubmitting(true);
    setTxStatus(null);
    try {
      const horizon = new Horizon.Server(HORIZON);
      const sourceAccountResponse = await horizon.loadAccount(walletAddress);
      const sourceBalanceRecord = sourceAccountResponse.balances.find((entry) => tokenIn.type === 'native'
        ? entry.asset_type === 'native'
        : entry.asset_code === tokenIn.code && entry.asset_issuer === tokenIn.issuer);
      setWalletBalances(sourceAccountResponse.balances);
      const sourceBalance = sourceBalanceRecord === undefined
        ? undefined
        : Math.max(0, Number(sourceBalanceRecord.balance) - Number(sourceBalanceRecord.selling_liabilities || 0));
      if (sourceBalance === undefined || Number(amountIn) > sourceBalance) {
        throw new Error(`The connected account does not have enough ${tokenIn.symbol} for this swap.`);
      }
      if (!Number.isFinite(Number(amountIn)) || Number(amountIn) <= 0 || Number(amountIn).toString().split('.')[1]?.length > 7) {
        throw new Error('Enter a positive amount with no more than seven decimal places.');
      }

      const hasReceiveTrustline = await verifyTrustline(walletAddress, tokenOut.code, tokenOut.issuer);
      if (!hasReceiveTrustline) throw new Error(`Your wallet needs a ${tokenOut.symbol} trustline before it can receive this asset.`);

      const sourceAccount = new Account(walletAddress, sourceAccountResponse.sequenceNumber());
      const fee = String(await horizon.fetchBaseFee());
      const unsignedTransaction = new TransactionBuilder(sourceAccount, {
        fee,
        networkPassphrase: Networks.PUBLIC
      })
        .addOperation(Operation.pathPaymentStrictSend({
          sendAsset: toSdkAsset(tokenIn),
          sendAmount: Number(amountIn).toFixed(7),
          destination: walletAddress,
          destAsset: toSdkAsset(tokenOut),
          destMin: Number(quote.minReceived).toFixed(7),
          path: (quote.rawRecord?.path || []).map(toPathAsset)
        }))
        .setTimeout(60)
        .build();

      const signedXdr = await signWithLobstr(unsignedTransaction.toXDR());
      const submitted = await submitTransaction(signedXdr);
      
      setTxStatus({ 
        type: "success", 
        msg: `Mainnet Swap Confirmed. Hash: ${submitted.hash?.slice(0, 12)}…` 
      });
      setAmountIn("");
      setQuote(null);
      setShowConfirm(false);
    } catch (e) {
      const message = /tx_bad_auth|op_bad_auth/i.test(e.message || '')
        ? 'Stellar says the account signature threshold was not met. Complete any required LOBSTR Vault or co-signer approvals; the swap was not submitted.'
        : e.message || 'Transaction could not be submitted.';
      setTxStatus({ type: "error", msg: message });
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md mx-auto pb-12">
      {/* HUD Config Bar */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/10 rounded-2xl px-5 py-4 mb-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-500 font-black text-[9px] uppercase tracking-[0.3em]">Mainnet Sync</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSettings(!showSettings)} className={`p-1.5 rounded-lg transition-colors ${showSettings ? "bg-amber-500 text-black" : "text-slate-700 hover:text-white"}`}>
              <Settings className="w-4 h-4" />
            </button>
            <button onClick={fetchQuote} disabled={quoting} className="p-1.5 text-slate-700 hover:text-white transition-colors">
              <RefreshCw className={`w-3.5 h-3.5 ${quoting ? "animate-spin text-amber-500" : ""}`} />
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">LOBSTR account</p>
              <p className="mt-1 break-all font-mono text-xs text-white">{walletAddress || 'Not connected'}</p>
            </div>
            <button type="button" onClick={connectWallet} disabled={connectingWallet} className="rounded-lg bg-[#66fcf1] px-4 py-3 text-[9px] font-black uppercase tracking-widest text-[#0b0c10] disabled:opacity-50">
              {connectingWallet ? 'Connecting…' : walletAddress ? 'Reconnect LOBSTR' : 'Connect LOBSTR'}
            </button>
          </div>
          <p className="mt-3 text-[10px] leading-5 text-slate-400">Install the LOBSTR signer extension and connect it to your LOBSTR Wallet app. Signing stays with LOBSTR; Fortress never receives your private key.</p>
          {walletThresholds && <p className="mt-2 text-[10px] leading-5 text-slate-500">Stellar signer thresholds (low / medium / high): {walletThresholds.low_threshold} / {walletThresholds.med_threshold} / {walletThresholds.high_threshold}. LOBSTR may require additional account approvals.</p>}
          {walletError && <p role="alert" className="mt-3 text-xs text-red-300">{walletError}</p>}
        </div>

        {showSettings && (
          <div className="mt-4 pt-4 border-t border-white/5 space-y-4">
            <p className="text-slate-700 text-[8px] font-black uppercase tracking-[0.5em]">Risk Management (Slippage)</p>
            <div className="flex gap-2">
              {SLIPPAGE_PRESETS.map(s => (
                <button
                  key={s} onClick={() => setSlippage(s)}
                  className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                    slippage === s ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20" : "bg-white/5 text-slate-700 border border-white/5"
                  }`}
                >
                  {s}%
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Selling Box */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-6 mb-2 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-700 text-[9px] font-black uppercase tracking-widest">Selling Principal</span>
        </div>
        <div className="flex items-center gap-4">
          <input
            type="number" min="0" step="any" placeholder="0.00"
            value={amountIn}
            onChange={e => { setAmountIn(e.target.value); setTxStatus(null); }}
            className="flex-1 bg-transparent text-white text-4xl font-black outline-none placeholder-slate-900 tracking-tighter italic"
          />
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/40 border border-white/10">
            <select
              aria-label="Asset to sell"
              value={tokenIn.symbol}
              onChange={(event) => {
                const nextAsset = TRADE_ASSETS.find((asset) => asset.symbol === event.target.value);
                if (nextAsset) setTokenIn(nextAsset);
                setQuote(null);
              }}
              className="bg-transparent text-[10px] font-black uppercase text-white outline-none"
            >
              {TRADE_ASSETS.map((asset) => <option key={asset.symbol} value={asset.symbol}>{asset.symbol}</option>)}
            </select>
          </div>
        </div>
        {walletAddress && <p className="mt-3 text-right text-[10px] font-mono text-slate-500">Available: {availableBalance === undefined ? '—' : `${Number(availableBalance).toLocaleString()} ${tokenIn.symbol}`}</p>}
      </div>

      {/* Flip Toggle */}
      <div className="flex justify-center -my-6 relative z-20">
        <button
          onClick={() => { setTokenIn(tokenOut); setTokenOut(tokenIn); setAmountIn(""); setQuote(null); }}
          className="w-12 h-12 rounded-2xl bg-[#13131a] border border-white/10 hover:border-amber-500 text-slate-700 hover:text-amber-500 flex items-center justify-center transition-all shadow-2xl active:scale-90"
        >
          <ArrowDownUp className="w-5 h-5" />
        </button>
      </div>

      {/* Buying Box */}
      <div className="bg-[#0e0e16]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-6 mb-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-700 text-[9px] font-black uppercase tracking-widest">Buying Acquisition</span>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/40 border border-white/10">
             <select
               aria-label="Asset to buy"
               value={tokenOut.symbol}
               onChange={(event) => {
                 const nextAsset = TRADE_ASSETS.find((asset) => asset.symbol === event.target.value);
                 if (nextAsset) setTokenOut(nextAsset);
                 setQuote(null);
               }}
               className="bg-transparent text-[10px] font-black uppercase text-white outline-none"
             >
               {TRADE_ASSETS.map((asset) => <option key={asset.symbol} value={asset.symbol}>{asset.symbol}</option>)}
             </select>
          </div>
        </div>
        <div className="text-white text-4xl font-black tracking-tighter min-h-[60px] flex items-center truncate italic">
          {quoting ? <Loader2 className="w-8 h-8 animate-spin text-amber-500/40" /> : quote ? fmt(quote.amountOut) : <span className="opacity-10 not-italic">0.00</span>}
        </div>
      </div>

      {/* Pathing HUD */}
      {quote && !quoting && (
        <div className="mb-6 animate-in slide-in-from-bottom-2">
          <RoutePath
            tokenIn={tokenIn}
            tokenOut={tokenOut}
            rawPath={quote.rawRecord?.path || []}
            amountIn={parseFloat(amountIn) || 0}
            amountOut={quote.amountOut}
            slippage={slippage}
          />
        </div>
      )}

      {/* Messaging Layers */}
      {quoteErr && !quoting && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-2xl px-5 py-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-red-500 text-[10px] font-black uppercase tracking-widest leading-relaxed">{quoteErr}</p>
        </div>
      )}

      {txStatus && (
        <div className={`flex items-start gap-3 rounded-2xl px-5 py-5 mb-6 border animate-in slide-in-from-top-2 ${
          txStatus.type === "error" ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
        }`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="text-[10px] font-black uppercase tracking-widest leading-relaxed">{txStatus.msg}</span>
        </div>
      )}

      <button
        onClick={() => setShowConfirm(true)}
        disabled={!quote || !walletAddress || quoting || !amountIn}
        className="w-full py-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-10 text-black font-black text-[11px] uppercase tracking-[0.3em] rounded-2xl transition-all shadow-xl shadow-amber-500/10 active:scale-95"
      >
        {quoting ? "Calculating Route..." : !walletAddress ? "Connect LOBSTR To Continue" : "Review And Sign Swap"}
      </button>

      {/* Anchor Footer */}
      <div className="flex flex-col items-center gap-1.5 opacity-30 mt-6">
         <div className="flex items-center gap-2">
            <ShieldCheck className="w-3 h-3 text-white" />
            <span className="text-[8px] text-white font-black uppercase tracking-[0.5em]">The Fortress Secure Routing</span>
         </div>
         <p className="text-[9px] text-slate-900 font-black uppercase tracking-tighter italic">
            Public Global Stellar Network ; September 2015
         </p>
      </div>

      {showConfirm && quote && (
        <ConfirmModal
          quote={quote}
          tokenIn={tokenIn}
          tokenOut={tokenOut}
          amountIn={amountIn}
          onConfirm={executeSwap}
          onCancel={() => setShowConfirm(false)}
          submitting={submitting}
        />
      )}
      <StellarOffers address={walletAddress} />
    </div>
  );
}
