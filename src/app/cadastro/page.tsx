import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { SkipToContent } from "@/components/SkipToContent";
import { registerAction } from "@/lib/auth-actions";
import { getCurrentUser } from "@/lib/session";

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/organizacao");
  }

  return (
    <>
      <SkipToContent />
      <main id="conteudo-principal" className="auth-shell">
        <div className="auth-card">
          <p className="brand">Monitoramento - Sites</p>
          <AuthForm mode="register" action={registerAction} />
        </div>
      </main>
    </>
  );
}
