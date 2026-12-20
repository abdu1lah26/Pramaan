import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { GENESIS_HASH, hashEvent } from "../../../../../../packages/core/src";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  if (process.env.DEMO_MODE !== "true") {
    return NextResponse.json({ error: "demo mode is off" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const pieceId = typeof body.pieceId === "string" ? body.pieceId : "";
  const mode = body.mode === "edit" || body.mode === "edit_and_rehash" ? body.mode : "";
  if (!UUID_RE.test(pieceId) || !mode) {
    return NextResponse.json({ error: "pieceId and mode are required" }, { status: 400 });
  }

  const piece = await pool.query("SELECT title FROM pieces WHERE id = $1", [pieceId]);
  if (piece.rowCount === 0 || !String(piece.rows[0].title).startsWith("[DEMO]")) {
    return NextResponse.json({ error: "only [DEMO] sandbox pieces can be tampered with" }, { status: 403 });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT id, seq, kind, note, photo_hash, captured_at, hash
       FROM events WHERE piece_id = $1 ORDER BY seq FOR UPDATE`,
      [pieceId]
    );
    if (rows.length < 3) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "sandbox has too few events" }, { status: 400 });
    }

    const target = rows[1]; // forge step 2
    const forgedNote = "Machine-made powerloom saree (forged to look hand-woven)";

    if (mode === "edit") {
      await client.query("UPDATE events SET note = $1 WHERE id = $2", [forgedNote, target.id]);
    } else {
      // attacker recomputes every hash from the edited step onward, but cannot re-sign
      let prev: string = rows[0].hash;
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        const note = i === 1 ? forgedNote : r.note ?? "";
        const hash = hashEvent(prev, {
          pieceId,
          seq: r.seq,
          kind: r.kind,
          note,
          photoHash: r.photo_hash ?? "",
          capturedAt: new Date(r.captured_at).toISOString(),
        });
        await client.query(
          "UPDATE events SET note = $1, prev_hash = $2, hash = $3 WHERE id = $4",
          [note, prev, hash, r.id]
        );
        prev = hash;
      }
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  return NextResponse.json({ ok: true, mode });
}