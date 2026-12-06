import type { AppLogImportBatch, AppLogImportRecord } from "@prisma/client";
import { MICROCOPY_APP_LOG } from "@/lib/app-log-import";
import {
  importAppLogBatchAction,
  removeAppLogBatchAction,
} from "@/lib/app-log-import-actions";

export function AppLogImportPanel({
  organizationId,
  siteId,
  batches,
}: {
  organizationId: string;
  siteId: string;
  batches: (AppLogImportBatch & { records: AppLogImportRecord[] })[];
}) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_APP_LOG.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_APP_LOG.title}
      </h2>
      <p className="hint">{MICROCOPY_APP_LOG.hint}</p>

      {batches.length === 0 ? (
        <p className="hint">{MICROCOPY_APP_LOG.empty}</p>
      ) : (
        <ul className="timeline">
          {batches.map((b) => (
            <li key={b.id}>
              <strong>
                {b.recordCount} {MICROCOPY_APP_LOG.records}
              </strong>{" "}
              ·{" "}
              {b.importedAt.toLocaleString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              })}
              {b.records.length > 0 ? (
                <ul style={{ marginTop: "0.35rem" }}>
                  {b.records.map((r) => (
                    <li key={r.id} className="hint">
                      [{r.level}]{" "}
                      {r.occurredAt.toLocaleString("pt-BR", {
                        timeZone: "America/Sao_Paulo",
                      })}{" "}
                      — {r.message}
                    </li>
                  ))}
                  {b.recordCount > b.records.length ? (
                    <li className="hint">
                      … +{b.recordCount - b.records.length} omitidos na prévia
                    </li>
                  ) : null}
                </ul>
              ) : null}
              <form
                action={removeAppLogBatchAction.bind(
                  null,
                  organizationId,
                  siteId,
                  b.id,
                )}
                style={{ marginTop: "0.35rem" }}
              >
                <button type="submit" className="btn btn-secondary">
                  {MICROCOPY_APP_LOG.remove}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form
        action={importAppLogBatchAction.bind(null, organizationId, siteId)}
        style={{ marginTop: "0.75rem" }}
        encType="multipart/form-data"
      >
        <label>
          {MICROCOPY_APP_LOG.paste}
          <textarea
            name="jsonlText"
            rows={6}
            placeholder='{"timestamp":"2026-12-06T11:00:00-03:00","level":"INFO","message":"exemplo redigido"}'
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.35rem",
              fontFamily: "ui-monospace, monospace",
            }}
          />
        </label>
        <label style={{ display: "block", marginTop: "0.5rem" }}>
          {MICROCOPY_APP_LOG.upload}
          <input
            name="jsonlFile"
            type="file"
            accept=".jsonl,application/x-ndjson,text/plain"
            style={{ display: "block", marginTop: "0.35rem" }}
          />
        </label>
        <button type="submit" className="btn" style={{ marginTop: "0.5rem" }}>
          {MICROCOPY_APP_LOG.import}
        </button>
      </form>
    </section>
  );
}
