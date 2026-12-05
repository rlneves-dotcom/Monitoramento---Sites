"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, validatePasswordStrength, verifyPassword } from "@/lib/password";
import {
  clearSessionCookie,
  createSession,
  deleteSessionByToken,
  readSessionToken,
  setSessionCookie,
} from "@/lib/session";
import { MICROCOPY } from "@/lib/sites";

const credentialsSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
});

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export type ActionResult = {
  ok: boolean;
  error?: string;
};

export async function registerAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Informe e-mail e senha válidos." };
  }

  const email = normalizeEmail(parsed.data.email);
  const passwordError = validatePasswordStrength(parsed.data.password);
  if (passwordError) {
    return { ok: false, error: passwordError };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: "Não foi possível criar a conta com estes dados." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: { email, passwordHash },
  });

  const token = await createSession(user.id);
  await setSessionCookie(token);
  redirect("/organizacao");
}

export async function loginAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: MICROCOPY.authError };
  }

  const email = normalizeEmail(parsed.data.email);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { ok: false, error: MICROCOPY.authError };
  }

  const valid = await verifyPassword(user.passwordHash, parsed.data.password);
  if (!valid) {
    return { ok: false, error: MICROCOPY.authError };
  }

  const token = await createSession(user.id);
  await setSessionCookie(token);
  redirect("/organizacao");
}

export async function logoutAction(): Promise<void> {
  const token = await readSessionToken();
  if (token) {
    await deleteSessionByToken(token);
  }
  await clearSessionCookie();
  redirect("/login");
}
