"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { ActionResult } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/SubmitButton";

type AuthFormProps = {
  mode: "login" | "register";
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
};

const initial: ActionResult = { ok: false };

export function AuthForm({ mode, action }: AuthFormProps) {
  const [state, formAction] = useActionState(action, initial);
  const isLogin = mode === "login";
  const errorId = "auth-error";
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} noValidate>
      <h1>{isLogin ? "Acesse sua conta" : "Crie sua conta"}</h1>
      <p className="lead">
        {isLogin
          ? "Entre para gerenciar os sites da sua organização."
          : "Use um e-mail e uma senha com pelo menos 8 caracteres."}
      </p>

      {hasError ? (
        <div id={errorId} className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}

      <div className="field">
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : undefined}
        />
      </div>

      <div className="field">
        <label htmlFor="password">Senha</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          required
          minLength={8}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : undefined}
        />
        {!isLogin ? (
          <span className="hint">Mínimo de 8 caracteres.</span>
        ) : null}
      </div>

      <SubmitButton>{isLogin ? "Entrar" : "Criar conta"}</SubmitButton>

      <p className="lead" style={{ marginTop: "1.25rem", marginBottom: 0 }}>
        {isLogin ? (
          <>
            Não tem conta? <Link href="/cadastro">Criar conta</Link>
          </>
        ) : (
          <>
            Já tem conta? <Link href="/login">Voltar ao login</Link>
          </>
        )}
      </p>
    </form>
  );
}
