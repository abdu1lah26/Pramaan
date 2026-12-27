# Pramaan (प्रमाण)

**A tamper-evident making history for hand-woven Banarasi silk sarees, so a buyer can check what they are buying.**

Built for **Hack Uttar Pradesh 2026** · Track: *ODOP & Cultural Heritage Tech* (authenticity provenance for UP's One District One Product artisans).

- **Live demo:** https://pramaan-woad.vercel.app
- **Judges: start here →** open the live site, tap **"Judges: see the buyer side"** (`/demo`) to watch a forged record get caught.
- **Design, threat model and limits:** see [DESIGN.md](./DESIGN.md)
- **Team:** _add names as registered on Unstop_

> **About the images in the demo:** the photos on the demo saree are **AI-generated** (each step's note says so). Real weavers would take their own photos.

---

## The problem

Powerloom copies are sold as hand-woven Banarasi silk, and a buyer cannot tell the difference. A printed QR code alone does not help, because it can be photocopied onto a fake. Most Banaras weavers earn a small share of a saree's retail price and use few digital tools, so any fix has to work on a basic phone with weak signal.

## What Pramaan does

1. **The weaver registers a saree** on their phone. The system creates its record, a **QR code** and a **secret one-time claim code**.
2. **The weaver logs each making step** (warp set, weaving, zari work, two close-up photos, finished) with a photo. This works **offline**: steps wait on the phone and sync when signal returns.
3. **Every step is chained and signed.** Each step's hash includes the previous step's hash, and the server signs it with an Ed25519 key. Changing any old step breaks the chain.
4. **The buyer scans the QR with their own phone camera.** No app, no login. They see the full making history with photos, **re-verified on every scan**: green if untouched, red if anything was changed.
5. **The buyer claims the saree** with the secret code from inside the tag. It works once. A second use shows a "copied tag" warning.
6. **Scans are watched.** If an unclaimed saree's QR is scanned from several far-apart cities, the page warns of a possible copied tag.
7. **Two close-up photos** (weave edge or back, and the corner beside the tag) are required before a saree can be marked finished, and the buyer sees them first: *"match the saree in your hand"*.

The app is available in **English and Hindi**, and the printed tag is bilingual.

## Try it

### As a judge (2 minutes)

1. Open https://pramaan-woad.vercel.app → **Judges: see the buyer side** (`/demo`).
2. Click **1. Create sandbox saree** → the buyer view turns **green**.
3. Click **2. Forge: edit a note** → **red** ("changed at step 2").
4. Create a fresh sandbox and click **3. Forge smarter: edit + recompute hashes** → still **red**, because the forger cannot re-sign.
5. Click the four city buttons → a **"possible copied tag"** warning appears.

### As a weaver

Log in from the home page with a demo account (also listed under "Judges: demo logins" on the login page):

| Weaver | Mobile | PIN |
|---|---|---|
| Ramesh Yadav | 9000000001 | 4821 |
| Shabnam Ansari | 9000000002 | 7364 |
| Kailash Maurya | 9000000003 | 2950 |

Then: **+ New saree** → pick a type → register → print the tag → log steps (try airplane mode) → open the buyer page.

> Demo accounts and PINs are for the prototype only. A real rollout would use an SMS code and enrolment through the weavers' group.

## Tech stack

- **App:** Next.js (App Router), TypeScript, Tailwind CSS, installable PWA with a service worker
- **Core logic:** `packages/core`, a plain TypeScript package with unit tests (Vitest): hash chain, verification, Ed25519 signing, claim codes, scan assessment
- **Database:** PostgreSQL (Docker locally, Neon in production)
- **Hosting:** Vercel
- **Offline:** IndexedDB outbox (`idb`), ordered and idempotent sync
- **Crypto:** Node `crypto` only (SHA-256, HMAC, Ed25519, scrypt). No blockchain, see DESIGN.md for why.

## Repository layout

```
apps/web/            Next.js app (weaver screens, buyer page, API routes)
packages/core/       hash chain, signing, claim codes, scan rule (+ tests)
db/                  schema.sql, seed.sql, scans.sql
docker-compose.yml   local PostgreSQL
DESIGN.md            architecture, protocols, threat model, limits
```

## Run it locally

Requirements: Node 20+, Docker Desktop.

```bash
# 1. database
docker compose up -d
docker exec -i pramaan-db psql -U pramaan -d pramaan < db/schema.sql
docker exec -i pramaan-db psql -U pramaan -d pramaan < db/seed.sql

# 2. dependencies (from the repo root)
npm install

# 3. secrets: generate a signing key pair, then two random secrets
cd apps/web
node scripts/gen-keys.mjs
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # run twice: SESSION_SECRET and CLAIM_PEPPER
```

Create `apps/web/.env.local`:

```
DATABASE_URL=postgres://pramaan:pramaan@localhost:5432/pramaan
SIGNING_PUBLIC_KEY="...output of gen-keys..."
SIGNING_PRIVATE_KEY="...output of gen-keys..."
SESSION_SECRET=...64 hex characters...
CLAIM_PEPPER=...64 hex characters...
DEMO_MODE=true
```

```bash
# 4. demo weavers (adds the three accounts above)
node --env-file=.env.local scripts/seed-weavers.mjs

# 5. run
npm run dev          # http://localhost:3000
```

Run the unit tests:

```bash
cd packages/core
npm test
```

> **Keep `CLAIM_PEPPER` and the signing keys safe.** If `CLAIM_PEPPER` is lost or changed, claim codes of sarees registered with it can no longer be verified.
> Never commit `.env.local`.

### Offline mode

The service worker is registered only in **production builds**. To test offline loading locally, run `npm run build && npm start` and open the page once while online. Offline *saving and syncing of steps* also works in `npm run dev` (it uses IndexedDB, not the service worker).

## Environment variables

| Name | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SIGNING_PUBLIC_KEY` / `SIGNING_PRIVATE_KEY` | Ed25519 key pair (PEM, newlines as `\n`) used to sign every step |
| `SESSION_SECRET` | signs the weaver login cookie (32+ characters) |
| `CLAIM_PEPPER` | server-side secret mixed into stored claim codes (32+ characters) |
| `DEMO_MODE` | `true` enables the `/demo` sandbox and its forgery endpoints; they only act on pieces titled `[DEMO]…` |

## Honest limits (short version)

Pramaan proves that a saree's record **was not changed after it was recorded**, and it makes copied tags noticeable. It does **not** prove that a saree was really handwoven when it was first registered: a dishonest weaver can record a lie, and we record it faithfully. The server holds the signing key, and city detection comes from the network address and is approximate. Full list with mitigations and roadmap in [DESIGN.md](./DESIGN.md#limits-and-what-we-do-not-claim).

## Evidence sources

Problem statistics used in the pitch are **reported figures from published studies and press, cited by source name in DESIGN.md**. We did not independently re-verify them.