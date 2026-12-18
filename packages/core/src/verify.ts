import { hashEvent, GENESIS_HASH } from "./chain";
import type { StoredEvent } from "./chain";

export type VerifyResult = { ok: true } | { ok: false; brokenAt: number };

export function verifyChain(events: StoredEvent[]): VerifyResult {
  let expectedPrev = GENESIS_HASH;

  for (let i = 0; i < events.length; i++) {
    const { prevHash, hash, ...event } = events[i];
    const expectedSeq = i + 1;

    if (
      event.seq !== expectedSeq ||
      prevHash !== expectedPrev ||
      hashEvent(prevHash, event) !== hash
    ) {
      return { ok: false, brokenAt: event.seq };
    }

    expectedPrev = hash;
  }

  return { ok: true };
}