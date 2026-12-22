import fs from 'fs';
import path from 'path';
import { BearTrapRegistry } from './beartrap-registry.js';
import { FortressWatchdogReporter } from './watchdog-reporter.js';

const DEFAULT_STATE_PATH = process.env.BEARTRAP_STATE_FILE || '/opt/fortress/beartrap-state.json';

export class BearTrapStore {
  constructor(options = {}) {
    this.filePath = path.resolve(
      String(options.filePath || DEFAULT_STATE_PATH).trim()
    );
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

  createEmptySnapshot() {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      accounts: [],
      satellites: []
    };
  }

  readSnapshot() {
    if (!fs.existsSync(this.filePath)) {
      return this.createEmptySnapshot();
    }
    const raw = fs.readFileSync(this.filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      version: Number(parsed.version || 1),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      satellites: Array.isArray(parsed.satellites) ? parsed.satellites : []
    };
  }

  writeSnapshot(snapshot = {}) {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });

    const normalized = {
      version: 1,
      updatedAt: new Date().toISOString(),
      accounts: Array.isArray(snapshot.accounts) ? snapshot.accounts : [],
      satellites: Array.isArray(snapshot.satellites) ? snapshot.satellites : []
    };

    const tempPath = `${this.filePath}.tmp.${process.pid}`;
    fs.writeFileSync(tempPath, `${JSON.stringify(normalized, null, 2)}\n`, {
      encoding: 'utf8',
      mode: 0o600
    });
    fs.renameSync(tempPath, this.filePath);
    fs.chmodSync(this.filePath, 0o600);

    return normalized;
  }

  saveRegistry(registry, options = {}) {
    if (!(registry instanceof BearTrapRegistry)) {
      throw new Error('saveRegistry() requires a BearTrapRegistry instance');
    }

    const saved = this.writeSnapshot({
      accounts: registry.listAccounts(),
      satellites: registry.listSatellites()
    });

    if (options.reportWatchdog) {
      this.reporter
        .sendReport({
          event_code: 'BEARTRAP_STATE_SAVED',
          status: 'healthy',
          severity: 'info',
          asset: 'CVT',
          quote_asset: 'USDC',
          source: { app: 'beartrap', chain: 'multi-chain' },
          metadata: {
            filePath: this.filePath,
            accountCount: saved.accounts.length,
            satelliteCount: saved.satellites.length
          }
        })
        .catch(() => {});
    }

    return saved;
  }

  loadRegistry(registryOptions = {}) {
    const snapshot = this.readSnapshot();
    const registry = new BearTrapRegistry({
      ...registryOptions,
      accounts: snapshot.accounts,
      satellites: snapshot.satellites
    });

    return {
      registry,
      snapshot
    };
  }
}

export default BearTrapStore;
