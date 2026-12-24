import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { verifyPin } from "@/lib/pin";
import { setSession } from "@/lib/session";

const MAX_FAILS = 5;
const LOCK_MINUTES = 5;
const WRONG = "Wrong mobile number or PIN.";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
  const pin = typeof body.pin === "string" ? body.pin : "";
  if (!/^\d{10}$/.test(phone) || !/^\d{4}$/.test(pin)) {
    return NextResponse.json({ error: "Enter your 10-digit mobile number and 4-digit PIN." }, { status: 400 });
  }

  const { rows } = await pool.query(
    "SELECT id, name, pin_hash, failed_attempts, locked_until FROM artisans WHERE phone = $1",
    [phone]
  );
  const a = rows[0];
  if (!a || !a.pin_hash) {
    // same answer as a wrong PIN, so nobody can test which numbers exist
    return NextResponse.json({ error: WRONG }, { status: 401 });
  }

  if (a.locked_until && new Date(a.locked_until) > new Date()) {
    return NextResponse.json({ error: "Too many wrong PINs. Try again in a few minutes." }, { status: 429 });
  }

  if (!verifyPin(pin, a.pin_hash)) {
    const fails = a.failed_attempts + 1;
    if (fails >= MAX_FAILS) {
      await pool.query(
        `UPDATE artisans SET failed_attempts = 0,
           locked_until = now() + ($2 || ' minutes')::interval WHERE id = $1`,
        [a.id, String(LOCK_MINUTES)]
      );
      return NextResponse.json({ error: `Too many wrong PINs. Locked for ${LOCK_MINUTES} minutes.` }, { status: 429 });
    }
    await pool.query("UPDATE artisans SET failed_attempts = $2 WHERE id = $1", [a.id, fails]);
    return NextResponse.json({ error: WRONG, attemptsLeft: MAX_FAILS - fails }, { status: 401 });
  }

  await pool.query("UPDATE artisans SET failed_attempts = 0, locked_until = NULL WHERE id = $1", [a.id]);
  await setSession(a.id);
  return NextResponse.json({ ok: true, name: a.name });
}