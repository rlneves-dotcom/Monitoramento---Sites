import Link from "next/link";
import {
  MICROCOPY_ONBOARDING,
  ONBOARDING_UNAVAILABLE_RESOURCES,
  type OnboardingView,
} from "@/lib/onboarding";

type Props = {
  view: OnboardingView;
  /** Org no contexto de sites (passo 2). */
  organizationId?: string | null;
  /** URL de retry quando dados indisponíveis. */
  retryHref: string;
};

function stepLabel(id: "create_org" | "create_site", done: boolean): string {
  if (id === "create_org") {
    return done
      ? MICROCOPY_ONBOARDING.stepOrgDone
      : MICROCOPY_ONBOARDING.stepOrg;
  }
  return done
    ? MICROCOPY_ONBOARDING.stepSiteDone
    : MICROCOPY_ONBOARDING.stepSite;
}

export function OnboardingChecklist({
  view,
  organizationId,
  retryHref,
}: Props) {
  if (!view.loaded) {
    return (
      <section
        className="form-panel"
        aria-label={MICROCOPY_ONBOARDING.title}
        style={{ marginBottom: "1.5rem" }}
      >
        <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
          {MICROCOPY_ONBOARDING.title}
        </h2>
        <p className="hint" role="status">
          {MICROCOPY_ONBOARDING.unavailableData}
        </p>
        <Link className="btn btn-secondary" href={retryHref}>
          {MICROCOPY_ONBOARDING.retry}
        </Link>
      </section>
    );
  }

  const orgStep = view.steps[0];
  const siteStep = view.steps[1];

  let nextHint: string | null = null;
  if (!view.hasOrganization) {
    nextHint = MICROCOPY_ONBOARDING.nextOrg;
  } else if (!view.hasSite) {
    nextHint = organizationId
      ? MICROCOPY_ONBOARDING.nextSite
      : MICROCOPY_ONBOARDING.nextSelectOrg;
  }

  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_ONBOARDING.title}
      style={{ marginBottom: "1.5rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_ONBOARDING.title}
      </h2>
      <p className="hint">{MICROCOPY_ONBOARDING.hint}</p>

      <ol className="timeline" style={{ listStyle: "decimal", paddingLeft: "1.25rem" }}>
        <li>
          <span
            className={`health-pill ${orgStep.state === "done" ? "health-ok" : "health-muted"}`}
          >
            {orgStep.state === "done" ? "Concluído" : "Pendente"}
          </span>{" "}
          {stepLabel("create_org", orgStep.state === "done")}
        </li>
        <li>
          <span
            className={`health-pill ${siteStep.state === "done" ? "health-ok" : "health-muted"}`}
          >
            {siteStep.state === "done" ? "Concluído" : "Pendente"}
          </span>{" "}
          {stepLabel("create_site", siteStep.state === "done")}
          {organizationId && siteStep.state === "pending" ? (
            <>
              {" "}
              <Link
                className="btn btn-primary"
                href={`/org/${organizationId}/sites/novo`}
                style={{ marginLeft: "0.5rem" }}
              >
                Adicionar site
              </Link>
            </>
          ) : null}
        </li>
      </ol>

      {view.firstActionComplete && !view.onboardingComplete ? (
        <p className="hint" role="status">
          {MICROCOPY_ONBOARDING.firstActionDone}
        </p>
      ) : null}
      {view.onboardingComplete ? (
        <p className="hint" role="status">
          {MICROCOPY_ONBOARDING.complete}
        </p>
      ) : null}
      {nextHint ? (
        <p className="hint" role="status">
          {nextHint}
        </p>
      ) : null}

      <p className="hint" style={{ marginBottom: 0 }}>
        <strong>{MICROCOPY_ONBOARDING.unavailableResourcesTitle}:</strong>{" "}
        {ONBOARDING_UNAVAILABLE_RESOURCES.join(", ")}.
      </p>
    </section>
  );
}
