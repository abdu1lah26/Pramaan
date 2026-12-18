import { test, expect } from "vitest";
import { hashEvent, GENESIS_HASH } from "./chain";
import type { ChainEvent, StoredEvent } from "./chain";
import { verifyChain } from "./verify.js";

function build(n: number): StoredEvent[] {
  const out: StoredEvent[] = [];
  let prev = GENESIS_HASH;
  for (let i = 1; i <= n; i++) {
    const e: ChainEvent = {
      pieceId: "p1",
      seq: i,
      kind: "step",
      note: `n${i}`,
      photoHash: `h${i}`,
      capturedAt: `2026-12-2${i}T10:00:00.000Z`,
    };
    const hash = hashEvent(prev, e);
    out.push({ ...e, prevHash: prev, hash });
    prev = hash;
  }
  return out;
}

test("valid chain passes", () => {
  expect(verifyChain(build(4))).toEqual({ ok: true });
});

test("empty chain passes", () => {
  expect(verifyChain([])).toEqual({ ok: true });
});

test("edited note is caught at that event", () => {
  const chain = build(4);
  chain[1] = { ...chain[1], note: "edited" };
  expect(verifyChain(chain)).toEqual({ ok: false, brokenAt: 2 });
});

test("edit plus recomputed own hash is caught at the next event", () => {
  const chain = build(4);
  const { prevHash, hash, ...rest } = chain[1];
  const edited = { ...rest, note: "edited" };
  chain[1] = { ...edited, prevHash, hash: hashEvent(prevHash, edited) };
  expect(verifyChain(chain)).toEqual({ ok: false, brokenAt: 3 });
});

test("deleted middle event is caught", () => {
  const chain = build(4);
  chain.splice(1, 1);
  expect(verifyChain(chain)).toEqual({ ok: false, brokenAt: 3 });
});

test("first event must start from genesis", () => {
  const chain = build(2);
  chain[0] = { ...chain[0], prevHash: "1".repeat(64) };
  expect(verifyChain(chain)).toEqual({ ok: false, brokenAt: 1 });
});