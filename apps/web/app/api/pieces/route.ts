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
} from "../../../../../packages/core/src";

const DEMO_ARTISAN_ID = "11111111-1111-1111-1111-111111111111";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  const artisanId =
    typeof body.artisanId === "string" ? body.artisanId : DEMO_ARTISAN_ID;

  const { privateKeyPem } = getKeys();
  const pieceId = randomUUID();
  const claimCode = generateClaimCode();
  const capturedAt = new Date().toISOString();

  const first = {
    pieceId,
    seq: 1,
    kind: "piece_registered",
    note: "",
    photoHash: "",
    capturedAt,
  };
  const hash = hashEvent(GENESIS_HASH, first);
  const signature = signHash(privateKeyPem, hash);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "INSERT INTO pieces (id, artisan_id, title, claim_code_hash) VALUES ($1, $2, $3, $4)",
      [pieceId, artisanId, title, hashClaimCode(claimCode)],
    );
    await client.query(
      `INSERT INTO events (id, piece_id, seq, kind, note, photo_hash, captured_at, prev_hash, hash, signature)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        randomUUID(),
        pieceId,
        1,
        first.kind,
        first.note,
        first.photoHash,
        capturedAt,
        GENESIS_HASH,
        hash,
        signature,
      ],
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  // claimCode is returned ONCE here; only its hash is stored.
  return NextResponse.json(
    { pieceId, title, claimCode, firstHash: hash },
    { status: 201 },
  );
}

export async function GET() {
  const { rows } = await pool.query(
    `SELECT p.id, p.title, p.claimed_at,
            EXISTS (SELECT 1 FROM events e WHERE e.piece_id = p.id AND e.kind = 'finished') AS finished
     FROM pieces p
     WHERE p.title NOT LIKE '[DEMO]%'
     ORDER BY p.created_at DESC
     LIMIT 50`,
  );
  return NextResponse.json({ pieces: rows });
}
