import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { pool } from "@/lib/db";
import { getKeys } from "@/lib/keys";
import {
  GENESIS_HASH,
  hashEvent,
  signHash,
  generateClaimCode,
  hashClaimCode,
} from "../../../../../../packages/core/src";

const DEMO_ARTISAN_ID = "11111111-1111-1111-1111-111111111111";

const STEPS = [
  { kind: "piece_registered", note: "Karwa saree registered by the weaver" },
  { kind: "warp_set", note: "Real silk warp threads set on the loom" },
  { kind: "weaving_half", note: "Hand weaving 50% complete" },
  { kind: "finished", note: "Weaving finished" },
];

export async function POST() {
  if (process.env.DEMO_MODE !== "true") {
    return NextResponse.json({ error: "demo mode is off" }, { status: 403 });
  }

  const { privateKeyPem } = getKeys();
  const pieceId = randomUUID();
  const claimCode = generateClaimCode();
  const now = Date.now();

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "INSERT INTO pieces (id, artisan_id, title, claim_code_hash) VALUES ($1, $2, $3, $4)",
      [pieceId, DEMO_ARTISAN_ID, "[DEMO] Banarasi Karwa saree", hashClaimCode(claimCode)]
    );

    let prev = GENESIS_HASH;
    for (let i = 0; i < STEPS.length; i++) {
      const seq = i + 1;
      const capturedAt = new Date(now - (STEPS.length - i) * 3 * 24 * 3600 * 1000).toISOString();
      const ev = { pieceId, seq, kind: STEPS[i].kind, note: STEPS[i].note, photoHash: "", capturedAt };
      const hash = hashEvent(prev, ev);
      const signature = signHash(privateKeyPem, hash);
      await client.query(
        `INSERT INTO events (id, piece_id, seq, kind, note, photo_hash, captured_at, prev_hash, hash, signature)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [randomUUID(), pieceId, seq, ev.kind, ev.note, "", capturedAt, prev, hash, signature]
      );
      prev = hash;
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  return NextResponse.json({ pieceId, claimCode }, { status: 201 });
}