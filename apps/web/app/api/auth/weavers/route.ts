import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  const { rows } = await pool.query(
    "SELECT id, name, group_name FROM artisans WHERE pin_hash IS NOT NULL ORDER BY name"
  );
  return NextResponse.json({ weavers: rows });
}