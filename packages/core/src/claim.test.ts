import { test, expect } from "vitest";
import {
  generateClaimCode,
  normalizeClaimCode,
  hashClaimCode,
  claimCodeMatches,
  decideClaim,
} from "./claim";

test("code has format XXXXX-XXXXX and no look-alike characters", () => {
  for (let i = 0; i < 200; i++) {
    const code = generateClaimCode();
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/);
  }
});

test("codes are different each time", () => {
  const set = new Set(Array.from({ length: 200 }, () => generateClaimCode()));
  expect(set.size).toBe(200);
});

test("normalize ignores case, spaces and dashes", () => {
  expect(normalizeClaimCode(" ab2cd-ef3gh ")).toBe("AB2CDEF3GH");
});

test("hash matches the same code typed differently", () => {
  const code = generateClaimCode();
  const stored = hashClaimCode(code);
  expect(claimCodeMatches(code.toLowerCase().replace("-", " "), stored)).toBe(true);
});

test("wrong code does not match", () => {
  const stored = hashClaimCode(generateClaimCode());
  expect(claimCodeMatches("AAAAA-AAAAA", stored)).toBe(false);
});

test("decideClaim: first, repeat and wrong", () => {
  const code = generateClaimCode();
  const claimCodeHash = hashClaimCode(code);
  expect(decideClaim(code, { claimCodeHash, claimedAt: null })).toBe("first_claim");
  expect(decideClaim(code, { claimCodeHash, claimedAt: new Date() })).toBe("already_claimed");
  expect(decideClaim("AAAAA-AAAAA", { claimCodeHash, claimedAt: null })).toBe("wrong_code");
});