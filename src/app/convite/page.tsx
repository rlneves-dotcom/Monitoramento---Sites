import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AcceptInviteForm } from "@/components/AcceptInviteForm";
import { AppHeader } from "@/components/AppHeader";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY_TEAM } from "@/lib/team";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Aceite de convite sem exigir membership na org (convidado PENDING). */
export default async function ConvitePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <AppHeader email={user.email} />
      <main className="container page">
        <div className="page-head">
          <div>
            <h1>Aceitar convite</h1>
            <p className="counter">
              Conta: {user.email}. O e-mail precisa coincidir com o do convite.
            </p>
          </div>
          <div className="actions">
            <Link className="btn btn-secondary" href="/organizacao">
              Organizações
            </Link>
          </div>
        </div>
        <p className="lead" role="note">
          {MICROCOPY_TEAM.inviteAcceptHint}
        </p>
        <AcceptInviteForm />
      </main>
    </>
  );
}
