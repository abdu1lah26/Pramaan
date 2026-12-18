import { createHash, randomInt, timingSafeEqual } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 symbols, no 0 O 1 I
const CODE_LENGTH = 10;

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

export function hashClaimCode(input: string): string {
  return createHash("sha256").update(normalizeClaimCode(input)).digest("hex");
}

export function claimCodeMatches(input: string, storedHash: string): boolean {
  const a = Buffer.from(hashClaimCode(input), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export type ClaimOutcome = "first_claim" | "already_claimed" | "wrong_code";

export function decideClaim(
  input: string,
  piece: { claimCodeHash: string; claimedAt: Date | null }
): ClaimOutcome {
  if (!claimCodeMatches(input, piece.claimCodeHash)) return "wrong_code";
  return piece.claimedAt === null ? "first_claim" : "already_claimed";
}