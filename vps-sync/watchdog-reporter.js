const DEFAULT_WATCHDOG_URL = 'https://thefortress.tech/api/watchdog/report';
const DEFAULT_INGEST_SECRET = '';
const DEFAULT_SATELLITE_REGION = 'global';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeSource(source, fallbackApp, fallbackChain) {
  if (typeof source === 'string' && source.trim()) {
    return {
      app: source.trim(),
      chain: fallbackChain
    };
  }
  if (source && typeof source === 'object') {
    return {
      app: String(source.app || fallbackApp || 'fortress-satellite').trim(),
      chain: String(source.chain || fallbackChain || 'stellar-mainnet').trim()
    };
  }
  return {
    app: String(fallbackApp || 'fortress-satellite').trim(),
    chain: String(fallbackChain || 'stellar-mainnet').trim()
  };
}

export class FortressWatchdogReporter {
  constructor(options = {}) {
    this.url = String(
      options.url ||
      process.env.FORTRESS_WATCHDOG_URL ||
      DEFAULT_WATCHDOG_URL
    ).trim();

    this.secret = String(
      options.secret ||
      process.env.FORTRESS_WATCHDOG_INGEST_SECRET ||
      DEFAULT_INGEST_SECRET
    ).trim();

    this.satelliteRegion = String(
      options.satelliteRegion ||
      process.env.FORTRESS_SATELLITE_REGION ||
      DEFAULT_SATELLITE_REGION
    ).trim();

    this.defaultApp = String(options.defaultApp || 'fortress-satellite').trim();
    this.defaultChain = String(options.defaultChain || 'stellar-mainnet').trim();
    this.defaultAsset = String(options.defaultAsset || 'CVT').trim();
    this.defaultQuoteAsset = String(options.defaultQuoteAsset || 'USDC').trim();
    this.maxRetries = Number.isInteger(options.maxRetries) ? options.maxRetries : 2;
    this.retryDelayMs = Number.isInteger(options.retryDelayMs) ? options.retryDelayMs : 500;
    this.timeoutMs = Number.isInteger(options.timeoutMs) ? options.timeoutMs : 8000;
  }

  buildPayload(event = {}) {
    const normalizedSource = normalizeSource(
      event.source,
      this.defaultApp,
      this.defaultChain
    );

    const payload = {
      event_code: String(event.event_code || event.eventCode || 'SATELLITE_EVENT').trim(),
      status: String(event.status || 'healthy').trim(),
      severity: String(event.severity || 'info').trim(),
      price: event.price === undefined ? null : event.price,
      asset: String(event.asset || this.defaultAsset).trim(),
      quote_asset: String(event.quote_asset || event.quoteAsset || this.defaultQuoteAsset).trim(),
      satellite_region: String(
        event.satellite_region ||
        event.satelliteRegion ||
        this.satelliteRegion
      ).trim(),
      source: normalizedSource,
      timestamp_utc: String(event.timestamp_utc || event.timestampUtc || new Date().toISOString()).trim()
    };

    if (event.metadata && typeof event.metadata === 'object' && !Array.isArray(event.metadata)) {
      payload.metadata = event.metadata;
    }

    return payload;
  }

  async sendReport(event = {}) {
    if (!this.secret) throw new Error('FORTRESS_WATCHDOG_INGEST_SECRET is required to report watchdog events.');
    const payload = this.buildPayload(event);
    let lastError = null;

    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const response = await fetch(this.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Fortress-Alert-Secret': this.secret
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        clearTimeout(timer);

        const rawText = await response.text();
        let data = null;
        try {
          data = rawText ? JSON.parse(rawText) : null;
        } catch (_parseErr) {
          data = { raw: rawText };
        }

        if (response.ok) {
          return {
            ok: true,
            status: response.status,
            event_id: data && data.event_id ? data.event_id : null,
            data,
            payload
          };
        }

        const err = new Error(`Watchdog ingest failed with HTTP ${response.status}: ${rawText}`);
        err.status = response.status;
        err.data = data;
        lastError = err;

        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          break;
        }
      } catch (err) {
        clearTimeout(timer);
        lastError = err;
      }

      if (attempt < this.maxRetries) {
        await sleep(this.retryDelayMs * (attempt + 1));
      }
    }

    throw lastError || new Error('Failed to deliver watchdog report');
  }

  async sendHeartbeat(source = {}, extra = {}) {
    return this.sendReport({
      ...extra,
      event_code: extra.event_code || 'SATELLITE_HEARTBEAT_OK',
      status: extra.status || 'healthy',
      severity: extra.severity || 'info',
      source
    });
  }

  async sendAlert(event = {}) {
    return this.sendReport({
      ...event,
      status: event.status || 'defense',
      severity: event.severity || 'high'
    });
  }
}

export async function reportWatchdogEvent(event = {}, options = {}) {
  const reporter = new FortressWatchdogReporter(options);
  return reporter.sendReport(event);
}

export default FortressWatchdogReporter;
