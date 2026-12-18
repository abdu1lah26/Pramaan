import { createHash } from "node:crypto";

export const GENESIS_HASH = "0".repeat(64);


export interface ChainEvent {
  pieceId: string;
  seq: number;
  kind: string;
  note: string;
  photoHash: string;
  capturedAt: string;
}

export type StoredEvent = ChainEvent & { prevHash: string; hash: string };

export function hashEvent(previousHash: string, event: ChainEvent): string {
  const contents = JSON.stringify([
    previousHash,
    event.pieceId,
    event.seq,
    event.kind,
    event.note,
    event.photoHash,
    event.capturedAt,
  ]);

  return createHash("sha256").update(contents).digest("hex");
}