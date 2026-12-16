import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "btb_admin_session";
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function sessionSecret(): string {
  const fromEnv = process.env.ADMIN_SESSION_SECRET?.trim();
  if (process.env.NODE_ENV === "production") {
    if (!fromEnv || fromEnv.length < 16) {
      throw new Error(
        "ADMIN_SESSION_SECRET wajib diisi minimal 16 karakter di produksi untuk menandatangani token sesi CMS.",
      );
    }
    return fromEnv;
  }
  if (fromEnv && fromEnv.length >= 16) return fromEnv;

  // Tanpa env (dev lokal): rahasia acak per proses. Sesi hilang saat server dimulai ulang.
  const holder = globalThis as { __btbAdminSessionSecret?: string };
  if (!holder.__btbAdminSessionSecret) {
    holder.__btbAdminSessionSecret = randomBytes(32).toString("hex");
  }
  return holder.__btbAdminSessionSecret;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

/** Token sesi: `<staffId>.<kedaluwarsa ms>.<tanda tangan HMAC>`. */
export function createSessionToken(staffId: string, nowMs: number): string {
  const expiresAt = nowMs + SESSION_TTL_MS;
  const payload = `${staffId}.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined, nowMs: number): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [staffId, expiresRaw, signature] = parts;
  if (!staffId || !expiresRaw || !signature) return null;

  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= nowMs) return null;

  const expected = sign(`${staffId}.${expiresRaw}`);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;

  return staffId;
}
