import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 symbols, no 0 O 1 I
const CODE_LENGTH = 10;
const V2 = "h2:";

export function generateClaimCode(): string {
  let raw = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    raw += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `${raw.slice(0, 5)}-${raw.slice(5)}`;
}

export function normalizeClaimCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

// With a pepper: keyed hash, stored as "h2:<hex>". Without: the old plain SHA-256.
export function hashClaimCode(input: string, pepper?: string): string {
  const normalized = normalizeClaimCode(input);
  if (pepper) {
    return V2 + createHmac("sha256", pepper).update(normalized).digest("hex");
  }
  return createHash("sha256").update(normalized).digest("hex");
}

export function claimCodeMatches(input: string, storedHash: string, pepper?: string): boolean {
  let actualHex: string;
  let expectedHex: string;

  if (storedHash.startsWith(V2)) {
    if (!pepper) return false;
    actualHex = hashClaimCode(input, pepper).slice(V2.length);
    expectedHex = storedHash.slice(V2.length);
  } else {
    actualHex = hashClaimCode(input);
    expectedHex = storedHash;
  }

  const a = Buffer.from(actualHex, "hex");
  const b = Buffer.from(expectedHex, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export type ClaimOutcome = "first_claim" | "already_claimed" | "wrong_code";

export function decideClaim(
  input: string,
  piece: { claimCodeHash: string; claimedAt: Date | null },
  pepper?: string
): ClaimOutcome {
  if (!claimCodeMatches(input, piece.claimCodeHash, pepper)) return "wrong_code";
  return piece.claimedAt === null ? "first_claim" : "already_claimed";
}
