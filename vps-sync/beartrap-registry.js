import { BearTrapWallet } from './beartrap-wallet.js';
import { FortressWatchdogReporter } from './watchdog-reporter.js';

export class BearTrapRegistry {
  constructor(options = {}) {
    this.wallet =
      options.wallet ||
      new BearTrapWallet({
        walletName: 'beartrap',
        satelliteRole: 'registry-router',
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

    this.accounts = new Map();
    this.satellites = new Map();

    if (Array.isArray(options.accounts)) {
      for (const acct of options.accounts) {
        this.registerAccount(acct);
      }
    }

    if (Array.isArray(options.satellites)) {
      for (const sat of options.satellites) {
        this.registerSatellite(sat);
      }
    }
  }

  registerAccount(account = {}) {
    const alias = String(account.alias || '').trim();
    const chain = String(account.chain || '').trim();
    const address = String(account.address || '').trim();

    if (!alias) {
      throw new Error('Account alias is required');
    }

    const adapter = this.wallet.getAdapter(chain);
    if (!adapter.validateAddress(address)) {
      throw new Error(`Invalid address "${address}" for chain "${chain}"`);
    }

    const record = {
      alias,
      chain: adapter.chain,
      asset: adapter.nativeAsset,
      address,
      role: account.role ? String(account.role).trim() : 'native-account',
      updatedAt: new Date().toISOString()
    };

    this.accounts.set(alias, record);
    return record;
  }

  getAccount(alias) {
    const record = this.accounts.get(String(alias || '').trim());
    if (!record) {
      throw new Error(`Unknown account alias "${alias}"`);
    }
    return record;
  }

  listAccounts() {
    return Array.from(this.accounts.values());
  }

  registerSatellite(satellite = {}) {
    const chain = String(satellite.chain || '').trim();
    if (!chain) {
      throw new Error('Satellite chain is required');
    }

    const record = {
      chain,
      satelliteName: String(satellite.satelliteName || `sentinel-${chain}`).trim(),
      oracleName: String(satellite.oracleName || `oracle-${chain}`).trim(),
      endpointUrl: satellite.endpointUrl ? String(satellite.endpointUrl).trim() : '',
      enabled: satellite.enabled !== false,
      updatedAt: new Date().toISOString()
    };

    this.satellites.set(chain, record);
    return record;
  }

  getSatellite(chain) {
    const key = String(chain || '').trim();
    return (
      this.satellites.get(key) || {
        chain: key,
        satelliteName: `sentinel-${key}`,
        oracleName: `oracle-${key}`,
        endpointUrl: '',
        enabled: true,
        updatedAt: new Date().toISOString()
      }
    );
  }

  listSatellites() {
    return Array.from(this.satellites.values());
  }

  async getAccountBalance(alias) {
    const account = this.getAccount(alias);
    const balance = await this.wallet.getBalance(account.chain, account.address);
    return {
      alias: account.alias,
      role: account.role,
      ...balance
    };
  }

  async dispatchSatelliteSync(chain, payload = {}) {
    const sat = this.getSatellite(chain);
    let remoteResponse = null;

    if (sat.enabled && sat.endpointUrl) {
      const res = await fetch(sat.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chain: sat.chain,
          satelliteName: sat.satelliteName,
          oracleName: sat.oracleName,
          payload,
          timestamp_utc: new Date().toISOString()
        })
      });
      const text = await res.text();
      try {
        remoteResponse = text ? JSON.parse(text) : null;
      } catch (_err) {
        remoteResponse = { raw: text };
      }
      if (!res.ok) {
        throw new Error(`Satellite "${sat.satelliteName}" returned HTTP ${res.status}`);
      }
    }

    const report = await this.reporter.sendReport({
      event_code: payload.event_code || 'SATELLITE_EXCHANGE_SYNC_OK',
      status: payload.status || 'healthy',
      severity: payload.severity || 'info',
      price: payload.price === undefined ? null : payload.price,
      asset: payload.asset || 'CVT',
      quote_asset: payload.quote_asset || 'USDC',
      source: {
        app: sat.satelliteName,
        chain: sat.chain
      },
      metadata: {
        oracle: sat.oracleName,
        endpointConfigured: Boolean(sat.endpointUrl),
        remoteResponse,
        detail: payload.metadata || {}
      }
    });

    return {
      ok: true,
      satellite: sat,
      remoteResponse,
      watchdog: report
    };
  }
}

export default BearTrapRegistry;
