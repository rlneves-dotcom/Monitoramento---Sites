import { describe, expect, it } from "vitest";
import {
  createSessionToken,
  hashSessionToken,
  COOKIE_NAME,
} from "../src/lib/session-crypto";
import { hashPassword, verifyPassword, validatePasswordStrength } from "../src/lib/password";

describe("SegInfo — sessão e senha", () => {
  it("token de sessão é opaco e distinto do hash armazenável", () => {
    const token = createSessionToken();
    const hash = hashSessionToken(token);
    expect(token).not.toBe(hash);
    expect(hash).toHaveLength(64);
    expect(token.length).toBeGreaterThanOrEqual(32);
  });

  it("cookie name padrão é ms_session e flags são documentadas", () => {
    expect(COOKIE_NAME).toBe("ms_session");
    // Flags HttpOnly/SameSite=Lax/Secure(prod) aplicadas em setSessionCookie
  });

  it("argon2 verifica senha corretamente", async () => {
    const hash = await hashPassword("senha-forte-123");
    expect(await verifyPassword(hash, "senha-forte-123")).toBe(true);
    expect(await verifyPassword(hash, "errada")).toBe(false);
  });

  it("rejeita senha curta", () => {
    expect(validatePasswordStrength("1234567")).toMatch(/8/);
    expect(validatePasswordStrength("12345678")).toBeNull();
  });
});
