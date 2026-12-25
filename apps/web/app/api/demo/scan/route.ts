import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { pool } from "@/lib/db";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  if (process.env.DEMO_MODE !== "true") {
    return NextResponse.json({ error: "demo mode is off" }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const pieceId = typeof body.pieceId === "string" ? body.pieceId : "";
  const city = typeof body.city === "string" ? body.city.trim().slice(0, 40) : "";
  if (!UUID_RE.test(pieceId) || !city) {
    return NextResponse.json({ error: "pieceId and city are required" }, { status: 400 });
  }
  const piece = await pool.query("SELECT title FROM pieces WHERE id = $1", [pieceId]);
  if (piece.rowCount === 0 || !String(piece.rows[0].title).startsWith("[DEMO]")) {
    return NextResponse.json({ error: "only [DEMO] sandbox pieces allowed" }, { status: 403 });
  }
  await pool.query(
    "INSERT INTO scans (piece_id, session_hash, city, country) VALUES ($1, $2, $3, 'IN')",
    [pieceId, randomBytes(16).toString("hex"), city]
  );
  return NextResponse.json({ ok: true });
}
