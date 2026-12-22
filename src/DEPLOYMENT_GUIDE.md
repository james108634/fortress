# The Fortress VPS Deployment Guide

## Release status

The code now has a production web server, PostgreSQL-backed verified-email accounts, server-side sessions, a same-origin Alfred API, and live aggregate market reference data. This is deployment scaffolding, not approval to operate a public exchange. The trading UI and on-chain settlement paths still require a complete implementation and independent security review. Do not accept deposits or enable real-money trading until that work and the legal/compliance requirements are complete.

## Required services and configuration

Use a supported Node.js LTS release, PostgreSQL, an SMTP provider, and an OpenAI API project/model for Alfred. Market data runs without a provider key through Binance public market data and CoinPaprika. A CoinMarketCap key is optional; set CMC_PRO_API_KEY or CMC_API_KEY to enable it as the primary market source. Keep .env outside source control and readable only by the service account. Copy the variable names from .env.example; supply actual secrets through your VPS secret store or a root-owned environment file.

Production startup requires DATABASE_URL, APP_ORIGIN, FOUNDER_EMAIL, a 32-character-or-longer SESSION_SECRET, SMTP settings, OPENAI_API_KEY, and ALFRED_MODEL. Market-data provider keys are optional. Set ADMIN_EMAILS only for approved administrator accounts. The founder tier is assigned only to the verified account matching FOUNDER_EMAIL; no client-supplied tier is trusted.

Production startup requires DATABASE_SSL=verify-full so PostgreSQL connections validate the server certificate. For a database on the same VPS, configure a certificate-valid local PostgreSQL endpoint; do not disable TLS to bypass certificate errors. The Node process must bind to 127.0.0.1 behind a local reverse proxy.

Alfred sends the current question and recent user messages to the configured OpenAI Responses API. store:false is set for API responses, but the application still sends that content to the selected provider for processing. Publish an accurate privacy notice and review provider terms before opening registration.

## Build and start

From the project root on the VPS or a controlled Linux build runner:

1. Install locked dependencies with npm ci --include=dev.
2. Build frontend assets with npm run build.
3. Run the additive schema setup once with npm run db:migrate.
4. Start the service with npm start.
5. Verify GET /api/health through the local reverse proxy before making the site public.

The Node service binds to 127.0.0.1 by default. Put Nginx or another maintained reverse proxy in front of it, terminate TLS there, redirect HTTP to HTTPS, and forward requests to the local Node port. Expose only SSH, HTTP, and HTTPS through the VPS firewall; restrict SSH to trusted source addresses.

The email verification token appears in the /verify-email query string. Configure proxy access logs to omit or redact query strings for that path. Do not log request bodies, cookies, passwords, session tokens, provider credentials, or verification links.

Run one Node process unless a shared rate-limit store is configured. The current request limiter uses per-process memory. Configure automated PostgreSQL backups, test restoration, monitor disk and memory, and keep the OS and Node runtime patched.

## Before public exchange operation

- Implement and independently audit every actual order, cancellation, swap, withdrawal, staking, and custody path. These operations are currently disabled in the routed application and fail closed at the transaction API.
- Verify CVT issuer controls, supply, distributor balances, deployed contract IDs, contract administrators, and liquidity directly on the intended chain. Configuration constants are not on-chain proof.
- Add MFA for founder and administrative accounts, account recovery, password reset, session management, audit logging, and abuse monitoring.
- Complete jurisdiction-specific exchange, KYC/AML, sanctions, privacy, consumer disclosure, incident response, and custody reviews with qualified professionals.
- Add a tested key-management and incident process. Never put wallet seeds or signing keys in this web server's environment.
- Obtain the actual production domain and VPS details before writing a host-specific Nginx and systemd configuration.
