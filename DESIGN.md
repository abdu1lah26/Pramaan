# Pramaan: Design

This document explains what Pramaan does, how it works, which attacks it stops, and which it does not. Everything described here is implemented in this repository unless it is under **Roadmap**.

## 1. Problem

Powerloom copies are sold as hand-woven Banarasi silk, and a buyer in a shop cannot tell the difference. The usual fixes have gaps:

- **A static QR code** can be photocopied onto a fake and still points to a real-looking page.
- **A GI tag or Handloom Mark** is a legal or paper claim; marketplaces do not check it at sale time.
- **Loom-level IoT** needs hardware on every loom and does not reach embroidery, brass or clay.

The weaver, who earns a small share of the retail price, gets no benefit from selling honest work, and cannot prove it.

### Evidence (reported figures, not independently verified by us)

We cite source names only. These are figures as reported in the sources listed, taken from our research notes; treat them as indicative.

| Reported figure | Source (as cited in our research) |
|---|---|
| About 78% of UP handicraft units depend on intermediaries | Institute for Human Development, report for the Crafts Council of India, 2026 |
| 80% of surveyed Varanasi weavers named powerloom competition as their top threat (a small sample of 100 male weavers in two localities) | IJCRT, April 2024 |
| A weaver reportedly receives roughly ₹2,000–₹3,000 of a ~₹40,000 pure silk saree | The Wire (2023), as cited by OneHash |
| Fewer than a quarter of surveyed weavers use digital marketplaces; connectivity, digital skills and language are the main reported barriers | Handloom weaver digital literacy surveys, as cited in our research notes |
| A forged GI-QR carpet case was reported in Kashmir, November 2026 | Kashmir Vision |

Because the barriers include language and weak connectivity, Pramaan is designed for a basic phone, Hindi first-class, and **offline-tolerant**. It is **not** designed as "offline-only": our research found good outdoor 4G/5G in eastern UP but weak indoor uploads, so we store-and-forward rather than assume no network.

## 2. What we built

Four layers, each stopping a different attack:

1. **History:** every making step is hash-chained to the one before it and signed by the server.
2. **Tag:** a public QR on the outside and a separate secret claim code inside.
3. **Watching:** every scan is logged with a coarse city; unusual spread triggers a warning.
4. **Physical anchor:** two close-up photos must exist before a saree can be finished, and buyers see them first.

```
 Weaver phone (PWA)                      Server (Next.js on Vercel)           Buyer phone
 ┌────────────────────┐   sync (HTTPS)  ┌────────────────────────────┐        ┌──────────────┐
 │ IndexedDB outbox   │ ──────────────▶ │ /api/pieces/:id/events      │        │ scans QR with │
 │  - events (UUID)   │  ordered,       │  - lock piece row           │        │ native camera │
 │  - compressed      │  idempotent     │  - assign seq               │        └──────┬───────┘
 │    photos          │                 │  - hash(prev, event)        │               │
 └────────────────────┘                 │  - Ed25519 sign             │               ▼
                                        │  - write to PostgreSQL      │        ┌──────────────┐
                                        └─────────────┬──────────────┘        │ /p/:id       │
                                                      │                       │ re-verifies   │
                                        ┌─────────────▼──────────────┐        │ chain +       │
                                        │ PostgreSQL (Neon)          │ ◀───── │ signatures,   │
                                        │ artisans, pieces, events,  │        │ logs the scan │
                                        │ photos, scans              │        └──────────────┘
                                        └────────────────────────────┘
```

## 3. Protocols

### 3.1 Hash chain

For event *n* of a piece:

```
hash_n = SHA-256( JSON.stringify([ prevHash, pieceId, seq, kind, note, photoHash, capturedAt ]) )
```

- The first event uses `prevHash = 64 zeros` (genesis).
- Fields are serialised as a **JSON array**, so field order is fixed and no delimiter trick can make two different events produce the same input.
- `signature_n = Ed25519-sign(privateKey, hash_n)`.
- `seq` is assigned by the server (1, 2, 3, … with no gaps).
- `photoHash` is the SHA-256 of the exact photo bytes, so photos are bound into the chain.

**Verification** (`verifyChain`, `verifySignature`, run on every buyer page load): recompute each hash, check `prevHash` links, check `seq` has no gaps, check every signature against the public key. The first bad step is reported.

Two forgeries are demonstrated on `/demo`:

| Forgery | Result |
|---|---|
| Edit a note in the database | Hash of that step changes, chain breaks there |
| Edit a note **and recompute every later hash** | Chain looks valid, but signatures fail because the forger does not hold the private key |

### 3.2 Offline sync

- The weaver's phone creates each event with a **client-generated UUID** and stores it in an IndexedDB outbox (with the compressed photo).
- Sync sends events **one at a time, oldest first**, so server-assigned sequence numbers match the order of making.
- The photo is uploaded first (`PUT /api/photos/:hash`; the server checks the JPEG signature, a 3 MB limit and that the bytes hash to the given hash), then the event.
- **Idempotent:** sending an event whose UUID already exists returns the stored result, so lost replies and retries never create duplicates.
- **Failure handling:** network errors, 5xx, 401, 408, 429 → stop, keep pending, retry later (order preserved). Other 4xx → mark that event *failed*, continue.
- The server locks the piece row (`SELECT … FOR UPDATE`) while appending, so two simultaneous events cannot receive the same `seq`.
- Sync runs every 15 seconds and when the browser reports it is back online, while the app is open. We do not rely on browser background sync, which is unreliable across browsers.
- A service worker (production builds) caches the app shell so the weaver screens load with no network.

### 3.3 Claim code

- 10 characters from a 32-symbol alphabet (no `0/O/1/I`), about 50 bits, shown as `XXXXX-XXXXX`. Typing is case-insensitive and ignores spaces and dashes.
- Stored as `h2:` + **HMAC-SHA-256(CLAIM_PEPPER, code)**. A stolen database alone is not enough to test guesses offline. Older records stored as plain SHA-256 are still accepted (compatibility).
- Compared in constant time.
- Outcomes: **first claim** sets the owner time; a **repeat use** of the correct code returns a *copied tag* warning and increments a counter shown on the page; **wrong code** increments an attempt counter, and after **10** wrong codes claiming is locked.
- The code is returned **once**, at registration. The server cannot show it again.

### 3.4 Printed tag

Two separate cut-out cards, bilingual:

- **Outer tag:** QR, saree name, weaver, the real website name (so a fake site behind a copied QR stands out).
- **Secret strip:** the claim code, with a warning never to keep it next to the QR.

### 3.5 Scan log and copied-tag warning

- Each buyer page view is logged with: time, an HMAC of (IP + user agent) as a pseudonymous device id, and city/region/country taken from the hosting platform's geo headers. Raw IP addresses are not stored.
- Not logged: the saree's own weaver, bots and link previews, and repeat views from the same device within 10 minutes.
- **Rule** (`assessScans`, unit tested): flag when scans in the last 7 days come from **4 or more different cities**, or, if the saree is unclaimed, from **10 or more different devices**.
- The warning is advice, not an accusation: *"A genuine saree is rarely scanned in so many places. Compare the cloth in your hand with the photos."*

### 3.6 Physical anchor

The server refuses `finished` until two photo-bearing steps exist: `macro_edge` (weave edge or the back of the brocade) and `macro_tag` (a corner with the hangtag in frame). The buyer page shows both at the top.

### 3.7 Weaver authentication

- Login with **mobile number + 4-digit PIN**; the PIN is stored with scrypt and a per-user salt.
- 5 wrong PINs lock the account for 5 minutes. Unknown numbers get the same error as wrong PINs (no account enumeration).
- Session: an HMAC-signed cookie (30 days, `HttpOnly`, `SameSite=Lax`, `Secure` in production).
- Authorisation: a weaver can only create sarees under their own account and add steps to their own sarees (checked in the same transaction as the write). Buyer pages, QR images, photo viewing, verification and claiming are public.

### 3.8 Demo sandbox

`/demo` creates `[DEMO]` sarees and lets a visitor forge them and simulate scans. The endpoints refuse anything unless `DEMO_MODE=true` **and** the piece title starts with `[DEMO]`, and real weavers cannot create titles starting with `[DEMO]` (titles are built from a fixed list of weave types).

## 4. Data model

```
artisans(id, name, group_name, phone UNIQUE, pin_hash, failed_attempts, locked_until)
pieces(id, artisan_id → artisans, title, claim_code_hash, claimed_at, claim_attempts, repeat_claims)
events(id UUID, piece_id → pieces, seq, kind, note, photo_hash, captured_at,
       prev_hash, hash, signature, UNIQUE(piece_id, seq))
photos(hash PRIMARY KEY, data BYTEA)
scans(id, piece_id → pieces, session_hash, city, region, country, created_at)
```

Photos are stored in PostgreSQL (`BYTEA`) to keep deployment to one database; they are content-addressed by hash.

## 5. Threat model

| Attack | What stops it | Status |
|---|---|---|
| Someone edits a step in the database | Hash chain breaks; page turns red | Built, demonstrated |
| Edits a step and recomputes all later hashes | Cannot re-sign; signature check fails | Built, demonstrated |
| QR photocopied onto fake sarees | Scan log, copied-tag warning, one-time claim | Built, demonstrated (simulated cities) |
| Claim code guessed or stolen | HMAC-stored, 10-attempt lock, single use | Built |
| Database leak exposes unclaimed codes | Only keyed hashes stored | Built |
| Genuine tag moved onto a fake saree | Two close-up photos matched by the buyer by eye | Built (relies on the buyer looking) |
| Fake website behind a copied QR | Real website name printed beside the QR | Built (printed tag) |
| Weak or no signal in the workshop | Offline outbox, ordered idempotent sync, offline app shell | Built |
| Another weaver writes into my saree | Login plus server-side ownership check | Built |
| Duplicate or reordered events from retries | UUID idempotency, ordered sync, row lock | Built |
| Weaver's phone number exposed to buyers | Buyer page shows name and group only | Built |

## 6. Limits and what we do not claim

We call this **tamper-evident**, not tamper-proof or "authentic by itself".

1. **It does not prove the saree was handwoven when first recorded.** If someone photographs a powerloom saree on day one, we record that faithfully. A weaver's word and photos are not verified. *Mitigation (roadmap):* co-signing by a weavers' group or cooperative, and checks against Handloom Mark / Silk Mark / GI authorised-user registers (we found no public API for these).
2. **The server operator can sign.** Whoever holds the private key and database can rewrite and re-sign history. *Mitigation (roadmap):* the cooperative holds the key (or a managed key vault), and periodic anchoring of the latest hash to a public append-only log.
3. **A copied QR can race the real buyer.** On an *unclaimed* saree, a faker can copy the tag before the real buyer claims it. The scan log and the claim step reduce this, they do not remove it.
4. **The tag does not survive wear.** After purchase the physical tag is removed, so long-term trust rests on the claimed digital record and the photos.
5. **The two close-up photos help only if the buyer compares them.** The server checks that photos exist, not what they show.
6. **City detection is approximate.** It comes from the network address and can be off by cities on mobile data. That is why the warning is advice.
7. **Prototype authentication.** PIN login is a demo-grade choice. A real rollout would use an SMS code and enrolment through the weavers' group.
8. **Anyone can register a saree through a weaver account.** There is no vetting of weavers in this prototype.
9. **Demo images are AI-generated and labelled as such.** The two close-up photos on the demo saree are demo images too.
10. **Registration needs a network** (the secret code is created by the server), and printing the secret strip has to happen on the registration screen because the code is shown only once.

## 7. Why these choices

- **Why no blockchain?** A public chain does not fix the real gap (the first record can still be false), adds cost and complexity for artisans, and a signed hash chain already gives tamper-evidence. Anchoring a hash to a public log is on the roadmap as an add-on, not a dependency.
- **Why a PWA, not a native app?** Buyers must not install anything, and weavers get one codebase that is installable and works offline. The buyer side is a plain web page opened from the phone's own camera.
- **Why one PostgreSQL, photos included?** One free-tier database keeps the deployment simple for a two-week build. The photo table is the first thing to move to object storage at scale.
- **Why offline-tolerant, not offline-only?** Research showed good outdoor coverage in eastern UP but weak indoor uploads and outages, so store-and-forward fits better than a fully local design, and the claim, verification and registration flows need the server anyway.
- **Why a core package with tests?** The trust logic (chain, signatures, claim codes, scan rule) is plain TypeScript with unit tests, separate from the web app, so it can be reviewed without reading UI code.

## 8. Testing

- Unit tests in `packages/core` cover: hash determinism and sensitivity to every field, chain verification (valid, empty, edited, edited-and-rehashed, deleted event, wrong genesis), Ed25519 signatures (valid, wrong hash, wrong key, garbage), claim codes (format, uniqueness, normalisation, wrong code, peppered and legacy hashes), and the scan rule (thresholds, duplicate city spellings, claimed vs unclaimed).
- Manual end-to-end checks: offline save and reconnect, duplicate sync, server-side rule for `finished`, per-weaver isolation, claim flow (wrong, first, repeat), forgery demos, printed tag.

## 9. Roadmap

Ordered by value for real rollout:

1. Weavers' group or cooperative **co-signs** the `finished` step; the group holds the signing key.
2. Optional **Handloom Mark / Silk Mark / GI authorised-user ID** on each saree, shown as "stated by the weaver", later checked against registers.
3. **Public anchoring** of each piece's latest hash to an append-only log.
4. **Ownership transfer** (resale, inheritance) with a new claim code.
5. **Phone OTP login** and weaver enrolment through the group.
6. Pre-issued batches of tags so registration works offline.
7. Tamper-evident physical seal on the tag; NFC chip for high-value pieces.
8. Other ODOP crafts (chikankari, carpets, brass, terracotta) using the same protocol, with craft-specific close-up steps.