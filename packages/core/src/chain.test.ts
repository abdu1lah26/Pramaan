import { test, expect } from "vitest";
import { hashEvent, GENESIS_HASH } from "./chain.js";


const base = {
  pieceId: "p1",
  seq: 1,
  kind: "warp_set",
  note: "started",
  photoHash: "abc",
  capturedAt: "2026-12-20T10:00:00.000Z",
};

test("genesis hash is 64 zeros", () => {
  expect(GENESIS_HASH).toBe("0".repeat(64));
});

test("hash is 64 hex chars and deterministic", () => {
  const h1 = hashEvent(GENESIS_HASH, base);
  const h2 = hashEvent(GENESIS_HASH, { ...base });
  expect(h1).toMatch(/^[0-9a-f]{64}$/);
  expect(h1).toBe(h2);
});

test("changing any field changes the hash", () => {
  const h = hashEvent(GENESIS_HASH, base);
  expect(hashEvent(GENESIS_HASH, { ...base, note: "edited" })).not.toBe(h);
  expect(hashEvent(GENESIS_HASH, { ...base, seq: 2 })).not.toBe(h);
});

test("hash depends on the previous hash", () => {
  const a = hashEvent(GENESIS_HASH, base);
  const b = hashEvent("1".repeat(64), base);
  expect(a).not.toBe(b);
});