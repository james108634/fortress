import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Eye, Link2, LogOut, RefreshCw, ShieldAlert, Wallet, X } from 'lucide-react';
import { useWallet } from '../../hooks/useWallet';
import {
  clearSavedLobstrPublicKey,
  connectLobstrWallet,
  getSavedLobstrPublicKey
} from '../../lib/lobstrWallet';

const HORIZON_MAINNET = 'https://horizon.stellar.org';
const READONLY_KEY = 'fortress_readonly_public_key';
const STELLAR_PUBKEY_RE = /^G[A-Z2-7]{55}$/;

function getSavedReadonlyKey() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(READONLY_KEY) || '';
  } catch {
    return '';
  }
}

export default function WalletConnect({ setAddress, onLoad }) {
  const bearTrap = useWallet();

  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('lobstr');

  const [lobstrKey, setLobstrKey] = useState(() => getSavedLobstrPublicKey());
  const [readonlyKey, setReadonlyKey] = useState(() => getSavedReadonlyKey());
  const [useBearTrapWallet, setUseBearTrapWallet] = useState(false);

  const [manualInput, setManualInput] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [modalError, setModalError] = useState('');

  const [copied, setCopied] = useState(false);
  const [balances, setBalances] = useState([]);
  const [accountState, setAccountState] = useState('idle');
  const [balanceError, setBalanceError] = useState('');

  const activeAddress = lobstrKey || readonlyKey || (useBearTrapWallet ? bearTrap.address : '') || '';
  const activeSource = lobstrKey
    ? 'LOBSTR'
    : readonlyKey
      ? 'Watch-Only'
      : useBearTrapWallet && bearTrap.address
        ? 'BearTrap'
        : '';

  useEffect(() => {
    if (activeAddress && typeof setAddress === 'function') {
      setAddress(activeAddress);
    }
  }, [activeAddress, setAddress]);

  const fetchBalances = useCallback(async (addr) => {
    const target = addr || activeAddress;
    if (!target) {
      setBalances([]);
      setAccountState('idle');
      setBalanceError('');
      return;
    }

    setAccountState('loading');
    setBalanceError('');
    try {
      const res = await fetch(`${HORIZON_MAINNET}/accounts/${encodeURIComponent(target)}`);
      if (res.status === 404) {
        setBalances([]);
        setAccountState('unfunded');
        return;
      }
      if (!res.ok) throw new Error(`Horizon returned HTTP ${res.status}`);
      const data = await res.json();
      setBalances(Array.isArray(data.balances) ? data.balances : []);
      setAccountState('active');
    } catch (err) {
      setBalances([]);
      setAccountState('error');
      setBalanceError(err.message || 'Could not load Stellar Mainnet balances.');
    }
  }, [activeAddress]);

  useEffect(() => {
    fetchBalances(activeAddress);
  }, [activeAddress, fetchBalances]);

  const handleLobstrConnect = async () => {
    setConnecting(true);
    setModalError('');
    try {
      const { publicKey } = await connectLobstrWallet();
      window.localStorage.removeItem(READONLY_KEY);
      setReadonlyKey('');
      setUseBearTrapWallet(false);
      setLobstrKey(publicKey);
      setModalOpen(false);
    } catch (err) {
      setModalError(err.message || 'LOBSTR connection failed.');
    } finally {
      setConnecting(false);
    }
  };

  const handleManualConnect = (e) => {
    e.preventDefault();
    const cleaned = manualInput.trim().toUpperCase();
    if (!STELLAR_PUBKEY_RE.test(cleaned)) {
      setModalError('Enter a valid 56-character Stellar public key starting with G.');
      return;
    }
    clearSavedLobstrPublicKey();
    setLobstrKey('');
    setUseBearTrapWallet(false);
    try {
      window.localStorage.setItem(READONLY_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
    setReadonlyKey(cleaned);
    setManualInput('');
    setModalError('');
    setModalOpen(false);
  };

  const handleUseBearTrap = () => {
    clearSavedLobstrPublicKey();
    try {
      window.localStorage.removeItem(READONLY_KEY);
    } catch {
      // Ignore storage errors
    }
    setLobstrKey('');
    setReadonlyKey('');
    setUseBearTrapWallet(true);
    setModalError('');
    setModalOpen(false);
  };

  const handleDisconnect = () => {
    clearSavedLobstrPublicKey();
    try {
      window.localStorage.removeItem(READONLY_KEY);
    } catch {
      // Ignore storage errors
    }
    setLobstrKey('');
    setReadonlyKey('');
    setUseBearTrapWallet(false);
    setBalances([]);
    setAccountState('idle');
    setBalanceError('');
  };

  const handleCopy = async () => {
    if (!activeAddress) return;
    try {
      await navigator.clipboard.writeText(activeAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <section className="rounded-3xl border border-[#45a29e]/30 bg-[#1f2833] p-6 sm:p-7" aria-label="Stellar wallet">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#45a29e]/30 bg-[#0b0c10] text-[#66fcf1]">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xs font-black uppercase tracking-widest text-white">
                {activeAddress ? `${activeSource} Wallet Connected` : 'No Wallet Connected'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {activeAddress
                  ? 'Live Stellar Mainnet account view. Fortress never holds your private key.'
                  : 'Connect your LOBSTR wallet or load any Stellar public address.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setModalError('');
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#66fcf1] px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#0b0c10] hover:bg-white"
            >
              <Link2 className="h-3.5 w-3.5" />
              {activeAddress ? 'Switch Wallet' : 'Connect Wallet'}
            </button>

            {activeAddress && (
              <>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#66fcf1]/30 bg-[#0b0c10] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[#66fcf1] hover:bg-[#66fcf1]/10"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => fetchBalances(activeAddress)}
                  disabled={accountState === 'loading'}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0b0c10] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${accountState === 'loading' ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-[#0b0c10] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-rose-300 hover:bg-rose-950/40"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Disconnect
                </button>
              </>
            )}
          </div>
        </div>

        {activeAddress && (
          <div className="mt-5 space-y-4">
            <div>
              <p className="mb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
                Active Stellar Public Key ({activeSource})
              </p>
              <p className="break-all rounded-xl border border-[#45a29e]/20 bg-[#0b0c10] px-4 py-3 font-mono text-xs text-[#66fcf1] select-all">
                {activeAddress}
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#0b0c10]/70 p-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Stellar Mainnet Balances
              </p>

              {accountState === 'loading' && (
                <p className="mt-2 text-xs text-slate-400">Loading Stellar Mainnet balances...</p>
              )}

              {accountState === 'unfunded' && (
                <p className="mt-2 text-xs leading-5 text-amber-300">
                  This Stellar address is not funded on Mainnet yet.
                </p>
              )}

              {accountState === 'error' && (
                <p className="mt-2 text-xs text-rose-400">{balanceError}</p>
              )}

              {accountState === 'active' && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {balances.map((item, idx) => {
                    const code = item.asset_type === 'native' ? 'XLM' : item.asset_code || 'UNKNOWN';
                    const amount = Number(item.balance || 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 7
                    });
                    return (
                      <div
                        key={`${code}-${item.asset_issuer || idx}`}
                        className="rounded-xl border border-[#45a29e]/20 bg-[#1f2833]/60 px-3.5 py-2.5"
                      >
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#66fcf1]">{code}</p>
                        <p className="mt-1 font-mono text-sm font-bold text-white">{amount}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {typeof onLoad === 'function' && activeAddress && (
          <button
            type="button"
            onClick={() => onLoad(activeAddress)}
            className="mt-4 rounded-xl border border-[#66fcf1]/30 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[#66fcf1] hover:bg-[#66fcf1]/10"
          >
            Continue with {activeSource}
          </button>
        )}
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Connect Stellar Wallet"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#45a29e]/40 bg-[#1f2833] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-widest text-white">Connect Wallet</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-[#0b0c10] p-1">
              {[
                { id: 'lobstr', label: 'LOBSTR' },
                { id: 'watch', label: 'Public Key' },
                { id: 'beartrap', label: 'BearTrap' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setModalError('');
                  }}
                  className={`rounded-lg py-2 text-[10px] font-black uppercase tracking-widest transition ${
                    activeTab === tab.id
                      ? 'bg-[#66fcf1] text-[#0b0c10]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {modalError && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs leading-5 text-rose-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                {modalError}
              </p>
            )}

            {activeTab === 'lobstr' && (
              <div className="mt-5 space-y-4">
                <p className="text-xs leading-5 text-slate-300">
                  Connect directly with the LOBSTR Signer Extension to view balances and sign Stellar transactions.
                </p>
                <button
                  type="button"
                  onClick={handleLobstrConnect}
                  disabled={connecting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#66fcf1] px-4 py-3 text-xs font-black uppercase tracking-widest text-[#0b0c10] hover:bg-white disabled:opacity-50"
                >
                  <Link2 className="h-4 w-4" />
                  {connecting ? 'Waiting for LOBSTR...' : 'Connect LOBSTR Extension'}
                </button>
              </div>
            )}

            {activeTab === 'watch' && (
              <form onSubmit={handleManualConnect} className="mt-5 space-y-4">
                <p className="text-xs leading-5 text-slate-300">
                  Paste your Stellar public key (<span className="font-mono text-[#66fcf1]">G...</span>) to load your live Mainnet balances immediately in read-only mode.
                </p>
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="G..."
                  className="w-full rounded-xl border border-[#45a29e]/30 bg-[#0b0c10] px-3.5 py-2.5 font-mono text-xs text-white placeholder-slate-500 focus:border-[#66fcf1] focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#66fcf1] px-4 py-3 text-xs font-black uppercase tracking-widest text-[#0b0c10] hover:bg-white"
                >
                  <Eye className="h-4 w-4" />
                  Load Public Address
                </button>
              </form>
            )}

            {activeTab === 'beartrap' && (
              <div className="mt-5 space-y-4">
                <p className="text-xs leading-5 text-slate-300">
                  Optional built-in onboarding wallet for new users who do not have an existing Stellar wallet yet.
                </p>
                {bearTrap.address ? (
                  <button
                    type="button"
                    onClick={handleUseBearTrap}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#66fcf1]/40 bg-[#0b0c10] px-4 py-3 text-xs font-black uppercase tracking-widest text-[#66fcf1] hover:bg-[#66fcf1]/10"
                  >
                    <Wallet className="h-4 w-4" />
                    Use BearTrap Onboarding Wallet
                  </button>
                ) : (
                  <p className="rounded-xl border border-slate-700 bg-[#0b0c10] p-3 text-xs text-slate-400">
                    No BearTrap wallet is provisioned in this session.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
