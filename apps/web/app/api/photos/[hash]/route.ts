import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getSessionArtisanId } from "@/lib/session";

const HASH_RE = /^[0-9a-f]{64}$/;
const MAX_BYTES = 3 * 1024 * 1024;

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ hash: string }> }
) {
  if (!(await getSessionArtisanId())) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { hash } = await params;
  if (!HASH_RE.test(hash)) {
    return NextResponse.json({ error: "invalid hash" }, { status: 400 });
  }

  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length === 0 || buf.length > MAX_BYTES) {
    return NextResponse.json({ error: "photo must be 1 byte to 3 MB" }, { status: 413 });
  }
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (!isJpeg) {
    return NextResponse.json({ error: "only JPEG photos are accepted" }, { status: 415 });
  }
  if (createHash("sha256").update(buf).digest("hex") !== hash) {
    return NextResponse.json({ error: "photo does not match its hash" }, { status: 400 });
  }

  await pool.query(
    "INSERT INTO photos (hash, data) VALUES ($1, $2) ON CONFLICT (hash) DO NOTHING",
    [hash, buf]
  );
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ hash: string }> }
) {
  const { hash } = await params;
  if (!HASH_RE.test(hash)) {
    return new Response("invalid hash", { status: 400 });
  }
  const { rows } = await pool.query("SELECT data FROM photos WHERE hash = $1", [hash]);
  if (rows.length === 0) {
    return new Response("not found", { status: 404 });
  }
  return new Response(new Uint8Array(rows[0].data), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}