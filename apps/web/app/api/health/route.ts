import { NextResponse } from "next/server";
import { generateClaimCode, hashEvent, GENESIS_HASH } from "../../../../../packages/core/src";

export async function GET() {
  const sampleHash = hashEvent(GENESIS_HASH, {
    pieceId: "demo",
    seq: 1,
    kind: "warp_set",
    note: "",
    photoHash: "",
    capturedAt: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true, sampleHash, sampleCode: generateClaimCode() });
}