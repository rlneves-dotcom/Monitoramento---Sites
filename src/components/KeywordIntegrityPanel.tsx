import type {
  KeywordIntegrityResult,
  LocalContentFixture,
  SiteKeywordExpectation,
} from "@prisma/client";
import {
  FIXTURE_AVAILABILITY,
  KEYWORD_RESULT,
  MICROCOPY_KEYWORD,
} from "@/lib/keyword-integrity";
import {
  createFixtureAction,
  evaluateKeywordFixturesAction,
  saveKeywordExpectationAction,
} from "@/lib/keyword-integrity-actions";

function resultLabel(result: string): string {
  if (result === KEYWORD_RESULT.PRESENT) return MICROCOPY_KEYWORD.present;
  if (result === KEYWORD_RESULT.ABSENT) return MICROCOPY_KEYWORD.absent;
  return MICROCOPY_KEYWORD.inconclusive;
}

export function KeywordIntegrityPanel({
  organizationId,
  siteId,
  expectation,
  fixtures,
  results,
}: {
  organizationId: string;
  siteId: string;
  expectation: SiteKeywordExpectation | null;
  fixtures: LocalContentFixture[];
  results: KeywordIntegrityResult[];
}) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_KEYWORD.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_KEYWORD.title}
      </h2>
      <p className="hint">{MICROCOPY_KEYWORD.hint}</p>
      <p className="hint">{MICROCOPY_KEYWORD.noIncident}</p>

      <form
        action={saveKeywordExpectationAction.bind(
          null,
          organizationId,
          siteId,
        )}
        style={{ marginBottom: "1rem" }}
      >
        <label>
          {MICROCOPY_KEYWORD.keyword}
          <input
            name="expectedKeyword"
            type="text"
            defaultValue={expectation?.expectedKeyword ?? ""}
            maxLength={256}
            required
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          />
        </label>
        <button type="submit" className="btn" style={{ marginTop: "0.5rem" }}>
          {MICROCOPY_KEYWORD.saveKeyword}
        </button>
      </form>

      <h3 style={{ fontSize: "1rem" }}>{MICROCOPY_KEYWORD.fixtures}</h3>
      {fixtures.length === 0 ? (
        <p className="hint">Nenhuma fixture local neste site.</p>
      ) : (
        <ul className="timeline">
          {fixtures.map((f) => (
            <li key={f.id}>
              <strong>{f.fixtureKey}</strong> ·{" "}
              {f.availability === FIXTURE_AVAILABILITY.RESTRICTED
                ? MICROCOPY_KEYWORD.restricted
                : MICROCOPY_KEYWORD.available}{" "}
              · {f.body.length} chars
            </li>
          ))}
        </ul>
      )}

      <form
        action={createFixtureAction.bind(null, organizationId, siteId)}
        style={{ marginTop: "0.75rem" }}
      >
        <label>
          {MICROCOPY_KEYWORD.fixtureKey}
          <input
            name="fixtureKey"
            type="text"
            required
            pattern="[a-zA-Z0-9._-]+"
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          />
        </label>
        <label style={{ display: "block", marginTop: "0.5rem" }}>
          {MICROCOPY_KEYWORD.fixtureBody}
          <textarea
            name="body"
            required
            rows={4}
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
          />
        </label>
        <label style={{ display: "block", marginTop: "0.5rem" }}>
          {MICROCOPY_KEYWORD.availability}
          <select
            name="availability"
            defaultValue={FIXTURE_AVAILABILITY.AVAILABLE}
            style={{ display: "block", marginTop: "0.35rem" }}
          >
            <option value={FIXTURE_AVAILABILITY.AVAILABLE}>
              {MICROCOPY_KEYWORD.available}
            </option>
            <option value={FIXTURE_AVAILABILITY.RESTRICTED}>
              {MICROCOPY_KEYWORD.restricted}
            </option>
          </select>
        </label>
        <button type="submit" className="btn btn-secondary" style={{ marginTop: "0.5rem" }}>
          {MICROCOPY_KEYWORD.addFixture}
        </button>
      </form>

      <form
        action={evaluateKeywordFixturesAction.bind(
          null,
          organizationId,
          siteId,
        )}
        style={{ marginTop: "1rem" }}
      >
        <button type="submit" className="btn">
          {MICROCOPY_KEYWORD.evaluate}
        </button>
      </form>

      <h3 style={{ fontSize: "1rem", marginTop: "1rem" }}>
        {MICROCOPY_KEYWORD.results}
      </h3>
      {results.length === 0 ? (
        <p className="hint">Nenhuma avaliação ainda.</p>
      ) : (
        <ul className="timeline">
          {results.map((r) => (
            <li key={r.id}>
              <span className="health-pill health-muted">
                {resultLabel(r.result)}
              </span>{" "}
              fixture={r.fixtureId} · {r.reason} ·{" "}
              {r.evaluatedAt.toLocaleString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              })}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
