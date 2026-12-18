import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getKeys } from "@/lib/keys";
import {
  verifyChain,
  verifySignature,
} from "../../../../../../../packages/core/src";
import type { StoredEvent } from "../../../../../../../packages/core/src";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: pieceId } = await params;
  if (!UUID_RE.test(pieceId)) {
    return NextResponse.json({ error: "invalid piece id" }, { status: 400 });
  }

  const { rows } = await pool.query(
    `SELECT piece_id, seq, kind, note, photo_hash, captured_at, prev_hash, hash, signature
     FROM events WHERE piece_id = $1 ORDER BY seq ASC`,
    [pieceId]
  );
  if (rows.length === 0) {
    return NextResponse.json({ error: "piece not found" }, { status: 404 });
  }

  const events: StoredEvent[] = rows.map((r) => ({
    pieceId: r.piece_id,
    seq: r.seq,
    kind: r.kind,
    note: r.note ?? "",
    photoHash: r.photo_hash ?? "",
    capturedAt: new Date(r.captured_at).toISOString(),
    prevHash: r.prev_hash,
    hash: r.hash,
  }));

  const chain = verifyChain(events);
  const { publicKeyPem } = getKeys();
  const badSig = rows.find((r) => !verifySignature(publicKeyPem, r.hash, r.signature));

  return NextResponse.json({
    pieceId,
    events: rows.length,
    chainOk: chain.ok,
    brokenAt: chain.ok ? null : chain.brokenAt,
    signaturesOk: !badSig,
    badSignatureAt: badSig ? badSig.seq : null,
  });
}