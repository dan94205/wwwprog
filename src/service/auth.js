/* @see https://jsr.io/@std/crypto
   @see https://github.com/denoland/docs/blob/main/examples/scripts/hashing.ts
   @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest
   Nutzt die Standard-Kryptografie-Bibliothek von Deno (Web Crypto API).
   Wird hier verwendet, um Passwörter sicher mit dem SHA-256 Algorithmus zu hashen. */
import { crypto } from "jsr:@std/crypto";

/* Funktion für password hashing */
export const hashPassword = async (plainPassword) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plainPassword);
  
  // Erstellt einen Hash (Digest) aus dem Passwort
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  
  // Konvertiert den Buffer in einen Hex-String
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return hashHex;
};

/* Vergleicht Klartext-Passwort mit Hash aus der DB */
export const verifyPassword = async (plainPassword, storedHash) => {
  const inputHash = await hashPassword(plainPassword);
  return inputHash === storedHash;
};