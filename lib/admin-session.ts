/**
 * Admin session cookie helpers.
 *
 * Uses Web Crypto only, so the same code runs in middleware (edge runtime),
 * server components and route handlers. The cookie is
 * `<expiry-timestamp>.<hmac-sha256>` and is verified with a timing-safe
 * comparison inside SubtleCrypto.
 */

export const ADMIN_COOKIE = "kizuna_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

const encoder = new TextEncoder();

function getSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  return secret && secret.length >= 8 ? secret : null;
}

async function importKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string): Uint8Array | null {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2 !== 0) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

export async function createAdminSessionToken(): Promise<string> {
  const secret = getSecret();
  if (!secret) throw new Error("Admin access is not configured");

  const expiresAt = Date.now() + ADMIN_SESSION_MAX_AGE * 1000;
  const payload = String(expiresAt);
  const signature = await crypto.subtle.sign(
    "HMAC",
    await importKey(secret),
    encoder.encode(payload),
  );

  return `${payload}.${toHex(signature)}`;
}

export async function isValidAdminSession(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;

  const secret = getSecret();
  if (!secret) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;

  const signatureBytes = fromHex(signature);
  if (!signatureBytes) return false;

  try {
    return await crypto.subtle.verify(
      "HMAC",
      await importKey(secret),
      signatureBytes as unknown as BufferSource,
      encoder.encode(payload),
    );
  } catch {
    return false;
  }
}
