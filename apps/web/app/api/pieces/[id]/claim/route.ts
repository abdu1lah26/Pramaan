import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getPepper } from "@/lib/pepper";
import { decideClaim } from "../../../../../../../packages/core/src";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_WRONG_ATTEMPTS = 10;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: pieceId } = await params;
  if (!UUID_RE.test(pieceId)) {
    return NextResponse.json({ error: "invalid piece id" }, { status: 400 });
  }
  const body = await req.json().catch(() => ({}));
  const code = typeof body.code === "string" ? body.code : "";
  if (!code.trim()) {
    return NextResponse.json({ error: "code is required" }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(
      `SELECT claim_code_hash, claimed_at, claim_attempts, repeat_claims
       FROM pieces WHERE id = $1 FOR UPDATE`,
      [pieceId]
    );
    if (res.rowCount === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "piece not found" }, { status: 404 });
    }
    const piece = res.rows[0];

    if (piece.claim_attempts >= MAX_WRONG_ATTEMPTS) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { outcome: "locked", message: "Too many wrong codes. This piece is locked for claiming." },
        { status: 429 }
      );
    }

    const outcome = decideClaim(
      code,
      { claimCodeHash: piece.claim_code_hash, claimedAt: piece.claimed_at },
      getPepper()
    );

    if (outcome === "wrong_code") {
      await client.query("UPDATE pieces SET claim_attempts = claim_attempts + 1 WHERE id = $1", [pieceId]);
      await client.query("COMMIT");
      return NextResponse.json(
        {
          outcome,
          message: "That code is not correct.",
          attemptsLeft: MAX_WRONG_ATTEMPTS - (piece.claim_attempts + 1),
        },
        { status: 403 }
      );
    }

    if (outcome === "first_claim") {
      await client.query("UPDATE pieces SET claimed_at = now() WHERE id = $1", [pieceId]);
      await client.query("COMMIT");
      return NextResponse.json({ outcome, message: "Claimed. This piece is now registered to you." });
    }

    // already_claimed: correct code used again -> possible cloned tag
    await client.query("UPDATE pieces SET repeat_claims = repeat_claims + 1 WHERE id = $1", [pieceId]);
    await client.query("COMMIT");
    return NextResponse.json(
      {
        outcome,
        message: "Warning: this code was already used. The tag may have been copied.",
        repeatClaims: piece.repeat_claims + 1,
      },
      { status: 409 }
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}