import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { registerAction } from "@/lib/auth-actions";
import { getCurrentUser } from "@/lib/session";

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/organizacao");
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <p className="brand">Monitoramento - Sites</p>
        <AuthForm mode="register" action={registerAction} />
      </div>
    </main>
  );
}
