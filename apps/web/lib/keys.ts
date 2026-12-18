export function getKeys() {
  const pub = process.env.SIGNING_PUBLIC_KEY;
  const priv = process.env.SIGNING_PRIVATE_KEY;
  if (!pub || !priv) {
    throw new Error("Missing SIGNING_PUBLIC_KEY / SIGNING_PRIVATE_KEY in .env.local");
  }
  return {
    publicKeyPem: pub.replace(/\\n/g, "\n"),
    privateKeyPem: priv.replace(/\\n/g, "\n"),
  };
}