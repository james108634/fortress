import { useCallback, useEffect, useMemo, useState } from 'react';
import { Account, Asset, Horizon, Networks, Operation, TransactionBuilder } from '@stellar/stellar-sdk';
import { HORIZON, STELLAR_ASSETS } from '../../lib/horizonDex';
import { signWithLobstr } from '../../lib/lobstrWallet';
import { submitTransaction } from '../../lib/stellarTx';

function offerAsset(record) {
  return record.asset_type === 'native'
    ? Asset.native()
    : new Asset(record.asset_code, record.asset_issuer);
}

function displayAsset(record) {
  return record.asset_type === 'native' ? 'XLM' : record.asset_code;
}

function formatNumber(value, digits = 7) {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString(undefined, { maximumFractionDigits: digits })
    : '—';
}

export default function StellarOffers({ address }) {
  const [offers, setOffers] = useState([]);
  const [availableCvt, setAvailableCvt] = useState(null);
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [cancelling, setCancelling] = useState('');

  const loadOffers = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError('');
    try {
      const [offersResponse, accountResponse] = await Promise.all([
        fetch(`${HORIZON}/accounts/${address}/offers?limit=200&order=desc`, {
          headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000)
        }),
        fetch(`${HORIZON}/accounts/${address}`, {
          headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000)
        })
      ]);
      if (!offersResponse.ok) throw new Error(`Stellar offers lookup returned HTTP ${offersResponse.status}.`);
      if (!accountResponse.ok) throw new Error(`Stellar account lookup returned HTTP ${accountResponse.status}.`);
      const [offersData, accountData] = await Promise.all([offersResponse.json(), accountResponse.json()]);
      setOffers(Array.isArray(offersData._embedded?.records) ? offersData._embedded.records : []);
      const cvtBalance = (accountData.balances || []).find((entry) =>
        entry.asset_code === STELLAR_ASSETS.CVT.code && entry.asset_issuer === STELLAR_ASSETS.CVT.issuer
      );
      setAvailableCvt(cvtBalance
        ? Math.max(0, Number(cvtBalance.balance) - Number(cvtBalance.selling_liabilities || 0))
        : 0);
    } catch (loadError) {
      setError(loadError.message || 'Could not load this account’s live Stellar offers.');
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => { loadOffers(); }, [loadOffers]);

  const cvtUsdcOffers = useMemo(() => offers.filter((offer) =>
    offer.selling?.asset_code === STELLAR_ASSETS.CVT.code &&
    offer.buying?.asset_code === STELLAR_ASSETS.USDC.code &&
    offer.buying?.asset_issuer === STELLAR_ASSETS.USDC.issuer
  ), [offers]);

  async function submitManageOffer({ selling, buying, offerAmount, offerPrice, offerId = '0' }) {
    const horizon = new Horizon.Server(HORIZON);
    const accountResponse = await horizon.loadAccount(address);
    const account = new Account(address, accountResponse.sequenceNumber());
    const fee = String(await horizon.fetchBaseFee());
    const unsignedTransaction = new TransactionBuilder(account, {
      fee,
      networkPassphrase: Networks.PUBLIC
    })
      .addOperation(Operation.manageSellOffer({
        selling,
        buying,
        amount: offerAmount,
        price: offerPrice,
        offerId
      }))
      .setTimeout(60)
      .build();
    const signedXdr = await signWithLobstr(unsignedTransaction.toXDR());
    return submitTransaction(signedXdr);
  }

  async function placeSellOffer(event) {
    event.preventDefault();
    const numericAmount = Number(amount);
    const numericPrice = Number(price);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount.toString().split('.')[1]?.length > 7) {
      setError('Enter a positive CVT amount with no more than seven decimal places.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Enter a positive USDC-per-CVT price.');
      return;
    }
    if (availableCvt === null || numericAmount > availableCvt) {
      setError('The connected account does not have enough unreserved CVT for this offer.');
      return;
    }
    setSubmitting(true);
    setError('');
    setStatus('');
    try {
      const result = await submitManageOffer({
        selling: new Asset(STELLAR_ASSETS.CVT.code, STELLAR_ASSETS.CVT.issuer),
        buying: new Asset(STELLAR_ASSETS.USDC.code, STELLAR_ASSETS.USDC.issuer),
        offerAmount: numericAmount.toFixed(7),
        offerPrice: numericPrice.toFixed(7)
      });
      setStatus(`CVT sell offer submitted. Transaction ${result.hash?.slice(0, 12) || ''}`.trim());
      setAmount('');
      await loadOffers();
    } catch (submitError) {
      const message = /tx_bad_auth|op_bad_auth/i.test(submitError.message || '')
        ? 'Stellar rejected the offer because the account signature threshold was not met. Complete any required LOBSTR Vault or co-signer approvals.'
        : submitError.message || 'The CVT sell offer was not submitted.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelOffer(offer) {
    setCancelling(String(offer.id));
    setError('');
    setStatus('');
    try {
      const result = await submitManageOffer({
        selling: offerAsset(offer.selling),
        buying: offerAsset(offer.buying),
        offerAmount: '0',
        offerPrice: offer.price,
        offerId: String(offer.id)
      });
      setStatus(`Offer cancelled. Transaction ${result.hash?.slice(0, 12) || ''}`.trim());
      await loadOffers();
    } catch (cancelError) {
      const message = /tx_bad_auth|op_bad_auth/i.test(cancelError.message || '')
        ? 'Stellar rejected the cancellation because the account signature threshold was not met. Complete any required LOBSTR Vault or co-signer approvals.'
        : cancelError.message || 'The offer was not cancelled.';
      setError(message);
    } finally {
      setCancelling('');
    }
  }

  if (!address) return null;

  return (
    <section className="mt-8 rounded-3xl border border-white/10 bg-[#0e0e16]/80 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#66fcf1]">Stellar native orderbook</p>
          <h2 className="mt-2 text-lg font-black uppercase text-white">CVT sell offers</h2>
          <p className="mt-2 text-xs leading-5 text-slate-400">Prices are USDC per CVT. Offers remain in your account. The sell form uses issuer {STELLAR_ASSETS.CVT.issuer}.</p>
        </div>
        <button type="button" onClick={loadOffers} disabled={loading} className="rounded-lg border border-white/10 px-3 py-2 text-[9px] font-black uppercase tracking-widest text-slate-300 disabled:opacity-50">
          {loading ? 'Refreshing…' : 'Refresh offers'}
        </button>
      </div>

      <form onSubmit={placeSellOffer} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
          CVT amount
          <input type="number" min="0" step="any" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm font-mono text-white outline-none focus:border-[#66fcf1]/50" placeholder="Amount to offer" />
        </label>
        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
          USDC per CVT
          <input type="number" min="0" step="any" value={price} onChange={(event) => setPrice(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm font-mono text-white outline-none focus:border-[#66fcf1]/50" placeholder="Offer price" />
        </label>
        <button type="submit" disabled={submitting || !amount || !price} className="self-end rounded-xl bg-[#66fcf1] px-5 py-3 text-[9px] font-black uppercase tracking-widest text-[#0b0c10] disabled:opacity-40">
          {submitting ? 'Signing…' : 'Place CVT offer'}
        </button>
      </form>
      <p className="mt-2 text-right text-[10px] font-mono text-slate-500">Unreserved CVT: {availableCvt === null ? 'Loading…' : formatNumber(availableCvt)} CVT</p>

      {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-3 text-xs text-red-200">{error}</p>}
      {status && <p role="status" className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-950/20 px-4 py-3 text-xs text-emerald-200">{status}</p>}

      <div className="mt-5 space-y-3">
        {loading && offers.length === 0 ? <p className="py-5 text-center text-xs text-slate-500">Loading live offers…</p> : null}
        {!loading && cvtUsdcOffers.length === 0 ? <p className="rounded-xl border border-white/5 bg-black/20 px-4 py-5 text-center text-xs text-slate-500">No open CVT/USDC offers were returned for this account.</p> : null}
        {cvtUsdcOffers.map((offer) => (
          <article key={offer.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-black/20 p-4">
            <div className="grid min-w-[12rem] flex-1 grid-cols-2 gap-3 text-xs">
              <div><p className="text-[8px] font-black uppercase tracking-widest text-slate-500">Remaining</p><p className="mt-1 font-mono text-white">{formatNumber(offer.amount)} CVT</p></div>
              <div><p className="text-[8px] font-black uppercase tracking-widest text-slate-500">Offer price</p><p className="mt-1 font-mono text-white">{formatNumber(offer.price, 9)} USDC / CVT</p></div>
              <div className="col-span-2 break-all text-[9px] text-slate-500">
                Offer #{offer.id} · issuer {offer.selling.asset_issuer}
                {offer.selling.asset_issuer === STELLAR_ASSETS.CVT.issuer ? ' · matches your CVT trustline' : ' · different CVT asset issuer'}
              </div>
            </div>
            <button type="button" onClick={() => cancelOffer(offer)} disabled={Boolean(cancelling)} className="rounded-lg border border-red-500/20 px-3 py-2 text-[9px] font-black uppercase tracking-widest text-red-300 disabled:opacity-50">
              {cancelling === String(offer.id) ? 'Signing…' : 'Cancel offer'}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
