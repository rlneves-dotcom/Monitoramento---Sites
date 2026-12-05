import { createHash, randomBytes } from "node:crypto";

export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 dias
export const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "ms_session";

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}
