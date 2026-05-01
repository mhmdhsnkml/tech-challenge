# Tech Challenge

## Quick Start

1. **Use Node 24:**
   ```bash
   nvm use
   ```
   (Requires Node 24 — see `.nvmrc`)

2. **Start Postgres:**
   ```bash
   docker compose up -d
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   (Default: `DATABASE_URL=postgres://app:app@localhost:55432/tech_challenge`, `PORT=38080`)

4. **Install dependencies:**
   ```bash
   npm install
   ```

5. **Start the dev server:**
   ```bash
   npm run dev
   ```
   This runs: `drizzle-kit push` → `seed.ts` (idempotent) → `tsx watch src/server.ts`

6. **Visit the API docs:**
   Open `http://localhost:38080/docs` for Swagger UI.

## Commands

- `npm run dev` — Push schema, seed (if empty), start dev server with hot reload
- `npm run db:reset` — Drop DB volume, re-up, push schema, re-seed
- `npm test` — Run state-machine unit tests
- `npm run test:integration` — Run lifecycle integration tests (Standard, Click & Collect, On-demand). Requires `npm run db:reset` first.

## Pre-seed

On first `npm run dev` (if DB is empty), the seed script creates:
- 2 merchants
- 4 couriers (`mock-standard`, `mock-express`, `mock-on-demand`, `mock-priority`)
- 6 orders across statuses (`order_placed`, `despatch_in_progress`, `in_transit`, `completed`, `ready_for_pickup`, `cancelled`)
- Flattened pickup/delivery columns per order
- ~8 parcels, ~12 products, 2 tracking events