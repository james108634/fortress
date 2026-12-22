# Fortress Watchdog Hub Receiver

## Purpose
This hub endpoint lets satellite Alfred instances report incidents back to The Fortress core, then exposes a founder-only incident feed.

Core topology:
- Fortress Hub chain: `stellar`
- Initial satellite set: `ethereum`, `solana`, `bsc`, `polygon`, `avalanche`, `cardano`, `pi`, `bitcoin`

## Endpoints
- `POST /api/watchdog/report`
- `GET /api/watchdog/reports`

## Required Environment Variables (Hub)
```env
FORTRESS_WATCHDOG_INGEST_SECRET=change_me_ingest_secret
FORTRESS_FOUNDER_DASHBOARD_KEY=change_me_founder_feed_key
```

Optional:
```env
FORTRESS_FOUNDER_ALERT_WEBHOOK=https://your-founder-alert-destination.example.com/webhook
FORTRESS_FOUNDER_CONTACT=james108634@thefortress.shop
FORTRESS_FOUNDER_ALERT_WEBHOOK_SECRET=change_me_founder_webhook_secret
FORTRESS_HUB_BASE_URL=https://thefortress.tech
```

If `FORTRESS_FOUNDER_ALERT_WEBHOOK` is not set, the hub uses this built-in default sink:
- `POST /api/watchdog/founder-alert-webhook`

## Satellite Alfred Configuration
Point each satellite watchdog to the Fortress hub ingest endpoint:
```env
FORTRESS_ALERT_WEBHOOK=https://thefortress.tech/api/watchdog/report
FORTRESS_ALERT_SECRET=change_me_ingest_secret
FORTRESS_SATELLITE_APP=beartrap-btc
FORTRESS_SATELLITE_CHAIN=bitcoin
```

Satellite examples:
```env
# Ethereum satellite
FORTRESS_SATELLITE_APP=beartrap-eth
FORTRESS_SATELLITE_CHAIN=ethereum

# Solana satellite
FORTRESS_SATELLITE_APP=beartrap-sol
FORTRESS_SATELLITE_CHAIN=solana

# BNB Chain satellite
FORTRESS_SATELLITE_APP=beartrap-bsc
FORTRESS_SATELLITE_CHAIN=bsc

# Polygon satellite
FORTRESS_SATELLITE_APP=beartrap-polygon
FORTRESS_SATELLITE_CHAIN=polygon

# Avalanche satellite
FORTRESS_SATELLITE_APP=beartrap-avax
FORTRESS_SATELLITE_CHAIN=avalanche

# Cardano satellite
FORTRESS_SATELLITE_APP=beartrap-ada
FORTRESS_SATELLITE_CHAIN=cardano

# Pi satellite
FORTRESS_SATELLITE_APP=beartrap-pi
FORTRESS_SATELLITE_CHAIN=pi

# Bitcoin satellite
FORTRESS_SATELLITE_APP=beartrap-btc
FORTRESS_SATELLITE_CHAIN=bitcoin
```

## Ingest Example
```bash
curl -X POST https://thefortress.tech/api/watchdog/report \
  -H "Content-Type: application/json" \
  -H "X-Fortress-Alert-Secret: change_me_ingest_secret" \
  -d '{
    "event_code":"ALFRED_WATCHDOG_FLOOR_BREACH",
    "status":"defense",
    "severity":"high",
    "price":4.91,
    "asset":"CVT",
    "quote_asset":"USDC",
    "source":{"app":"beartrap-btc","chain":"bitcoin"},
    "timestamp_utc":"2026-05-26T00:00:00.000Z"
  }'
```

## Founder Feed Example
```bash
curl "https://thefortress.tech/api/watchdog/reports?limit=50" \
  -H "X-Founder-Dashboard-Key: change_me_founder_feed_key"
```

Dedicated founder alert feed:
```bash
curl "https://thefortress.tech/api/watchdog/founder-alerts?limit=50" \
  -H "X-Founder-Dashboard-Key: change_me_founder_feed_key"
```

## Notes
- `POST /api/watchdog/report` returns `202 Accepted` when a report is accepted.
- The founder feed requires the founder dashboard key and returns newest incidents first.
- Reports are kept in memory on the current server process.
