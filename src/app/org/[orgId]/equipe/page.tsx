import Link from "next/link";
import { redirect } from "next/navigation";
import { AcceptInviteForm } from "@/components/AcceptInviteForm";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { TeamInviteForm } from "@/components/TeamInviteForm";
import {
  CancelInviteButton,
  PromoteReviewerButton,
  RevokeReviewerButton,
} from "@/components/TeamMemberActions";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";
import { MICROCOPY_TEAM, listTeam } from "@/lib/team";

export default async function EquipePage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<{ ok?: string }>;
}) {
  const { orgId } = await params;
  const query = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let membership;
  try {
    membership = await requireMembership(user.id, orgId);
  } catch {
    redirect("/organizacao");
  }

  await setActiveOrganization(orgId);
  const { members, invites } = await listTeam(user.id, orgId);
  const isOwner = membership.role === "owner";
  const otherReviewers = members.filter(
    (m) =>
      (m.role === "owner" || m.role === "reviewer") && m.userId !== user.id,
  );
  const soloOwner = isOwner && otherReviewers.length === 0;

  const success =
    query.ok === "invite_cancelled"
      ? MICROCOPY_TEAM.inviteCancelled
      : query.ok === "invite_accepted"
        ? MICROCOPY_TEAM.inviteAccepted
        : query.ok === "invite_created"
          ? MICROCOPY_TEAM.inviteCreated
          : query.ok === "reviewer_assigned"
            ? MICROCOPY_TEAM.reviewerAssigned
            : query.ok === "reviewer_revoked"
              ? MICROCOPY_TEAM.reviewerRevoked
              : null;

  return (
    <>
      <OrgAppHeader
        email={user.email}
        userId={user.id}
        organizationName={membership.organization.name}
        organizationId={orgId}
      />
      <main className="container page">
        <div className="page-head">
          <div>
            <h1>Equipe</h1>
            <p className="counter">Membros e convites da organização</p>
          </div>
          <div className="actions">
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Sites
            </Link>
          </div>
        </div>

        {success ? (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        ) : null}

        {soloOwner ? (
          <div className="alert alert-warning" role="status">
            {MICROCOPY_TEAM.soloHint}
          </div>
        ) : null}

        <section className="site-list" aria-label="Membros">
          {members.map((m) => (
            <article key={m.id} className="site-item">
              <div className="site-meta">
                <h2>{m.user.email}</h2>
                <p className="badge">Papel: {m.role}</p>
              </div>
              <div className="actions">
                {isOwner && m.role === "member" ? (
                  <PromoteReviewerButton
                    organizationId={orgId}
                    targetUserId={m.userId}
                  />
                ) : null}
                {isOwner && m.role === "reviewer" ? (
                  <RevokeReviewerButton
                    organizationId={orgId}
                    targetUserId={m.userId}
                  />
                ) : null}
              </div>
            </article>
          ))}
        </section>

        {isOwner ? (
          <>
            <TeamInviteForm organizationId={orgId} />
            <section className="site-list" aria-label="Convites pendentes">
              <h2>Convites pendentes</h2>
              {invites.length === 0 ? (
                <p className="hint">Nenhum convite pendente.</p>
              ) : (
                invites.map((inv) => (
                  <article key={inv.id} className="site-item">
                    <div className="site-meta">
                      <h2>{inv.emailNormalized}</h2>
                      <p className="badge">PENDING · papel {inv.role}</p>
                      <p className="hint">
                        Expira em {inv.expiresAt.toISOString()}
                      </p>
                    </div>
                    <div className="actions">
                      <CancelInviteButton
                        organizationId={orgId}
                        inviteId={inv.id}
                      />
                    </div>
                  </article>
                ))
              )}
            </section>
          </>
        ) : null}

        <p className="hint">
          Convidados sem membership devem usar{" "}
          <Link href="/convite">{MICROCOPY_TEAM.inviteAcceptCta}</Link> — esta
          página exige acesso à organização.
        </p>
        <AcceptInviteForm />
      </main>
    </>
  );
}
