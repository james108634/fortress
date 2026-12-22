import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import BearTrapClient from './beartrap-client.js';
import BearTrapWallet from './beartrap-wallet.js';
import BearTrapTransferBuilder from './beartrap-signer.js';
import { runPortfolioSweep } from './beartrap-portfolio.js';
import {
  clearBearTrapSession,
  createBearTrapSigner,
  getBearTrapPublicProfile,
  isBearTrapSessionUnlocked
} from './beartrap-vault.js';

const BearTrapContext = createContext(null);
const DEFAULT_CHAIN = 'stellar-mainnet';

export function BearTrapProvider({ user, isAuthenticated, sessionEvent, children }) {
  const client = useMemo(() => new BearTrapClient(), []);
  const wallet = useMemo(() => new BearTrapWallet({ enablePi: false }), []);
  const transferBuilder = useMemo(() => new BearTrapTransferBuilder({ wallet }), [wallet]);
  const [profile, setProfile] = useState(null);
  const [balances, setBalances] = useState([]);
  const [serviceStatus, setServiceStatus] = useState('idle');
  const [walletStatus, setWalletStatus] = useState('unprovisioned');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const userKey = user?.email || '';
  const refresh = useCallback(async () => {
    if (!isAuthenticated || !userKey) {
      await clearBearTrapSession();
      setProfile(null);
      setBalances([]);
      setServiceStatus('idle');
      setWalletStatus('unprovisioned');
      setLoading(false);
      setError('');
      return null;
    }

    setLoading(true);
    setError('');
    const [profileResult, serviceResult] = await Promise.allSettled([
      getBearTrapPublicProfile(userKey),
      client.getStatus()
    ]);

    const nextProfile = profileResult.status === 'fulfilled' ? profileResult.value : null;
    setProfile(nextProfile);
    setServiceStatus(serviceResult.status === 'fulfilled' ? 'available' : 'unavailable');

    const isUnlocked = await isBearTrapSessionUnlocked(userKey).catch(() => false);
    setWalletStatus(!nextProfile ? 'unprovisioned' : isUnlocked ? 'unlocked' : 'locked');

    const targets = nextProfile?.chains
      ? Object.entries(nextProfile.chains)
        .filter(([chain, address]) => wallet.listChains().includes(chain) && typeof address === 'string')
        .map(([chain, address]) => ({ chain, address }))
      : [];

    if (!targets.length) {
      setBalances([]);
      setLoading(false);
      if (profileResult.status === 'rejected') setError(profileResult.reason?.message || 'BearTrap profile could not be read.');
      return nextProfile;
    }

    const portfolio = await runPortfolioSweep(targets, { wallet }).catch((portfolioError) => ({
      ok: false,
      entries: [],
      error: portfolioError.message || 'BearTrap portfolio lookup failed.'
    }));
    setBalances(Array.isArray(portfolio.entries) ? portfolio.entries : []);
    if (portfolio.error) setError(portfolio.error);
    setLoading(false);
    return nextProfile;
  }, [client, isAuthenticated, userKey, wallet]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      await refresh();
      if (!active) return;
    };
    run();
    return () => { active = false; };
  }, [refresh, sessionEvent?.id]);

  const signTransaction = useCallback(async (xdr, options = {}) => {
    if (!userKey || !profile?.publicKey) {
      throw new Error('No BearTrap Stellar wallet is provisioned for this Fortress account.');
    }
    const signer = createBearTrapSigner(userKey, options.networkPassphrase);
    const result = await signer.signTransaction(xdr, options);
    await refresh();
    return result.signedXdr;
  }, [profile, refresh, userKey]);

  const buildUnsignedTransfer = useCallback((request) => {
    if (!profile?.publicKey) throw new Error('No BearTrap wallet is provisioned.');
    return transferBuilder.buildUnsignedTransfer(request);
  }, [profile, transferBuilder]);

  const disconnect = useCallback(async () => {
    if (userKey) await clearBearTrapSession({ userKey });
    setWalletStatus(profile ? 'locked' : 'unprovisioned');
  }, [profile, userKey]);

  const value = useMemo(() => {
    const addresses = profile?.chains || {};
    const activeChain = addresses[DEFAULT_CHAIN] ? DEFAULT_CHAIN : Object.keys(addresses)[0] || DEFAULT_CHAIN;
    const address = addresses[activeChain] || null;
    const shortAddr = address ? `${address.slice(0, 5)}...${address.slice(-4)}` : '';
    return {
      client,
      wallet,
      profile,
      addresses,
      address,
      chain: activeChain,
      chains: wallet.listChains(),
      balances,
      serviceStatus,
      walletStatus,
      isUnlocked: walletStatus === 'unlocked',
      isConnected: Boolean(address),
      connecting: loading,
      error,
      shortAddr,
      refresh,
      signTransaction,
      buildUnsignedTransfer,
      disconnect
    };
  }, [balances, buildUnsignedTransfer, client, disconnect, error, loading, profile, refresh, serviceStatus, signTransaction, wallet, walletStatus]);

  return <BearTrapContext.Provider value={value}>{children}</BearTrapContext.Provider>;
}

export function useBearTrap() {
  const context = useContext(BearTrapContext);
  if (!context) throw new Error('useBearTrap must be used within BearTrapProvider.');
  return context;
}

export default BearTrapContext;
