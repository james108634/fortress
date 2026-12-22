import { Router } from 'express';
import { BearTrapStore } from './beartrap-store.js';
import { runSavedStateSweep } from './beartrap-state-sweep.js';
import { fetchWatchdogFeed, searchWatchdogFeed } from './watchdog-feed.js';
import { BearTrapTransferBuilder } from './beartrap-signer.js';

export class BearTrapApiService {
  constructor(options = {}) {
    this.stateFile =
      options.stateFile ||
      process.env.BEARTRAP_STATE_FILE ||
      '/opt/fortress/beartrap-state.json';
    this.enablePi = Boolean(options.enablePi);
    this.evmRpcUrl = options.evmRpcUrl || process.env.EVM_RPC_URL || '';
    this.piRpcUrl = options.piRpcUrl || process.env.PI_NODE_RPC_URL || '';

    this.store = new BearTrapStore({ filePath: this.stateFile });
    this.signer = new BearTrapTransferBuilder({
      enablePi: this.enablePi,
      evm: this.evmRpcUrl ? { rpcUrl: this.evmRpcUrl } : undefined,
      pi: this.piRpcUrl ? { rpcUrl: this.piRpcUrl } : undefined
    });
  }

  getStatusSnapshot() {
    const { registry, snapshot } = this.store.loadRegistry({
      enablePi: this.enablePi,
      evm: this.evmRpcUrl ? { rpcUrl: this.evmRpcUrl } : undefined,
      pi: this.piRpcUrl ? { rpcUrl: this.piRpcUrl } : undefined
    });

    return {
      ok: true,
      wallet: 'beartrap',
      hub: 'the-fortress',
      stateFile: this.store.filePath,
      updatedAt: snapshot.updatedAt,
      chains: registry.wallet.listChains(),
      accounts: registry.listAccounts(),
      satellites: registry.listSatellites()
    };
  }

  async triggerSweep(options = {}) {
    return runSavedStateSweep({
      stateFile: this.stateFile,
      alias: options.alias || '',
      enablePi: options.enablePi !== undefined ? Boolean(options.enablePi) : this.enablePi,
      evmRpcUrl: options.evmRpcUrl || this.evmRpcUrl,
      piRpcUrl: options.piRpcUrl || this.piRpcUrl,
      reportWatchdog: options.reportWatchdog !== false
    });
  }

  buildUnsignedEnvelope(request = {}) {
    return this.signer.buildUnsignedTransfer(request);
  }

  async getRecentFeed(options = {}) {
    return fetchWatchdogFeed({
      limit: options.limit || 10,
      chain: options.chain || '',
      app: options.app || '',
      eventCode: options.eventCode || ''
    });
  }

  async searchFeed(options = {}) {
    return searchWatchdogFeed(options);
  }
}

export function createBearTrapRouter(options = {}) {
  const service = options.service || new BearTrapApiService(options);
  const dashboardKeyRequired = String(
    options.dashboardKey ||
    process.env.FORTRESS_FOUNDER_DASHBOARD_KEY ||
    ''
  ).trim();

  const router = Router();

  function hasFounderKey(req) {
    if (!dashboardKeyRequired) return false;
    const provided = String(req.get('X-Founder-Dashboard-Key') || '').trim();
    return Boolean(provided && provided === dashboardKeyRequired);
  }

  function requireFounderKey(req, res, next) {
    if (!hasFounderKey(req)) {
      return res.status(401).json({
        ok: false,
        error: 'Unauthorized: valid X-Founder-Dashboard-Key required'
      });
    }
    return next();
  }

  router.get('/status', (req, res) => {
    try {
      if (!hasFounderKey(req)) {
        return res.json({ ok: true, wallet: 'beartrap', hub: 'the-fortress', status: 'available' });
      }
      const status = service.getStatusSnapshot();
      res.json(status);
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err && err.message ? err.message : String(err)
      });
    }
  });

  router.post('/sweep', requireFounderKey, async (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const sweep = await service.triggerSweep({
        alias: body.alias || '',
        enablePi: Boolean(body.enablePi),
        reportWatchdog: body.reportWatchdog !== false
      });
      res.json(sweep);
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err && err.message ? err.message : String(err)
      });
    }
  });

  router.post('/unsigned-transfer', requireFounderKey, (req, res) => {
    try {
      const envelope = service.buildUnsignedEnvelope(req.body || {});
      res.json({
        ok: true,
        unsignedEnvelope: envelope
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err && err.message ? err.message : String(err)
      });
    }
  });

  router.get('/feed', requireFounderKey, async (req, res) => {
    try {
      const limit = Number(req.query.limit || 10);
      const feed = await service.getRecentFeed({
        limit: Number.isFinite(limit) && limit > 0 ? limit : 10,
        chain: req.query.chain ? String(req.query.chain) : '',
        app: req.query.app ? String(req.query.app) : '',
        eventCode: req.query.event_code ? String(req.query.event_code) : ''
      });
      res.json(feed);
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err && err.message ? err.message : String(err)
      });
    }
  });

  router.get('/feed/search', requireFounderKey, async (req, res) => {
    try {
      const limit = Number(req.query.limit || 10);
      const sinceValue = req.query.since ? String(req.query.since) : '';
      const since = sinceValue ? (Number.isFinite(Number(sinceValue)) ? Number(sinceValue) : Date.parse(sinceValue)) : 0;
      if (sinceValue && !Number.isFinite(since)) {
        return res.status(400).json({ ok: false, error: 'since must be a timestamp or ISO date.' });
      }
      const result = await service.searchFeed({
        limit: Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 500) : 10,
        eventCode: req.query.event_code ? String(req.query.event_code) : '',
        status: req.query.status ? String(req.query.status) : '',
        severity: req.query.severity ? String(req.query.severity) : '',
        chain: req.query.chain ? String(req.query.chain) : '',
        id: req.query.id ? String(req.query.id) : '',
        since,
        includeArchive: String(req.query.include_archive || '').toLowerCase() === 'true'
      });
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  });

  return router;
}

export default BearTrapApiService;
