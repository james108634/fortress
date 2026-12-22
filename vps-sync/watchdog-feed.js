import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_EVENTS_FILE = process.env.FORTRESS_WATCHDOG_EVENTS_FILE || '/opt/fortress/watchdog-events.json';
const DEFAULT_ARCHIVE_FILE = process.env.FORTRESS_WATCHDOG_ARCHIVE_FILE || '/opt/fortress/watchdog-archive.json';

function readEvents(filePath) {
  try {
    const value = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.events)) return value.events;
    if (Array.isArray(value?.reports)) return value.reports;
    return [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw new Error(`Unable to read watchdog feed ${filePath}: ${error.message}`);
  }
}

function normalizedTime(record) {
  const value = record?.received_at || record?.reported_at || record?.timestamp_utc || record?.timestamp || '';
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : 0;
}

function matches(record, filters) {
  const equals = (actual, expected) => !expected || String(actual || '').toLowerCase() === String(expected).toLowerCase();
  if (!equals(record.event_code, filters.eventCode)) return false;
  if (!equals(record.status, filters.status)) return false;
  if (!equals(record.severity, filters.severity)) return false;
  if (!equals(record.source?.chain, filters.chain)) return false;
  if (!equals(record.source?.app, filters.app)) return false;
  if (!equals(record.id, filters.id)) return false;
  if (filters.since && normalizedTime(record) < filters.since) return false;
  return true;
}

export async function fetchWatchdogFeed(options = {}) {
  const livePath = path.resolve(options.eventsFile || DEFAULT_EVENTS_FILE);
  const archivePath = path.resolve(options.archiveFile || DEFAULT_ARCHIVE_FILE);
  const records = [...readEvents(livePath)];
  if (options.includeArchive) records.push(...readEvents(archivePath));

  const unique = new Map();
  for (const record of records) {
    if (!record || typeof record !== 'object') continue;
    const id = String(record.id || `${record.event_code || 'event'}:${normalizedTime(record)}`);
    unique.set(id, record);
  }
  const filtered = Array.from(unique.values())
    .filter((record) => matches(record, options))
    .sort((a, b) => normalizedTime(b) - normalizedTime(a));
  const requested = Number(options.limit);
  const limit = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 500) : 10;
  const reports = filtered.slice(0, limit);
  return { ok: true, total: filtered.length, returned: reports.length, reports };
}

export async function searchWatchdogFeed(options = {}) {
  return fetchWatchdogFeed(options);
}

export default fetchWatchdogFeed;
