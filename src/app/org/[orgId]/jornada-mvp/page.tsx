import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgAppHeader } from "@/components/OrgAppHeader";
import { prepareMvpDemoJourneyAction } from "@/lib/mvp-demo-journey-actions";
import {
  MICROCOPY_MVP_JOURNEY,
  getMvpDemoJourneyView,
} from "@/lib/mvp-demo-journey";
import { requireMembership } from "@/lib/org";
import { setActiveOrganization } from "@/lib/org-actions";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

function statusLabel(status: string): string {
  switch (status) {
    case "ok":
      return "OK";
    case "parcial":
      return "Parcial";
    case "lacuna":
      return "Lacuna";
    default:
      return "Pendente";
  }
}

export default async function MvpDemoJourneyPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<{ ok?: string; err?: string }>;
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
  const view = await getMvpDemoJourneyView(user.id, orgId);

  return (
    <>
      <OrgAppHeader
        email={user.email}
        userId={user.id}
        organizationName={membership.organization.name}
        organizationId={orgId}
      />
      <main id="conteudo-principal" className="container page">
        <div className="page-head">
          <div>
            <h1>{MICROCOPY_MVP_JOURNEY.title}</h1>
            <p className="counter">{MICROCOPY_MVP_JOURNEY.subtitle}</p>
          </div>
          <div className="actions">
            <form action={prepareMvpDemoJourneyAction.bind(null, orgId)}>
              <button type="submit" className="btn">
                {MICROCOPY_MVP_JOURNEY.prepare}
              </button>
            </form>
            <Link className="btn btn-secondary" href={`/org/${orgId}/sites`}>
              Sites
            </Link>
          </div>
        </div>

        {query.ok === "prepared" ? (
          <div className="alert alert-success" role="status">
            {MICROCOPY_MVP_JOURNEY.preparedOk}
          </div>
        ) : null}
        {query.err ? (
          <div className="alert" role="alert">
            {query.err}
          </div>
        ) : null}

        <p className="hint" role="status">
          Papel atual: <strong>{view.role}</strong>
          {view.isReviewer ? " (pode revisar autorização/evidência)" : ""}.{" "}
          {MICROCOPY_MVP_JOURNEY.isolationNote}
        </p>

        <section aria-label="Oito marcos" className="site-list">
          {view.marcos.map((m) => (
            <article key={m.id} className="site-item">
              <div className="site-meta">
                <h2>
                  {m.label}{" "}
                  <span className="hint">({statusLabel(m.status)})</span>
                </h2>
                <p className="hint">{m.summary}</p>
                <p className="hint">
                  Perfil sugerido:{" "}
                  {m.roleHint === "both"
                    ? "operador ou revisor"
                    : m.roleHint === "reviewer"
                      ? "revisor"
                      : "operador"}
                </p>
              </div>
              <div className="actions">
                {m.href ? (
                  <Link className="btn btn-secondary" href={m.href}>
                    Abrir marco
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </section>

        <section style={{ marginTop: "2rem" }} aria-label="Coerência">
          <h2>{MICROCOPY_MVP_JOURNEY.coherenceTitle}</h2>
          <ul>
            {view.coherence.map((c) => (
              <li key={c.id}>
                <strong>{c.pass ? "PASS" : "FAIL"}</strong> — {c.label}:{" "}
                {c.detail}
              </li>
            ))}
          </ul>
        </section>

        <section style={{ marginTop: "2rem" }} aria-label="Lacunas">
          <h2>{MICROCOPY_MVP_JOURNEY.lacunasTitle}</h2>
          {view.lacunas.length === 0 ? (
            <p className="hint">{MICROCOPY_MVP_JOURNEY.noLacunas}</p>
          ) : (
            <ul>
              {view.lacunas.map((l, i) => (
                <li key={`${l.marcoId}-${i}`}>
                  <strong>Marco {l.marcoId}</strong>: {l.observed} — Impacto:{" "}
                  {l.impact}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section style={{ marginTop: "2rem" }} aria-label="Relatório">
          <h2>{MICROCOPY_MVP_JOURNEY.reportTitle}</h2>
          <p className="hint" role="status">
            {view.reportSummary}
          </p>
        </section>
      </main>
    </>
  );
}
