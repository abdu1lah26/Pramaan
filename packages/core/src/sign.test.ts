import { test, expect } from "vitest";
import { generateKeyPair, signHash, verifySignature } from "./sign.js";

const hash = "a".repeat(64);

test("valid signature verifies", () => {
  const { publicKeyPem, privateKeyPem } = generateKeyPair();
  const sig = signHash(privateKeyPem, hash);
  expect(verifySignature(publicKeyPem, hash, sig)).toBe(true);
});

test("signature fails for a different hash", () => {
  const { publicKeyPem, privateKeyPem } = generateKeyPair();
  const sig = signHash(privateKeyPem, hash);
  expect(verifySignature(publicKeyPem, "b".repeat(64), sig)).toBe(false);
});

test("signature from another key fails", () => {
  const a = generateKeyPair();
  const b = generateKeyPair();
  const sig = signHash(b.privateKeyPem, hash);
  expect(verifySignature(a.publicKeyPem, hash, sig)).toBe(false);
});

test("garbage signature returns false, does not throw", () => {
  const { publicKeyPem } = generateKeyPair();
  expect(verifySignature(publicKeyPem, hash, "not-a-signature")).toBe(false);
});