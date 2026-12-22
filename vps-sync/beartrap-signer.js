import { BearTrapWallet } from './beartrap-wallet.js';
import { FortressWatchdogReporter } from './watchdog-reporter.js';

const CHAIN_DECIMALS = {
  'stellar-mainnet': 7,
  'bitcoin-mainnet': 8,
  'ethereum-mainnet': 18,
  'pi-mainnet': 7
};

function parseDecimalToBigInt(amount, decimals) {
  const raw = String(amount ?? '').trim();
  if (!/^\d+(\.\d+)?$/.test(raw)) {
    throw new Error(`Invalid positive decimal amount: "${amount}"`);
  }

  const parts = raw.split('.');
  const wholePart = parts[0] || '0';
  const fracPart = parts[1] || '';

  if (fracPart.length > decimals) {
    throw new Error(
      `Amount "${raw}" exceeds ${decimals} decimal places for native units`
    );
  }

  const paddedFrac = fracPart.padEnd(decimals, '0');
  const combined = `${wholePart}${paddedFrac}`.replace(/^0+(?=\d)/, '') || '0';
  const value = BigInt(combined);

  if (value <= 0n) {
    throw new Error(`Transfer amount must be greater than zero: "${amount}"`);
  }

  return value;
}

export class BearTrapTransferBuilder {
  constructor(options = {}) {
    this.wallet =
      options.wallet ||
      new BearTrapWallet({
        walletName: 'beartrap',
        satelliteRole: 'transfer-builder',
        enablePi: Boolean(options.enablePi),
        evm: options.evm || undefined,
        pi: options.pi || undefined,
        stellar: options.stellar || undefined,
        bitcoin: options.bitcoin || undefined
      });

    this.reporter =
      options.reporter ||
      new FortressWatchdogReporter({
        defaultApp: 'beartrap',
        defaultChain: 'stellar-mainnet',
        defaultAsset: 'CVT',
        defaultQuoteAsset: 'USDC',
        satelliteRegion: options.satelliteRegion || 'global'
      });
  }

  getDecimals(chain) {
    const normalizedChain = String(chain || '').trim();
    const adapter = this.wallet.getAdapter(normalizedChain);
    if (Number.isInteger(adapter.decimals)) {
      return adapter.decimals;
    }
    if (Object.prototype.hasOwnProperty.call(CHAIN_DECIMALS, normalizedChain)) {
      return CHAIN_DECIMALS[normalizedChain];
    }
    return 8;
  }

  buildUnsignedTransfer(request = {}) {
    const chain = String(request.chain || '').trim();
    const from = String(request.from || '').trim();
    const to = String(request.to || '').trim();
    const memo = request.memo ? String(request.memo).trim() : '';

    const adapter = this.wallet.getAdapter(chain);

    if (!adapter.validateAddress(from)) {
      throw new Error(`Invalid sender address "${from}" for chain "${chain}"`);
    }
    if (!adapter.validateAddress(to)) {
      throw new Error(`Invalid recipient address "${to}" for chain "${chain}"`);
    }
    if (from.toLowerCase() === to.toLowerCase()) {
      throw new Error(`Sender and recipient addresses must differ on chain "${chain}"`);
    }

    const decimals = this.getDecimals(chain);
    const atomicAmount = parseDecimalToBigInt(request.amount, decimals);

    return {
      protocol: 'beartrap-native-unsigned-v1',
      bridged: false,
      wrapped: false,
      chain: adapter.chain,
      asset: adapter.nativeAsset,
      rpcUrl: adapter.rpcUrl,
      networkPassphrase: adapter.networkPassphrase || null,
      from,
      to,
      amount: String(request.amount).trim(),
      decimals,
      atomicAmount: atomicAmount.toString(),
      memo,
      createdAt: new Date().toISOString()
    };
  }

  attachSignature(unsignedEnvelope, signatureBundle = {}) {
    if (!unsignedEnvelope || typeof unsignedEnvelope !== 'object' || !unsignedEnvelope.chain) {
      throw new Error('Valid unsignedEnvelope object is required');
    }

    const chain = String(unsignedEnvelope.chain).trim();
    const txRequest = {
      chain,
      unsignedEnvelope
    };

    if (chain === 'stellar-mainnet') {
      if (!signatureBundle.signedEnvelopeXdr) {
        throw new Error('Stellar broadcast requires signedEnvelopeXdr');
      }
      txRequest.signedEnvelopeXdr = String(signatureBundle.signedEnvelopeXdr).trim();
    } else if (chain === 'bitcoin-mainnet') {
      if (!signatureBundle.rawTxHex) {
        throw new Error('Bitcoin broadcast requires rawTxHex');
      }
      txRequest.rawTxHex = String(signatureBundle.rawTxHex).trim();
    } else if (chain === 'pi-mainnet') {
      if (!signatureBundle.signedPayload) {
        throw new Error('Pi broadcast requires signedPayload');
      }
      txRequest.signedPayload = signatureBundle.signedPayload;
    } else {
      if (!signatureBundle.signedTxHex) {
        throw new Error(`Chain "${chain}" broadcast requires signedTxHex`);
      }
      txRequest.signedTxHex = String(signatureBundle.signedTxHex).trim();
    }

    return txRequest;
  }

  async prepareAndBroadcast(request = {}, signerFn = null, options = {}) {
    try {
      const unsignedEnvelope = this.buildUnsignedTransfer(request);

      if (typeof signerFn !== 'function') {
        return {
          ok: false,
          stage: 'unsigned-ready',
          unsignedEnvelope,
          message: 'No local signer function provided; unsigned envelope returned without broadcast.'
        };
      }

      const signatureBundle = await signerFn(unsignedEnvelope);
      const txRequest = this.attachSignature(unsignedEnvelope, signatureBundle);
      const broadcastResult = await this.wallet.sendNative(unsignedEnvelope.chain, txRequest);

      return {
        ok: true,
        stage: 'broadcasted',
        unsignedEnvelope,
        broadcastResult
      };
    } catch (err) {
      if (options.reportErrors !== false) {
        await this.reporter.sendAlert({
          event_code: 'BEARTRAP_TRANSFER_BUILD_OR_SIGN_ERROR',
          status: 'defense',
          severity: 'high',
          asset: 'CVT',
          quote_asset: 'USDC',
          source: {
            app: 'beartrap',
            chain: String(request.chain || 'multi-chain').trim()
          },
          metadata: {
            error: err && err.message ? err.message : String(err)
          }
        });
      }
      throw err;
    }
  }
}

export default BearTrapTransferBuilder;
