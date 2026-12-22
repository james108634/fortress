# AGENTS.md — The Fortress (`thefortress.tech`)

## Project Overview
The Fortress is a sovereign, Stellar-based multi-chain cryptocurrency exchange and asset platform running on a Hostinger VPS (`/root/fortress-src`). Core components include:
- **Frontend:** React + Vite (`src/`)
- **Backend:** Node.js + Express + PostgreSQL (`server.js`, `server/db.js`, `server/schema.sql`, `server/migrate.js`)
- **Wallet & Custody:** BearTrap (`src/beartrap/`, `vps-sync/`)
- **AI & Monitoring:** A.L.F.R.E.D. concierge & watchdog (`src/components/alfred/`)
- **Native Asset:** Conviction (`CVT`) on Stellar Mainnet

## Non-Negotiable Rules
1. **Pure JavaScript Only:** Write all code in `.js` / `.jsx`. Never introduce TypeScript (`.ts`, `.tsx`, type annotations, interfaces, or `tsconfig`). If you encounter TypeScript syntax, convert it to clean JavaScript.
2. **No SaaS Lock-In / No Base44:** Do not add or reintroduce Base44 SDKs, hosted auth wrappers, or external SaaS dependencies. Keep all infrastructure self-hosted.
3. **Domain Hygiene:** The production domain is `thefortress.tech`. Flag and clean up stale `.shop` domain references in routes, configs, and watchdog scripts unless explicitly marked as an authorized email address.
4. **Protect Production & Secrets:** Never overwrite `.env`, Nginx configs, systemd units, or Stellar Mainnet keys/issuer configs without explicit approval.
5. **Plan Before Editing:** Always inspect the relevant files first and present a short, concrete plan before modifying code. Keep diffs focused and minimal.

## Current Priorities
1. **Audit Blocked Routes:** Inspect `src/App.jsx`, `src/components/FeatureUnavailable.jsx`, and `src/components/trade/TradingUnavailable.jsx`. Identify every route currently stubbed out and prepare clean restoration/replacement paths for Trading and AMM flows.
2. **Verify BearTrap & Database Wiring:** Check `src/beartrap/`, `vps-sync/`, `server.js`, `server/db.js`, and `server/schema.sql` for broken imports, schema mismatches, or missing `.env.example` variables.
3. **Preserve A.L.F.R.E.D.:** Keep `Alfred.jsx`, `AlfredChat.jsx`, `AlfredConcierge.jsx`, and `alfred.jsonc` functional and isolated from unrelated UI refactors.
4. **Clean Builds:** After any frontend or backend change, verify there are no syntax or import errors (e.g., `npm run build` or `node --check server.js`) before finishing.

## Working Style
- Be direct and pragmatic; skip filler explanations.
- Never silently delete working files or features—ask first if something looks deprecated.
- When syncing or editing files that exist in both `src/beartrap/` and `vps-sync/`, keep them consistent.
