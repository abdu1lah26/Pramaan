import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getKeys } from "@/lib/keys";
import { hashEvent, signHash } from "../../../../../../../packages/core/src";
import { getSessionArtisanId } from "@/lib/session";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: pieceId } = await params;
  if (!UUID_RE.test(pieceId)) {
    return NextResponse.json({ error: "invalid piece id" }, { status: 400 });
  }
  const artisanId = await getSessionArtisanId();
  if (!artisanId) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const kind = typeof body.kind === "string" ? body.kind.trim() : "";
  if (!UUID_RE.test(eventId) || !kind) {
    return NextResponse.json(
      { error: "eventId (uuid) and kind are required" },
      { status: 400 },
    );
  }
  const note = typeof body.note === "string" ? body.note : "";
  const photoHash = typeof body.photoHash === "string" ? body.photoHash : "";

  const when = new Date(body.capturedAt ?? Date.now());
  if (Number.isNaN(when.getTime())) {
    return NextResponse.json({ error: "invalid capturedAt" }, { status: 400 });
  }
  const capturedAt = when.toISOString(); // normalised, so verify recomputes the same string

  const { privateKeyPem } = getKeys();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const piece = await client.query(
      "SELECT id, artisan_id FROM pieces WHERE id = $1 FOR UPDATE",
      [pieceId],
    );
    if (piece.rowCount === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "piece not found" }, { status: 404 });
    }
    if (piece.rows[0].artisan_id !== artisanId) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { error: "This saree belongs to another weaver." },
        { status: 403 },
      );
    }

    // Idempotency: same event id again -> return what we already stored.
    const existing = await client.query(
      "SELECT piece_id, seq, hash FROM events WHERE id = $1",
      [eventId],
    );
    if (existing.rowCount && existing.rowCount > 0) {
      await client.query("ROLLBACK");
      const row = existing.rows[0];
      if (row.piece_id !== pieceId) {
        return NextResponse.json(
          { error: "eventId belongs to another piece" },
          { status: 409 },
        );
      }
      return NextResponse.json({
        eventId,
        seq: row.seq,
        hash: row.hash,
        duplicate: true,
      });
    }

    if (kind === "macro_edge" || kind === "macro_tag") {
      if (!photoHash) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "This step needs a close-up photo." }, { status: 400 });
      }
    }
    if (kind === "finished") {
      const have = await client.query(
        `SELECT DISTINCT kind FROM events
         WHERE piece_id = $1 AND kind IN ('macro_edge', 'macro_tag') AND photo_hash <> ''`,
        [pieceId]
      );
      if (have.rowCount !== 2) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          { error: "Add both close-up photos before finishing this saree." },
          { status: 400 }
        );
      }
    }

    const last = await client.query(
      "SELECT seq, hash FROM events WHERE piece_id = $1 ORDER BY seq DESC LIMIT 1",
      [pieceId],
    );
    const prevHash: string = last.rows[0].hash;
    const seq: number = last.rows[0].seq + 1;

    const hash = hashEvent(prevHash, {
      pieceId,
      seq,
      kind,
      note,
      photoHash,
      capturedAt,
    });
    const signature = signHash(privateKeyPem, hash);

    await client.query(
      `INSERT INTO events (id, piece_id, seq, kind, note, photo_hash, captured_at, prev_hash, hash, signature)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        eventId,
        pieceId,
        seq,
        kind,
        note,
        photoHash,
        capturedAt,
        prevHash,
        hash,
        signature,
      ],
    );
    await client.query("COMMIT");
    return NextResponse.json(
      { eventId, seq, hash, duplicate: false },
      { status: 201 },
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
