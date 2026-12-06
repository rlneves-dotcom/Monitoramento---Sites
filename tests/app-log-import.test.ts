import { describe, expect, it } from "vitest";
import {
  APP_LOG_BATCH_MAX_BYTES,
  APP_LOG_LINE_MAX_BYTES,
  APP_LOG_MAX_ACTIVE_BATCHES_PER_SITE,
  APP_LOG_MAX_RECORDS_PER_BATCH,
  APP_LOG_MESSAGE_MAX,
  APP_LOG_RETENTION_DAYS,
  formatAppLogParseError,
  isActiveAppLogBatch,
  parseAppLogJsonl,
  parseIsoTimestampWithOffset,
} from "@/lib/app-log-import";

describe("app-log-import", () => {
  it("limites GO: 1 MiB, 2 KiB/linha, 1000 regs, 10 lotes, msg 500, retenção 30d", () => {
    expect(APP_LOG_BATCH_MAX_BYTES).toBe(1 * 1024 * 1024);
    expect(APP_LOG_LINE_MAX_BYTES).toBe(2 * 1024);
    expect(APP_LOG_MAX_RECORDS_PER_BATCH).toBe(1000);
    expect(APP_LOG_MAX_ACTIVE_BATCHES_PER_SITE).toBe(10);
    expect(APP_LOG_MESSAGE_MAX).toBe(500);
    expect(APP_LOG_RETENTION_DAYS).toBe(30);
  });

  it("aceita JSONL válido com fuso explícito", () => {
    const raw = [
      '{"timestamp":"2026-12-06T11:00:00-03:00","level":"INFO","message":"ok redigido"}',
      '{"timestamp":"2026-12-06T14:00:00Z","level":"WARN","message":"aviso"}',
    ].join("\n");
    const parsed = parseAppLogJsonl(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.records).toHaveLength(2);
    expect(parsed.records[0].level).toBe("INFO");
    expect(parsed.records[0].occurredAt.toISOString()).toBe(
      "2026-12-06T14:00:00.000Z",
    );
  });

  it("rejeita timestamp sem fuso e campos extras sem ecoar payload", () => {
    const noTz = parseAppLogJsonl(
      '{"timestamp":"2026-12-06T11:00:00","level":"INFO","message":"x"}',
    );
    expect(noTz.ok).toBe(false);
    if (noTz.ok) return;
    expect(noTz.error.category).toBe("TIMESTAMP_INVALID");
    expect(noTz.error.line).toBe(1);
    const msg = formatAppLogParseError(noTz.error);
    expect(msg).toContain("linha 1");
    expect(msg).not.toContain("2026-12-06");

    const extra = parseAppLogJsonl(
      '{"timestamp":"2026-12-06T11:00:00Z","level":"INFO","message":"x","host":"evil"}',
    );
    expect(extra.ok).toBe(false);
    if (extra.ok) return;
    expect(extra.error.category).toBe("FIELDS_INVALID");
  });

  it("rejeita URL/segredo na mensagem com categoria, sem payload na mensagem de erro", () => {
    const bad = parseAppLogJsonl(
      '{"timestamp":"2026-12-06T11:00:00Z","level":"ERROR","message":"ver https://logs.example/x"}',
    );
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.error.category).toBe("MESSAGE_FORBIDDEN");
    expect(formatAppLogParseError(bad.error)).not.toMatch(/https?:\/\//i);
  });

  it("exige fuso explícito no parser de timestamp", () => {
    expect(parseIsoTimestampWithOffset("2026-12-06T14:00:00Z").toISOString()).toBe(
      "2026-12-06T14:00:00.000Z",
    );
    expect(() => parseIsoTimestampWithOffset("2026-12-06T14:00:00")).toThrow(
      "TIMESTAMP_INVALID",
    );
  });

  it("lote ativo respeita remoção, purge e retenção", () => {
    const now = new Date("2026-12-06T12:00:00.000Z");
    expect(
      isActiveAppLogBatch(
        {
          removedAt: null,
          contentPurgedAt: null,
          importedAt: new Date("2026-12-01T00:00:00.000Z"),
        },
        now,
      ),
    ).toBe(true);
    expect(
      isActiveAppLogBatch(
        {
          removedAt: now,
          contentPurgedAt: null,
          importedAt: now,
        },
        now,
      ),
    ).toBe(false);
    expect(
      isActiveAppLogBatch(
        {
          removedAt: null,
          contentPurgedAt: null,
          importedAt: new Date("2026-10-01T00:00:00.000Z"),
        },
        now,
      ),
    ).toBe(false);
  });
});
