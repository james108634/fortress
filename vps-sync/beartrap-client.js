export class BearTrapClient {
  constructor(options = {}) {
    this.baseUrl = String(
      options.baseUrl || (typeof window !== 'undefined' && window.location ? window.location.origin : 'https://thefortress.tech')
    ).replace(/\/+$/, '');
    this.dashboardKey = String(options.dashboardKey || '').trim();
  }

  setDashboardKey(key) {
    this.dashboardKey = String(key || '').trim();
  }

  async requestJson(pathName, options = {}) {
    const url = `${this.baseUrl}${pathName}`;
    const headers = {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(this.dashboardKey ? { 'X-Founder-Dashboard-Key': this.dashboardKey } : {}),
      ...(options.headers || {})
    };

    const response = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) {
      const msg = data.error || `Request failed (${response.status}) for ${pathName}`;
      throw new Error(msg);
    }
    return data;
  }

  getStatus() {
    return this.requestJson('/api/beartrap/status');
  }

  triggerSweep(body = { reportWatchdog: true }) {
    return this.requestJson('/api/beartrap/sweep', {
      method: 'POST',
      body
    });
  }

  buildUnsignedTransfer(payload = {}) {
    return this.requestJson('/api/beartrap/unsigned-transfer', {
      method: 'POST',
      body: payload
    });
  }

  getFeed(params = {}) {
    const qs = new URLSearchParams();
    if (params.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return this.requestJson(`/api/beartrap/feed${query ? `?${query}` : ''}`);
  }

  searchFeed(params = {}) {
    const qs = new URLSearchParams();
    if (params.event_code) qs.set('event_code', String(params.event_code).trim());
    if (params.status) qs.set('status', String(params.status).trim());
    if (params.severity) qs.set('severity', String(params.severity).trim());
    if (params.chain) qs.set('chain', String(params.chain).trim());
    if (params.id) qs.set('id', String(params.id).trim());
    if (params.since) qs.set('since', String(params.since).trim());
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.include_archive !== undefined) {
      qs.set('include_archive', String(Boolean(params.include_archive)));
    }
    const query = qs.toString();
    return this.requestJson(`/api/beartrap/feed/search${query ? `?${query}` : ''}`);
  }
}

export default BearTrapClient;
