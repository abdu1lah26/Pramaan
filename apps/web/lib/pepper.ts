export function getPepper(): string {
  const p = process.env.CLAIM_PEPPER;
  if (!p || p.length < 32) {
    throw new Error("CLAIM_PEPPER is missing or shorter than 32 characters");
  }
  return p;
}
