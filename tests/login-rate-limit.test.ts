import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
  isLoginRateLimited,
  LOGIN_RATE_LIMIT,
  recordLoginAttempt,
} from "../src/lib/login-rate-limit";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);
const email = `rate-${suffix}@test.local`;

describe("login rate limit (A2)", () => {
  beforeAll(async () => {
    await prisma.loginAttempt.deleteMany({ where: { emailNormalized: email } });
  });

  afterAll(async () => {
    await prisma.loginAttempt.deleteMany({ where: { emailNormalized: email } });
    await prisma.$disconnect();
  });

  it("permite abaixo do limite", async () => {
    for (let i = 0; i < LOGIN_RATE_LIMIT.maxFailures - 1; i++) {
      await recordLoginAttempt({
        emailNormalized: email,
        ip: null,
        succeeded: false,
      });
    }
    await expect(isLoginRateLimited(email, null)).resolves.toBe(false);
  });

  it("bloqueia ao atingir o limite com mensagem genérica no caller", async () => {
    await recordLoginAttempt({
      emailNormalized: email,
      ip: null,
      succeeded: false,
    });
    await expect(isLoginRateLimited(email, null)).resolves.toBe(true);
  });

  it("sucesso não conta como falha adicional para o bloqueio já ativo", async () => {
    await recordLoginAttempt({
      emailNormalized: email,
      ip: null,
      succeeded: true,
    });
    await expect(isLoginRateLimited(email, null)).resolves.toBe(true);
  });
});
