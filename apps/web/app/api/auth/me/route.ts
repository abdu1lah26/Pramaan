import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getSessionArtisanId } from "@/lib/session";

export async function GET() {
  const id = await getSessionArtisanId();
  if (!id) return NextResponse.json({ error: "not logged in" }, { status: 401 });
  const { rows } = await pool.query(
    "SELECT id, name, group_name FROM artisans WHERE id = $1 AND pin_hash IS NOT NULL",
    [id]
  );
  if (rows.length === 0) return NextResponse.json({ error: "not logged in" }, { status: 401 });
  return NextResponse.json({ artisan: rows[0] });
}