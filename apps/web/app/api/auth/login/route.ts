import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { verifyPin } from "@/lib/pin";
import { setSession } from "@/lib/session";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_FAILS = 5;
const LOCK_MINUTES = 5;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const artisanId = typeof body.artisanId === "string" ? body.artisanId : "";
  const pin = typeof body.pin === "string" ? body.pin : "";
  if (!UUID_RE.test(artisanId) || !/^\d{4}$/.test(pin)) {
    return NextResponse.json({ error: "Enter your name and a 4-digit PIN." }, { status: 400 });
  }

  const { rows } = await pool.query(
    "SELECT id, name, pin_hash, failed_attempts, locked_until FROM artisans WHERE id = $1",
    [artisanId]
  );
  const a = rows[0];
  if (!a || !a.pin_hash) {
    return NextResponse.json({ error: "Wrong name or PIN." }, { status: 401 });
  }

  if (a.locked_until && new Date(a.locked_until) > new Date()) {
    return NextResponse.json(
      { error: "Too many wrong PINs. Try again in a few minutes." },
      { status: 429 }
    );
  }

  if (!verifyPin(pin, a.pin_hash)) {
    const fails = a.failed_attempts + 1;
    if (fails >= MAX_FAILS) {
      await pool.query(
        `UPDATE artisans SET failed_attempts = 0,
           locked_until = now() + ($2 || ' minutes')::interval WHERE id = $1`,
        [artisanId, String(LOCK_MINUTES)]
      );
      return NextResponse.json(
        { error: `Too many wrong PINs. Locked for ${LOCK_MINUTES} minutes.` },
        { status: 429 }
      );
    }
    await pool.query("UPDATE artisans SET failed_attempts = $2 WHERE id = $1", [artisanId, fails]);
    return NextResponse.json(
      { error: "Wrong name or PIN.", attemptsLeft: MAX_FAILS - fails },
      { status: 401 }
    );
  }

  await pool.query("UPDATE artisans SET failed_attempts = 0, locked_until = NULL WHERE id = $1", [artisanId]);
  await setSession(artisanId);
  return NextResponse.json({ ok: true, name: a.name });
}