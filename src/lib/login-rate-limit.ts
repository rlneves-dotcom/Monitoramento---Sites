import { prisma } from "@/lib/db";

/** Política A2 (SPRINT-002): 5 falhas / 15 min; mensagem genérica. */
export const LOGIN_RATE_LIMIT = {
  maxFailures: 5,
  windowMinutes: 15,
} as const;

export function normalizeLoginEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function isLoginRateLimited(
  emailNormalized: string,
  ip: string | null,
): Promise<boolean> {
  const since = new Date(
    Date.now() - LOGIN_RATE_LIMIT.windowMinutes * 60 * 1000,
  );

  const emailFails = await prisma.loginAttempt.count({
    where: {
      emailNormalized,
      succeeded: false,
      createdAt: { gte: since },
    },
  });
  if (emailFails >= LOGIN_RATE_LIMIT.maxFailures) {
    return true;
  }

  if (ip) {
    const ipFails = await prisma.loginAttempt.count({
      where: {
        ip,
        succeeded: false,
        createdAt: { gte: since },
      },
    });
    if (ipFails >= LOGIN_RATE_LIMIT.maxFailures) {
      return true;
    }
  }

  return false;
}

export async function recordLoginAttempt(input: {
  emailNormalized: string;
  ip: string | null;
  userId?: string | null;
  succeeded: boolean;
}): Promise<void> {
  await prisma.loginAttempt.create({
    data: {
      emailNormalized: input.emailNormalized,
      ip: input.ip,
      userId: input.userId ?? null,
      succeeded: input.succeeded,
    },
  });
}
