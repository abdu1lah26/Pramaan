import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  const { rows } = await pool.query("SELECT id, name FROM artisans");
  return NextResponse.json({ ok: true, artisans: rows });
}