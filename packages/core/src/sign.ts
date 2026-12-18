import { generateKeyPairSync, sign, verify, createPrivateKey, createPublicKey } from "node:crypto";

export interface KeyPairPem {
  publicKeyPem: string;
  privateKeyPem: string;
}

export function generateKeyPair(): KeyPairPem {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  return {
    publicKeyPem: publicKey.export({ type: "spki", format: "pem" }).toString(),
    privateKeyPem: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  };
}

export function signHash(privateKeyPem: string, hash: string): string {
  const key = createPrivateKey(privateKeyPem);
  return sign(null, Buffer.from(hash, "utf8"), key).toString("base64");
}

export function verifySignature(publicKeyPem: string, hash: string, signature: string): boolean {
  try {
    const key = createPublicKey(publicKeyPem);
    return verify(null, Buffer.from(hash, "utf8"), key, Buffer.from(signature, "base64"));
  } catch {
    return false;
  }
}