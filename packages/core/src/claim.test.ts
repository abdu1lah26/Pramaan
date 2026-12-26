import { test, expect } from "vitest";
import {
  generateClaimCode,
  normalizeClaimCode,
  hashClaimCode,
  claimCodeMatches,
  decideClaim,
  hashClaimCode as hashWith,
  claimCodeMatches as matchWith,
  decideClaim as decideWith,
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

const PEPPER = "test-pepper-0123456789abcdef0123456789";

test("peppered hash is marked h2 and differs from the plain hash", () => {
  const code = "AB2CD-EF3GH";
  const v2 = hashWith(code, PEPPER);
  expect(v2.startsWith("h2:")).toBe(true);
  expect(v2).not.toBe(hashWith(code));
});

test("peppered hash matches the code typed differently", () => {
  const stored = hashWith("AB2CD-EF3GH", PEPPER);
  expect(matchWith("ab2cd ef3gh", stored, PEPPER)).toBe(true);
});

test("peppered hash fails with a wrong pepper or no pepper", () => {
  const stored = hashWith("AB2CD-EF3GH", PEPPER);
  expect(matchWith("AB2CD-EF3GH", stored, "another-pepper-0123456789abcdef012345")).toBe(false);
  expect(matchWith("AB2CD-EF3GH", stored)).toBe(false);
});

test("old plain hashes still work, with or without a pepper set", () => {
  const legacy = hashWith("AB2CD-EF3GH");
  expect(matchWith("AB2CD-EF3GH", legacy)).toBe(true);
  expect(matchWith("AB2CD-EF3GH", legacy, PEPPER)).toBe(true);
  expect(matchWith("AAAAA-AAAAA", legacy, PEPPER)).toBe(false);
});

test("decideClaim works with a pepper", () => {
  const claimCodeHash = hashWith("AB2CD-EF3GH", PEPPER);
  expect(decideWith("AB2CD-EF3GH", { claimCodeHash, claimedAt: null }, PEPPER)).toBe("first_claim");
  expect(decideWith("AB2CD-EF3GH", { claimCodeHash, claimedAt: new Date() }, PEPPER)).toBe("already_claimed");
  expect(decideWith("AAAAA-AAAAA", { claimCodeHash, claimedAt: null }, PEPPER)).toBe("wrong_code");
});