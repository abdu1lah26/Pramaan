import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { pool } from "./db";

const BOT_RE = /bot|crawler|spider|preview|facebookexternalhit|whatsapp|telegram|slack|curl|wget/i;

function decode(v: string | null): string | null {
  if (!v) return null;
  try {
    return decodeURIComponent(v).slice(0, 80);
  } catch {
    return v.slice(0, 80);
  }
}

export async function recordScan(pieceId: string) {
  const h = await headers();
  const ua = h.get("user-agent") ?? "";
  if (BOT_RE.test(ua)) return;

  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET missing");
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const sessionHash = createHmac("sha256", secret).update(`${ip}|${ua}`).digest("hex").slice(0, 32);

  await pool.query(
    `INSERT INTO scans (piece_id, session_hash, city, region, country)
     SELECT $1::uuid, $2::text, $3::text, $4::text, $5::text
     WHERE NOT EXISTS (
       SELECT 1 FROM scans
       WHERE piece_id = $1::uuid AND session_hash = $2::text
         AND created_at > now() - interval '10 minutes'
     )`,
    [
      pieceId,
      sessionHash,
      decode(h.get("x-vercel-ip-city")),
      decode(h.get("x-vercel-ip-country-region")),
      decode(h.get("x-vercel-ip-country")),
    ]
  );
}

export async function recentScans(pieceId: string) {
  const { rows } = await pool.query(
    `SELECT city, session_hash AS session
     FROM scans
     WHERE piece_id = $1 AND created_at > now() - interval '7 days'`,
    [pieceId]
  );
  return rows as { city: string | null; session: string }[];
}