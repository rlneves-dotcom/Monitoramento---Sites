import type { AppLogImportBatch, AppLogImportRecord } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";
import { looksLikeSecret, looksLikeUrl } from "@/lib/synthetic-commerce";

export const APP_LOG_BATCH_MAX_BYTES = 1 * 1024 * 1024; // 1 MiB
export const APP_LOG_LINE_MAX_BYTES = 2 * 1024; // 2 KiB
export const APP_LOG_MAX_RECORDS_PER_BATCH = 1000;
export const APP_LOG_MAX_ACTIVE_BATCHES_PER_SITE = 10;
export const APP_LOG_MESSAGE_MIN = 1;
export const APP_LOG_MESSAGE_MAX = 500;
export const APP_LOG_RETENTION_DAYS = 30;
export const APP_LOG_METADATA_RETENTION_DAYS = 30;
/** Expurgo de conteúdo até 24h após remoção/vencimento — executado no acesso. */
export const APP_LOG_PURGE_GRACE_MS = 24 * 60 * 60 * 1000;

export const APP_LOG_LEVELS = ["DEBUG", "INFO", "WARN", "ERROR"] as const;
export type AppLogLevel = (typeof APP_LOG_LEVELS)[number];

export const ALLOWED_APP_LOG_KEYS = ["timestamp", "level", "message"] as const;

export const MICROCOPY_APP_LOG = {
  title: "Importação de registros de aplicação (local)",
  hint: "Registros fornecidos pelo usuário — sintéticos ou previamente redigidos. Esta funcionalidade não acessa hospedagem.",
  paste: "Colar JSONL",
  upload: "Arquivo JSONL (UTF-8)",
  import: "Importar lote",
  remove: "Remover lote",
  empty: "Nenhum lote ativo neste site.",
  records: "registros",
} as const;

export type AppLogParseErrorCategory =
  | "BATCH_TOO_LARGE"
  | "LINE_TOO_LARGE"
  | "EMPTY_BATCH"
  | "TOO_MANY_RECORDS"
  | "JSON_INVALID"
  | "FIELDS_INVALID"
  | "TIMESTAMP_INVALID"
  | "LEVEL_INVALID"
  | "MESSAGE_INVALID"
  | "MESSAGE_FORBIDDEN"
  | "BATCH_LIMIT";

export type AppLogParseError = {
  line: number | null;
  category: AppLogParseErrorCategory;
};

export type ParsedAppLogRecord = {
  lineNumber: number;
  occurredAt: Date;
  level: AppLogLevel;
  message: string;
};

function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

function containsForbiddenPayload(value: string): boolean {
  if (looksLikeUrl(value) || looksLikeSecret(value)) return true;
  if (/https?:\/\//i.test(value) || /\/\/[^\s]+/i.test(value)) return true;
  return false;
}

/** ISO 8601 com fuso explícito (Z ou ±HH:MM). */
export function parseIsoTimestampWithOffset(raw: unknown): Date {
  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error("TIMESTAMP_INVALID");
  }
  const value = raw.trim();
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.test(
      value,
    )
  ) {
    throw new Error("TIMESTAMP_INVALID");
  }
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) throw new Error("TIMESTAMP_INVALID");
  return dt;
}

export function parseAppLogLevel(raw: unknown): AppLogLevel {
  if (typeof raw !== "string") throw new Error("LEVEL_INVALID");
  const level = raw.trim().toUpperCase();
  if (!(APP_LOG_LEVELS as readonly string[]).includes(level)) {
    throw new Error("LEVEL_INVALID");
  }
  return level as AppLogLevel;
}

export function validateAppLogMessage(raw: unknown): string {
  if (typeof raw !== "string") throw new Error("MESSAGE_INVALID");
  const message = raw.trim();
  if (
    message.length < APP_LOG_MESSAGE_MIN ||
    message.length > APP_LOG_MESSAGE_MAX
  ) {
    throw new Error("MESSAGE_INVALID");
  }
  if (containsForbiddenPayload(message)) {
    throw new Error("MESSAGE_FORBIDDEN");
  }
  return message;
}

/**
 * Valida o lote inteiro antes de persistir.
 * Erros reportam só linha + categoria — nunca o payload.
 */
export function parseAppLogJsonl(
  rawText: string,
): { ok: true; records: ParsedAppLogRecord[] } | { ok: false; error: AppLogParseError } {
  if (utf8ByteLength(rawText) > APP_LOG_BATCH_MAX_BYTES) {
    return { ok: false, error: { line: null, category: "BATCH_TOO_LARGE" } };
  }

  const lines = rawText.replace(/^\uFEFF/, "").split(/\r?\n/);
  const records: ParsedAppLogRecord[] = [];

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1;
    const line = lines[i];
    if (line.trim() === "") continue;

    if (utf8ByteLength(line) > APP_LOG_LINE_MAX_BYTES) {
      return {
        ok: false,
        error: { line: lineNumber, category: "LINE_TOO_LARGE" },
      };
    }

    let obj: unknown;
    try {
      obj = JSON.parse(line);
    } catch {
      return {
        ok: false,
        error: { line: lineNumber, category: "JSON_INVALID" },
      };
    }

    if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
      return {
        ok: false,
        error: { line: lineNumber, category: "FIELDS_INVALID" },
      };
    }

    const keys = Object.keys(obj as object);
    if (
      keys.length !== ALLOWED_APP_LOG_KEYS.length ||
      !ALLOWED_APP_LOG_KEYS.every((k) => keys.includes(k))
    ) {
      return {
        ok: false,
        error: { line: lineNumber, category: "FIELDS_INVALID" },
      };
    }

    const row = obj as Record<string, unknown>;
    try {
      const occurredAt = parseIsoTimestampWithOffset(row.timestamp);
      const level = parseAppLogLevel(row.level);
      const message = validateAppLogMessage(row.message);
      records.push({ lineNumber, occurredAt, level, message });
    } catch (e) {
      const code = e instanceof Error ? e.message : "FIELDS_INVALID";
      const category =
        code === "TIMESTAMP_INVALID" ||
        code === "LEVEL_INVALID" ||
        code === "MESSAGE_INVALID" ||
        code === "MESSAGE_FORBIDDEN"
          ? (code as AppLogParseErrorCategory)
          : "FIELDS_INVALID";
      return { ok: false, error: { line: lineNumber, category } };
    }
  }

  if (records.length === 0) {
    return { ok: false, error: { line: null, category: "EMPTY_BATCH" } };
  }
  if (records.length > APP_LOG_MAX_RECORDS_PER_BATCH) {
    return { ok: false, error: { line: null, category: "TOO_MANY_RECORDS" } };
  }

  return { ok: true, records };
}

export function formatAppLogParseError(error: AppLogParseError): string {
  const where = error.line == null ? "lote" : `linha ${error.line}`;
  switch (error.category) {
    case "BATCH_TOO_LARGE":
      return `Importação rejeitada (${where}): lote acima de 1 MiB.`;
    case "LINE_TOO_LARGE":
      return `Importação rejeitada (${where}): linha acima de 2 KiB.`;
    case "EMPTY_BATCH":
      return "Importação rejeitada (lote): nenhum registro.";
    case "TOO_MANY_RECORDS":
      return "Importação rejeitada (lote): acima de 1.000 registros.";
    case "JSON_INVALID":
      return `Importação rejeitada (${where}): JSON inválido.`;
    case "FIELDS_INVALID":
      return `Importação rejeitada (${where}): campos inválidos.`;
    case "TIMESTAMP_INVALID":
      return `Importação rejeitada (${where}): timestamp inválido.`;
    case "LEVEL_INVALID":
      return `Importação rejeitada (${where}): nível inválido.`;
    case "MESSAGE_INVALID":
      return `Importação rejeitada (${where}): mensagem inválida.`;
    case "MESSAGE_FORBIDDEN":
      return `Importação rejeitada (${where}): conteúdo proibido.`;
    case "BATCH_LIMIT":
      return "Importação rejeitada (lote): limite de 10 lotes ativos.";
    default:
      return "Importação rejeitada.";
  }
}

function retentionCutoff(now: Date): Date {
  return new Date(
    now.getTime() - APP_LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000,
  );
}

async function requireSiteInScope(
  organizationId: string,
  siteId: string,
): Promise<void> {
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
}

/**
 * Expurga registros de lotes removidos/vencidos e elimina stubs de metadados expirados.
 */
export async function purgeAppLogImportsForSite(
  organizationId: string,
  siteId: string,
  now = new Date(),
): Promise<{ contentPurged: number; stubsDeleted: number }> {
  const retainBefore = retentionCutoff(now);

  // Lotes vencidos (ainda com conteúdo): marcar remoção lógica implícita via purge
  const expiredActive = await prisma.appLogImportBatch.findMany({
    where: {
      organizationId,
      siteId,
      contentPurgedAt: null,
      OR: [
        { removedAt: { not: null } },
        { importedAt: { lt: retainBefore } },
      ],
    },
    select: { id: true, removedAt: true, importedAt: true },
  });

  let contentPurged = 0;
  for (const batch of expiredActive) {
    const triggerAt = batch.removedAt ?? batch.importedAt;
    // Elegível a purge imediato no acesso (dentro da janela de até 24h do GO)
    if (now.getTime() - triggerAt.getTime() < 0) continue;

    await prisma.$transaction(async (tx) => {
      await tx.appLogImportRecord.deleteMany({ where: { batchId: batch.id } });
      await tx.appLogImportBatch.update({
        where: { id: batch.id },
        data: {
          contentPurgedAt: now,
          metadataExpiresAt: new Date(
            now.getTime() +
              APP_LOG_METADATA_RETENTION_DAYS * 24 * 60 * 60 * 1000,
          ),
          // se só expirou por retenção, registrar removedAt se ainda null
          removedAt: batch.removedAt ?? now,
        },
      });
    });
    contentPurged += 1;
  }

  const stubs = await prisma.appLogImportBatch.deleteMany({
    where: {
      organizationId,
      siteId,
      contentPurgedAt: { not: null },
      OR: [
        { metadataExpiresAt: { lte: now } },
        { metadataExpiresAt: null },
      ],
    },
  });

  return { contentPurged, stubsDeleted: stubs.count };
}

export function isActiveAppLogBatch(
  batch: Pick<AppLogImportBatch, "removedAt" | "contentPurgedAt" | "importedAt">,
  now = new Date(),
): boolean {
  if (batch.removedAt) return false;
  if (batch.contentPurgedAt) return false;
  if (batch.importedAt.getTime() < retentionCutoff(now).getTime()) return false;
  return true;
}

export async function listActiveAppLogBatchesForSite(
  userId: string,
  organizationId: string,
  siteId: string,
  now = new Date(),
): Promise<(AppLogImportBatch & { records: AppLogImportRecord[] })[]> {
  await requireMembership(userId, organizationId);
  await requireSiteInScope(organizationId, siteId);
  await purgeAppLogImportsForSite(organizationId, siteId, now);

  const batches = await prisma.appLogImportBatch.findMany({
    where: {
      organizationId,
      siteId,
      removedAt: null,
      contentPurgedAt: null,
      importedAt: { gte: retentionCutoff(now) },
    },
    include: {
      records: { orderBy: [{ lineNumber: "asc" }], take: 20 },
    },
    orderBy: [{ importedAt: "desc" }, { id: "desc" }],
  });
  return batches;
}

export async function importAppLogBatch(
  userId: string,
  organizationId: string,
  siteId: string,
  rawText: string,
  now = new Date(),
): Promise<AppLogImportBatch> {
  await requireMembership(userId, organizationId);
  await requireSiteInScope(organizationId, siteId);
  await purgeAppLogImportsForSite(organizationId, siteId, now);

  const parsed = parseAppLogJsonl(rawText);
  if (!parsed.ok) {
    const err = new Error(parsed.error.category);
    (err as Error & { parseError: AppLogParseError }).parseError =
      parsed.error;
    throw err;
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const active = await tx.appLogImportBatch.count({
        where: {
          organizationId,
          siteId,
          removedAt: null,
          contentPurgedAt: null,
          importedAt: { gte: retentionCutoff(now) },
        },
      });
      if (active >= APP_LOG_MAX_ACTIVE_BATCHES_PER_SITE) {
        throw new Error("BATCH_LIMIT");
      }

      const batch = await tx.appLogImportBatch.create({
        data: {
          organizationId,
          siteId,
          recordCount: parsed.records.length,
          importedAt: now,
          createdByUserId: userId,
        },
      });

      await tx.appLogImportRecord.createMany({
        data: parsed.records.map((r) => ({
          batchId: batch.id,
          organizationId,
          siteId,
          lineNumber: r.lineNumber,
          occurredAt: r.occurredAt,
          level: r.level,
          message: r.message,
        })),
      });

      return batch;
    });
  } catch (e) {
    if (e instanceof Error && e.message === "BATCH_LIMIT") {
      const err = new Error("BATCH_LIMIT");
      (err as Error & { parseError: AppLogParseError }).parseError = {
        line: null,
        category: "BATCH_LIMIT",
      };
      throw err;
    }
    throw e;
  }
}

export async function softRemoveAppLogBatch(
  userId: string,
  organizationId: string,
  siteId: string,
  batchId: string,
  now = new Date(),
): Promise<AppLogImportBatch> {
  await requireMembership(userId, organizationId);
  await requireSiteInScope(organizationId, siteId);

  const existing = await prisma.appLogImportBatch.findFirst({
    where: {
      id: batchId,
      organizationId,
      siteId,
      removedAt: null,
      contentPurgedAt: null,
    },
  });
  if (!existing) throw new Error("BATCH_NOT_FOUND");

  const updated = await prisma.appLogImportBatch.update({
    where: { id: existing.id },
    data: {
      removedAt: now,
      removedByUserId: userId,
    },
  });

  // Inicia expurgo imediato dos registros (GO: ocultar e iniciar expurgo)
  await purgeAppLogImportsForSite(organizationId, siteId, now);
  return updated;
}
