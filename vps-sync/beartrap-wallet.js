import { FortressWatchdogReporter } from './watchdog-reporter.js';

const STELLAR_HORIZON_URL = 'https://horizon.stellar.org';
const STELLAR_NETWORK_PASSPHRASE = 'Public Global Stellar Network ; September 2015';
const DEFAULT_BTC_API_URL = 'https://blockstream.info/api';
const DEFAULT_EVM_RPC_URL = process.env.EVM_RPC_URL || 'https://ethereum-rpc.publicnode.com';
const DEFAULT_PI_RPC_URL = process.env.PI_NODE_RPC_URL || 'http://127.0.0.1:31401';

export class NativeChainAdapter {
  constructor(config = {}) {
    this.chain = String(config.chain || '').trim();
    this.nativeAsset = String(config.nativeAsset || '').trim();
    this.rpcUrl = String(config.rpcUrl || '').trim();
    this.networkPassphrase = config.networkPassphrase || null;
  }

  validateAddress(_address) {
    throw new Error(`validateAddress() not implemented for chain "${this.chain}"`);
  }

  async getNativeBalance(_address) {
    throw new Error(`getNativeBalance() not implemented for chain "${this.chain}"`);
  }

  async signAndBroadcast(_txRequest) {
    throw new Error(`signAndBroadcast() not implemented for chain "${this.chain}"`);
  }

  async checkHealth() {
    if (!this.rpcUrl) {
      return { chain: this.chain, ok: false, error: 'Missing rpcUrl' };
    }
    try {
      const res = await fetch(this.rpcUrl, { method: 'GET' });
      return {
        chain: this.chain,
        nativeAsset: this.nativeAsset,
        ok: res.ok,
        status: res.status
      };
    } catch (err) {
      return {
        chain: this.chain,
        nativeAsset: this.nativeAsset,
        ok: false,
        error: err && err.message ? err.message : String(err)
      };
    }
  }
}

export class StellarNativeAdapter extends NativeChainAdapter {
  constructor(config = {}) {
    super({
      chain: config.chain || 'stellar-mainnet',
      nativeAsset: config.nativeAsset || 'XLM',
      rpcUrl: config.rpcUrl || STELLAR_HORIZON_URL,
      networkPassphrase: config.networkPassphrase || STELLAR_NETWORK_PASSPHRASE
    });
  }

  validateAddress(address) {
    return typeof address === 'string' && /^G[A-Z2-7]{55}$/.test(address.trim());
  }

  async getNativeBalance(accountId) {
    if (!this.validateAddress(accountId)) {
      throw new Error(`Invalid Stellar public key: ${accountId}`);
    }
    const url = `${this.rpcUrl.replace(/\/+$/, '')}/accounts/${encodeURIComponent(accountId.trim())}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Horizon account lookup failed with HTTP ${res.status}`);
    }
    const data = await res.json();
    const nativeBalance = Array.isArray(data.balances)
      ? data.balances.find((b) => b.asset_type === 'native')
      : null;

    return {
      chain: this.chain,
      address: accountId.trim(),
      asset: this.nativeAsset,
      balance: nativeBalance ? nativeBalance.balance : '0.0000000',
      sequence: data.sequence
    };
  }

  async signAndBroadcast(txRequest = {}) {
    if (!txRequest.signedEnvelopeXdr) {
      throw new Error(
        'Native Stellar signing requires a signed transaction envelope or local signer adapter (secret keys are never sent over HTTP).'
      );
    }
    const url = `${this.rpcUrl.replace(/\/+$/, '')}/transactions`;
    const body = new URLSearchParams({ tx: txRequest.signedEnvelopeXdr });
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(`Horizon submit failed: ${JSON.stringify(result)}`);
    }
    return {
      chain: this.chain,
      ok: true,
      hash: result.hash,
      ledger: result.ledger,
      raw: result
    };
  }
}

export class BitcoinNativeAdapter extends NativeChainAdapter {
  constructor(config = {}) {
    super({
      chain: config.chain || 'bitcoin-mainnet',
      nativeAsset: config.nativeAsset || 'BTC',
      rpcUrl: config.rpcUrl || DEFAULT_BTC_API_URL
    });
  }

  validateAddress(address) {
    if (typeof address !== 'string') return false;
    const trimmed = address.trim();
    return /^(1[1-9A-HJ-NP-Za-km-z]{25,34}|3[1-9A-HJ-NP-Za-km-z]{25,34}|bc1[ac-hj-np-z02-9]{11,71})$/.test(trimmed);
  }

  async checkHealth() {
    const base = this.rpcUrl.replace(/\/+$/, '');
    const probeUrl = `${base}/blocks/tip/height`;
    try {
      const res = await fetch(probeUrl);
      const text = await res.text();
      return {
        chain: this.chain,
        nativeAsset: this.nativeAsset,
        ok: res.ok,
        status: res.status,
        tipHeight: res.ok ? Number(text.trim()) : null
      };
    } catch (err) {
      return {
        chain: this.chain,
        nativeAsset: this.nativeAsset,
        ok: false,
        error: err && err.message ? err.message : String(err)
      };
    }
  }

  async getNativeBalance(address) {
    if (!this.validateAddress(address)) {
      throw new Error(`Invalid Bitcoin address: ${address}`);
    }
    const base = this.rpcUrl.replace(/\/+$/, '');
    const res = await fetch(`${base}/address/${encodeURIComponent(address.trim())}`);
    if (!res.ok) {
      throw new Error(`Bitcoin address lookup failed with HTTP ${res.status}`);
    }
    const data = await res.json();
    const funded = Number(data.chain_stats?.funded_txo_sum || 0);
    const spent = Number(data.chain_stats?.spent_txo_sum || 0);
    const satoshis = Math.max(0, funded - spent);

    return {
      chain: this.chain,
      address: address.trim(),
      asset: this.nativeAsset,
      satoshis,
      balance: (satoshis / 1e8).toFixed(8)
    };
  }

  async signAndBroadcast(txRequest = {}) {
    if (!txRequest.rawTxHex) {
      throw new Error(
        'Native Bitcoin broadcast requires a signed rawTxHex payload from a local signer (private keys never leave the signer).'
      );
    }
    const base = this.rpcUrl.replace(/\/+$/, '');
    const res = await fetch(`${base}/tx`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: String(txRequest.rawTxHex).trim()
    });
    const txid = (await res.text()).trim();
    if (!res.ok) {
      throw new Error(`Bitcoin tx broadcast failed (HTTP ${res.status}): ${txid}`);
    }
    return {
      chain: this.chain,
      ok: true,
      hash: txid
    };
  }
}

export class EvmNativeAdapter extends NativeChainAdapter {
  constructor(config = {}) {
    super({
      chain: config.chain || 'ethereum-mainnet',
      nativeAsset: config.nativeAsset || 'ETH',
      rpcUrl: config.rpcUrl || DEFAULT_EVM_RPC_URL
    });
    this.decimals = Number.isInteger(config.decimals) ? config.decimals : 18;
  }

  validateAddress(address) {
    return typeof address === 'string' && /^0x[0-9a-fA-F]{40}$/.test(address.trim());
  }

  async rpcCall(method, params = []) {
    const res = await fetch(this.rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method,
        params
      })
    });
    if (!res.ok) {
      throw new Error(`EVM RPC ${method} failed with HTTP ${res.status}`);
    }
    const payload = await res.json();
    if (payload.error) {
      throw new Error(`EVM RPC error on ${method}: ${payload.error.message || JSON.stringify(payload.error)}`);
    }
    return payload.result;
  }

  async checkHealth() {
    try {
      const blockHex = await this.rpcCall('eth_blockNumber', []);
      return {
        chain: this.chain,
        nativeAsset: this.nativeAsset,
        ok: true,
        status: 200,
        blockNumber: parseInt(blockHex, 16)
      };
    } catch (err) {
      return {
        chain: this.chain,
        nativeAsset: this.nativeAsset,
        ok: false,
        error: err && err.message ? err.message : String(err)
      };
    }
  }

  async getNativeBalance(address) {
    if (!this.validateAddress(address)) {
      throw new Error(`Invalid EVM address: ${address}`);
    }
    const hexWei = await this.rpcCall('eth_getBalance', [address.trim(), 'latest']);
    const rawUnits = BigInt(hexWei);
    const divisor = BigInt(10) ** BigInt(this.decimals);
    const whole = rawUnits / divisor;
    const remainder = rawUnits % divisor;
    const formatted = `${whole.toString()}.${remainder.toString().padStart(this.decimals, '0').slice(0, 8)}`;

    return {
      chain: this.chain,
      address: address.trim(),
      asset: this.nativeAsset,
      rawUnits: rawUnits.toString(),
      balance: formatted
    };
  }

  async signAndBroadcast(txRequest = {}) {
    if (!txRequest.signedTxHex || !/^0x[0-9a-fA-F]+$/.test(String(txRequest.signedTxHex).trim())) {
      throw new Error(
        'Native EVM broadcast requires a signedTxHex string from a local signer (private keys never leave the signer).'
      );
    }
    const txHash = await this.rpcCall('eth_sendRawTransaction', [String(txRequest.signedTxHex).trim()]);
    return {
      chain: this.chain,
      ok: true,
      hash: txHash
    };
  }
}

export class PiNativeAdapter extends NativeChainAdapter {
  constructor(config = {}) {
    super({
      chain: config.chain || 'pi-mainnet',
      nativeAsset: config.nativeAsset || 'PI',
      rpcUrl: config.rpcUrl || DEFAULT_PI_RPC_URL
    });
  }

  validateAddress(address) {
    return typeof address === 'string' && /^[A-Z2-7]{56}$/.test(address.trim());
  }

  async getNativeBalance(address) {
    if (!this.validateAddress(address)) {
      throw new Error(`Invalid Pi address: ${address}`);
    }
    const base = this.rpcUrl.replace(/\/+$/, '');
    const res = await fetch(`${base}/accounts/${encodeURIComponent(address.trim())}`);
    if (!res.ok) {
      throw new Error(`Pi node account lookup failed with HTTP ${res.status}`);
    }
    const data = await res.json();
    const nativeBalance = Array.isArray(data.balances)
      ? data.balances.find((b) => b.asset_type === 'native')
      : null;

    return {
      chain: this.chain,
      address: address.trim(),
      asset: this.nativeAsset,
      balance: nativeBalance ? nativeBalance.balance : '0.0000000'
    };
  }

  async signAndBroadcast(txRequest = {}) {
    if (!txRequest.signedPayload) {
      throw new Error('Native Pi broadcast requires a locally signed payload.');
    }
    const base = this.rpcUrl.replace(/\/+$/, '');
    const res = await fetch(`${base}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(txRequest.signedPayload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Pi node broadcast failed: ${JSON.stringify(data)}`);
    }
    return {
      chain: this.chain,
      ok: true,
      hash: data.hash || null,
      raw: data
    };
  }
}

export class BearTrapWallet {
  constructor(options = {}) {
    this.walletName = String(options.walletName || 'beartrap').trim();
    this.satelliteRole = String(options.satelliteRole || 'wallet-core').trim();
    this.adapters = new Map();
    this.reporter =
      options.reporter ||
      new FortressWatchdogReporter({
        defaultApp: this.walletName,
        defaultChain: 'stellar-mainnet',
        defaultAsset: 'CVT',
        defaultQuoteAsset: 'USDC',
        satelliteRegion: options.satelliteRegion || 'global'
      });

    if (options.enableStellar !== false) {
      this.registerAdapter(new StellarNativeAdapter(options.stellar || {}));
    }
    if (options.enableBitcoin !== false) {
      this.registerAdapter(new BitcoinNativeAdapter(options.bitcoin || {}));
    }
    if (options.enableEvm !== false) {
      this.registerAdapter(new EvmNativeAdapter(options.evm || {}));
    }
    if (options.enablePi !== false) {
      this.registerAdapter(new PiNativeAdapter(options.pi || {}));
    }

    if (Array.isArray(options.adapters)) {
      for (const adapter of options.adapters) {
        this.registerAdapter(adapter);
      }
    }
  }

  registerAdapter(adapter) {
    if (!(adapter instanceof NativeChainAdapter) || !adapter.chain) {
      throw new Error('Adapter must be a NativeChainAdapter instance with a non-empty chain name');
    }
    this.adapters.set(adapter.chain, adapter);
    return this;
  }

  getAdapter(chain) {
    const adapter = this.adapters.get(String(chain || '').trim());
    if (!adapter) {
      throw new Error(`No native adapter registered for chain "${chain}"`);
    }
    return adapter;
  }

  listChains() {
    return Array.from(this.adapters.keys());
  }

  validateAddress(chain, address) {
    return this.getAdapter(chain).validateAddress(address);
  }

  async getBalance(chain, address) {
    return this.getAdapter(chain).getNativeBalance(address);
  }

  async sendNative(chain, txRequest) {
    const adapter = this.getAdapter(chain);
    try {
      const outcome = await adapter.signAndBroadcast(txRequest);
      await this.reporter.sendReport({
        event_code: 'BEARTRAP_NATIVE_TX_BROADCAST',
        status: 'healthy',
        severity: 'info',
        asset: adapter.nativeAsset || 'CVT',
        quote_asset: 'USDC',
        source: { app: this.walletName, chain: adapter.chain },
        metadata: {
          role: this.satelliteRole,
          hash: outcome.hash || null,
          ledger: outcome.ledger || null
        }
      });
      return outcome;
    } catch (err) {
      await this.reporter.sendAlert({
        event_code: 'BEARTRAP_NATIVE_TX_FAILED',
        status: 'defense',
        severity: 'high',
        asset: adapter.nativeAsset || 'CVT',
        quote_asset: 'USDC',
        source: { app: this.walletName, chain: adapter.chain },
        metadata: {
          role: this.satelliteRole,
          error: err && err.message ? err.message : String(err)
        }
      });
      throw err;
    }
  }

  async runChainHealthSweep() {
    const results = [];
    for (const adapter of this.adapters.values()) {
      const health = await adapter.checkHealth();
      results.push(health);
      await this.reporter.sendReport({
        event_code: health.ok ? 'BEARTRAP_CHAIN_HEALTHY' : 'BEARTRAP_CHAIN_DEGRADED',
        status: health.ok ? 'healthy' : 'defense',
        severity: health.ok ? 'info' : 'high',
        asset: adapter.nativeAsset || 'CVT',
        quote_asset: 'USDC',
        source: { app: this.walletName, chain: adapter.chain },
        metadata: {
          role: this.satelliteRole,
          health
        }
      });
    }
    return results;
  }
}

export default BearTrapWallet;
