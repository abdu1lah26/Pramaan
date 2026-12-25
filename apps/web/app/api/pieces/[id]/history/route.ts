import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getSessionArtisanId } from "@/lib/session";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const artisanId = await getSessionArtisanId();
  if (!artisanId) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "invalid piece id" }, { status: 400 });
  }

  const pieceRes = await pool.query(
    `SELECT id, title, artisan_id,
            EXISTS (SELECT 1 FROM events e WHERE e.piece_id = pieces.id AND e.kind = 'finished') AS finished
     FROM pieces WHERE id = $1`,
    [id]
  );
  if (pieceRes.rowCount === 0) {
    return NextResponse.json({ error: "piece not found" }, { status: 404 });
  }
  const p = pieceRes.rows[0];
  if (p.artisan_id !== artisanId) {
    return NextResponse.json({ error: "This saree belongs to another weaver." }, { status: 403 });
  }

  const { rows } = await pool.query(
    `SELECT seq, kind, note, photo_hash, captured_at
     FROM events WHERE piece_id = $1 ORDER BY seq ASC`,
    [id]
  );
  return NextResponse.json({
    piece: { id: p.id, title: p.title, finished: p.finished },
    events: rows,
  });
}