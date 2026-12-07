import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const ALERT_KIND = {
  INCIDENT_CONFIRMED: "INCIDENT_CONFIRMED",
  INCIDENT_RECOVERED: "INCIDENT_RECOVERED",
} as const;

export type AlertKind = (typeof ALERT_KIND)[keyof typeof ALERT_KIND];

export const ALERT_READ_RETENTION_DAYS = 90;

/** Janela fixa SPRINT-036 — não se estende ao agrupar. */
export const ALERT_DEDUPE_WINDOW_MS = 60 * 60 * 1000;

export const MICROCOPY_ALERTS = {
  syntheticBadge: "Dados sintéticos (local)",
  channelNote: "Somente avisos internos neste ambiente — sem e-mail/SMS.",
  empty: "Nenhum aviso.",
  confirmed: "Incidente confirmado",
  recovered: "Incidente recuperado",
  markedRead: "Aviso marcado como lido.",
  prefsSaved: "Preferências salvas.",
  groupedTitle: "Ocorrências agrupadas",
  groupedHint:
    "Ocorrências repetidas neste incidente antes de completar 60 minutos desde o último aviso ficam agrupadas aqui.",
  siteFilterLabel: "Filtrar por site",
  siteFilterAll: "Todos os sites",
  siteFilterApply: "Aplicar",
  siteFilterClear: "Limpar filtro de site",
  /** Indicador do filtro efetivo (SPRINT-077). */
  siteFilterActivePrefix: "Filtrado por:",
  siteFilterInactiveSuffix: " (inativo)",
  unreadZero: "Nenhum aviso não lido",
  unreadUnavailable: "Contagem de avisos indisponível",
  prefsHistoryTitle: "Histórico de preferências",
  prefsHistoryHint:
    "Alterações salvas nesta organização. Consulta local — não altera preferências atuais.",
  prefsHistoryEmpty: "Nenhuma alteração registrada ainda.",
  prefsHistoryMore: "Há alterações mais antigas além desta página.",
  prefsKeyConfirmed: "Avisar incidentes confirmados",
  prefsKeyRecovered: "Avisar recuperações",
  prefsKeySiteMuted: "Silenciar avisos do site",
  falsePositiveLabel: "Falso positivo",
  markFalsePositive: "Marcar como falso positivo",
  markedFalsePositive: "Aviso marcado como falso positivo.",
  siteMuteTitle: "Avisos deste site",
  siteMuteHint:
    "O monitoramento continua ativo. Só a emissão de avisos internos deste site para você é afetada.",
  siteMuteAction: "Silenciar avisos",
  siteMuteUnmute: "Reativar avisos",
  siteMuteActive: "Avisos deste site silenciados para você.",
  siteMuteInactive: "Avisos deste site ativos para você.",
  /** Selo na lista `/sites` (SPRINT-067) — texto curto, independente da cor. */
  siteMuteListBadge: "Avisos silenciados",
  siteMutedOk: "Avisos deste site silenciados.",
  siteUnmutedOk: "Avisos deste site reativados.",
  /** Atalho no card da lista (SPRINT-070). */
  siteListAlertsLink: "Ver avisos",
  /** Atalho no cabeçalho da caixa → seção de preferências (SPRINT-078). */
  prefsShortcutLabel: "Preferências de avisos",
  /** Atalho aviso → contexto do site (SPRINT-082). */
  siteContextShortcutLabel: "Abrir contexto do site",
  /** Filtro por tipo (SPRINT-082). */
  kindFilterLabel: "Filtrar por tipo",
  kindFilterAll: "Todos os tipos",
  kindFilterConfirmed: "Confirmados",
  kindFilterRecovered: "Recuperados",
  kindFilterClear: "Limpar filtro de tipo",
  kindFilterActivePrefix: "Tipo:",
  exportCsvLabel: "Exportar CSV",
  exportCsvHint:
    "O CSV inclui os avisos visíveis com os filtros atuais (site, leitura e tipo).",
  clearAllFilters: "Limpar filtros",
  /** Retorno do detalhe do site à caixa (SPRINT-083). */
  returnToAvisosLabel: "Voltar à caixa de avisos",
} as const;

/** Contagem da listagem sob filtros atuais (SPRINT-079) — distinta do badge do header. */
export const MICROCOPY_AVISOS_FILTER_COUNT = {
  zero: "0 avisos nos filtros atuais",
  singular: "1 aviso nos filtros atuais",
  plural: (n: number) => `${n} avisos nos filtros atuais`,
} as const;

/**
 * Props do link de filtro de leitura ativo (SPRINT-080).
 * Único com aria-current; destaque tipográfico sem depender de cor.
 */
export function readFilterActiveLinkProps(
  active: AlertReadFilter,
  option: AlertReadFilter,
): { "aria-current": "true"; style: { fontWeight: 700 } } | Record<string, never> {
  if (active !== option) return {};
  return { "aria-current": "true", style: { fontWeight: 700 } };
}

/** Formata N a partir de `alerts.length` (inclui 0). */
export function formatAvisosFilterCount(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return MICROCOPY_AVISOS_FILTER_COUNT.zero;
  if (n === 1) return MICROCOPY_AVISOS_FILTER_COUNT.singular;
  return MICROCOPY_AVISOS_FILTER_COUNT.plural(n);
}

/** Fragmento estável da seção Preferências na caixa (SPRINT-078). */
export const ALERT_PREFS_SECTION_ID = "preferencias-avisos";

export function alertPrefsSectionHref(): string {
  return `#${ALERT_PREFS_SECTION_ID}`;
}

/** Nome acessível: rótulo visível no início + nome do site. */
export function siteListAlertsLinkLabel(siteName: string): string {
  const name = String(siteName ?? "").trim() || "este site";
  return `${MICROCOPY_ALERTS.siteListAlertsLink} de ${name}`;
}

/**
 * Rótulo do indicador de filtro de site ativo (SPRINT-077).
 * Inclui sufixo “(inativo)” alinhado ao seletor quando `active === false`.
 */
export function siteFilterActiveLabel(
  siteName: string,
  active?: boolean,
): string {
  const name = String(siteName ?? "").trim() || "este site";
  const suffix = active === false ? MICROCOPY_ALERTS.siteFilterInactiveSuffix : "";
  return `${MICROCOPY_ALERTS.siteFilterActivePrefix} ${name}${suffix}`;
}

export const ALERT_PREF_KEY = {
  notifyConfirmed: "notifyConfirmed",
  notifyRecovered: "notifyRecovered",
  siteMuted: "siteMuted",
} as const;

export type AlertPrefKey =
  (typeof ALERT_PREF_KEY)[keyof typeof ALERT_PREF_KEY];

export const ALERT_PREF_HISTORY_PAGE_SIZE = 50;
export const ALERT_PREF_HISTORY_TZ = "America/Sao_Paulo";

export type AlertPrefSnapshot = {
  notifyConfirmed: boolean;
  notifyRecovered: boolean;
};

export type AlertPrefDiff = {
  preferenceKey: AlertPrefKey;
  previousValue: boolean;
  newValue: boolean;
};

/** Diff efetivo: uma entrada por chave que mudou. */
export function diffAlertPreferenceChanges(
  previous: AlertPrefSnapshot,
  next: AlertPrefSnapshot,
): AlertPrefDiff[] {
  const out: AlertPrefDiff[] = [];
  if (previous.notifyConfirmed !== next.notifyConfirmed) {
    out.push({
      preferenceKey: ALERT_PREF_KEY.notifyConfirmed,
      previousValue: previous.notifyConfirmed,
      newValue: next.notifyConfirmed,
    });
  }
  if (previous.notifyRecovered !== next.notifyRecovered) {
    out.push({
      preferenceKey: ALERT_PREF_KEY.notifyRecovered,
      previousValue: previous.notifyRecovered,
      newValue: next.notifyRecovered,
    });
  }
  return out;
}

export function alertPrefKeyLabel(key: string): string {
  if (key === ALERT_PREF_KEY.notifyConfirmed) {
    return MICROCOPY_ALERTS.prefsKeyConfirmed;
  }
  if (key === ALERT_PREF_KEY.notifyRecovered) {
    return MICROCOPY_ALERTS.prefsKeyRecovered;
  }
  if (key === ALERT_PREF_KEY.siteMuted) {
    return MICROCOPY_ALERTS.prefsKeySiteMuted;
  }
  return key;
}

export function siteAlertMuteFlash(ok: string | undefined): string | null {
  if (ok === "mute") return MICROCOPY_ALERTS.siteMutedOk;
  if (ok === "unmute") return MICROCOPY_ALERTS.siteUnmutedOk;
  return null;
}

export function formatAlertPrefHistoryAt(at: Date): string {
  return `${at.toLocaleString("pt-BR", {
    timeZone: ALERT_PREF_HISTORY_TZ,
    dateStyle: "short",
    timeStyle: "medium",
  })} (${ALERT_PREF_HISTORY_TZ})`;
}

export function formatAlertPrefBool(value: boolean): string {
  return value ? "ativado" : "desativado";
}

export function unreadBadgeAriaLabel(count: number): string {
  return count === 1 ? "1 aviso não lido" : `${count} avisos não lidos`;
}

export type UnreadAlertsView =
  | { status: "OK"; count: number }
  | { status: "UNAVAILABLE" };

export const UNREAD_BADGE_CAP = 99;

/** Formata contagem para badge; 99+ opcional além do limite. */
export function formatUnreadBadgeCount(count: number): string {
  if (count > UNREAD_BADGE_CAP) return `${UNREAD_BADGE_CAP}+`;
  return String(count);
}

export type AlertReadFilter = "all" | "unread" | "read";

/** Filtro por tipo de aviso na caixa (SPRINT-082). */
export type AlertKindFilter = "all" | "confirmed" | "recovered";

export const ALERT_KIND_FILTER_OPTIONS: AlertKindFilter[] = [
  "all",
  "confirmed",
  "recovered",
];

export function parseAlertKindFilter(
  raw: string | null | undefined,
): AlertKindFilter {
  if (raw === "confirmed" || raw === "recovered") return raw;
  return "all";
}

export function alertKindFilterToDbKind(
  filter: AlertKindFilter,
): AlertKind | null {
  if (filter === "confirmed") return ALERT_KIND.INCIDENT_CONFIRMED;
  if (filter === "recovered") return ALERT_KIND.INCIDENT_RECOVERED;
  return null;
}

/**
 * Props do link de filtro de tipo ativo (SPRINT-082).
 * Mesmo padrão tipográfico do filtro de leitura (não só cor).
 */
export function kindFilterActiveLinkProps(
  active: AlertKindFilter,
  option: AlertKindFilter,
): { "aria-current": "true"; style: { fontWeight: 700 } } | Record<string, never> {
  if (active !== option) return {};
  return { "aria-current": "true", style: { fontWeight: 700 } };
}

export function kindFilterActiveLabel(filter: AlertKindFilter): string | null {
  if (filter === "confirmed") {
    return `${MICROCOPY_ALERTS.kindFilterActivePrefix} ${MICROCOPY_ALERTS.kindFilterConfirmed}`;
  }
  if (filter === "recovered") {
    return `${MICROCOPY_ALERTS.kindFilterActivePrefix} ${MICROCOPY_ALERTS.kindFilterRecovered}`;
  }
  return null;
}

/**
 * Href autenticado do contexto do site a partir do aviso (SPRINT-082/083).
 * `from=avisos` marca retorno explícito à caixa.
 */
export function alertSiteContextHref(
  organizationId: string,
  siteId: string,
): string {
  const org = String(organizationId ?? "").trim();
  const site = String(siteId ?? "").trim();
  if (!org || !site) return `/org/${org}/sites`;
  return `/org/${org}/sites/${site}?from=avisos`;
}

/** True quando o detalhe do site foi aberto a partir da caixa. */
export function isAvisosSiteReturnRequest(
  from: string | null | undefined,
): boolean {
  return String(from ?? "").trim().toLowerCase() === "avisos";
}

export type AlertSiteScope =
  | { kind: "all" }
  | { kind: "site"; siteId: string }
  | { kind: "empty" };

/**
 * Resolve filtro de site sem vazar existência fora do escopo.
 * siteId ausente → all; id no escopo → site; demais → empty (mesmo empty state).
 */
export function resolveAlertSiteScope(
  requestedSiteId: string | null | undefined,
  sitesInScope: { id: string }[],
): AlertSiteScope {
  const raw = String(requestedSiteId ?? "").trim();
  if (!raw) return { kind: "all" };
  if (sitesInScope.some((s) => s.id === raw)) {
    return { kind: "site", siteId: raw };
  }
  return { kind: "empty" };
}

export const ALERT_READ_FILTER_OPTIONS: AlertReadFilter[] = [
  "all",
  "unread",
  "read",
];

/** Prefixo sessionStorage do filtro de leitura da caixa (SPRINT-075). */
export const ALERT_READ_FILTER_SESSION_PREFIX = "alerts.readFilter:";

export function alertReadFilterSessionKey(organizationId: string): string {
  return `${ALERT_READ_FILTER_SESSION_PREFIX}${organizationId}`;
}

/** Valida raw; inválido → null. */
export function parseStoredAlertReadFilter(
  raw: string | null | undefined,
): AlertReadFilter | null {
  if (raw == null || raw === "") return null;
  return (ALERT_READ_FILTER_OPTIONS as readonly string[]).includes(raw)
    ? (raw as AlertReadFilter)
    : null;
}

/**
 * Lê preferência da org. Sem orgId / ausente / inválido / falha → all.
 */
export function readAlertReadFilterFromSession(
  organizationId: string,
): AlertReadFilter {
  if (!organizationId) return "all";
  try {
    const raw = sessionStorage.getItem(
      alertReadFilterSessionKey(organizationId),
    );
    return parseStoredAlertReadFilter(raw) ?? "all";
  } catch {
    return "all";
  }
}

/** all remove a chave. Falha engolida. */
export function writeAlertReadFilterToSession(
  organizationId: string,
  filter: AlertReadFilter,
): void {
  if (!organizationId) return;
  try {
    const key = alertReadFilterSessionKey(organizationId);
    if (filter === "all") {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, filter);
    }
  } catch {
    // preferência permanece só em memória / URL
  }
}

/** Prefixo sessionStorage do filtro de site da caixa (SPRINT-076). */
export const ALERT_SITE_FILTER_SESSION_PREFIX = "alerts.siteFilter:";

export function alertSiteFilterSessionKey(organizationId: string): string {
  return `${ALERT_SITE_FILTER_SESSION_PREFIX}${organizationId}`;
}

/** Prefixo sessionStorage do filtro de tipo da caixa (SPRINT-083). */
export const ALERT_KIND_FILTER_SESSION_PREFIX = "alerts.kindFilter:";

export function alertKindFilterSessionKey(organizationId: string): string {
  return `${ALERT_KIND_FILTER_SESSION_PREFIX}${organizationId}`;
}

/** Valida raw de tipo; inválido → null. */
export function parseStoredAlertKindFilter(
  raw: string | null | undefined,
): AlertKindFilter | null {
  if (raw == null || raw === "") return null;
  return (ALERT_KIND_FILTER_OPTIONS as readonly string[]).includes(raw)
    ? (raw as AlertKindFilter)
    : null;
}

/** Lê tipo salvo; ausente/inválido/falha → all. */
export function readAlertKindFilterFromSession(
  organizationId: string,
): AlertKindFilter {
  if (!organizationId) return "all";
  try {
    const raw = sessionStorage.getItem(
      alertKindFilterSessionKey(organizationId),
    );
    return parseStoredAlertKindFilter(raw) ?? "all";
  } catch {
    return "all";
  }
}

/** all remove a chave. Falha engolida. */
export function writeAlertKindFilterToSession(
  organizationId: string,
  filter: AlertKindFilter,
): void {
  if (!organizationId) return;
  try {
    const key = alertKindFilterSessionKey(organizationId);
    if (filter === "all") {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, filter);
    }
  } catch {
    // preferência permanece só em memória / URL
  }
}

/** Limpa leitura, site e tipo da sessão da org (SPRINT-083). */
export function clearAlertBoxFiltersFromSession(
  organizationId: string,
): void {
  writeAlertReadFilterToSession(organizationId, "all");
  writeAlertSiteFilterToSession(organizationId, null);
  writeAlertKindFilterToSession(organizationId, "all");
}

/** Lê siteId salvo; ausente/vazio/falha → null. */
export function readAlertSiteFilterFromSession(
  organizationId: string,
): string | null {
  if (!organizationId) return null;
  try {
    const raw = sessionStorage.getItem(
      alertSiteFilterSessionKey(organizationId),
    );
    const id = String(raw ?? "").trim();
    return id || null;
  } catch {
    return null;
  }
}

/** Grava siteId; null/vazio remove a chave. Falha engolida. */
export function writeAlertSiteFilterToSession(
  organizationId: string,
  siteId: string | null | undefined,
): void {
  if (!organizationId) return;
  try {
    const key = alertSiteFilterSessionKey(organizationId);
    const id = String(siteId ?? "").trim();
    if (!id) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, id);
    }
  } catch {
    // preferência permanece só em memória / URL
  }
}

/**
 * Mantém siteId só se estiver na lista permitida (já carregada).
 * Caso contrário null (chamador remove chave).
 */
export function resolveStoredAlertSiteFilter(
  storedSiteId: string | null | undefined,
  allowedSiteIds: Iterable<string>,
): string | null {
  const id = String(storedSiteId ?? "").trim();
  if (!id) return null;
  const allowed = new Set(
    [...allowedSiteIds].map((s) => String(s).trim()).filter(Boolean),
  );
  return allowed.has(id) ? id : null;
}

/** Monta href da caixa preservando filtros de leitura, site e tipo. */
export function buildAvisosHref(
  organizationId: string,
  options?: {
    filtro?: AlertReadFilter;
    siteId?: string | null;
    tipo?: AlertKindFilter | null;
  },
): string {
  const params = new URLSearchParams();
  const filtro = options?.filtro;
  if (filtro === "unread" || filtro === "read" || filtro === "all") {
    params.set("filtro", filtro);
  }
  const siteId = String(options?.siteId ?? "").trim();
  if (siteId) params.set("siteId", siteId);
  const tipo = options?.tipo;
  if (tipo === "confirmed" || tipo === "recovered" || tipo === "all") {
    params.set("tipo", tipo);
  }
  const qs = params.toString();
  return qs
    ? `/org/${organizationId}/avisos?${qs}`
    : `/org/${organizationId}/avisos`;
}

/** Href do CSV da lista filtrada (mesmos query params da caixa). */
export function buildAvisosCsvHref(
  organizationId: string,
  options?: {
    filtro?: AlertReadFilter;
    siteId?: string | null;
    tipo?: AlertKindFilter | null;
  },
): string {
  const listHref = buildAvisosHref(organizationId, options);
  const qIndex = listHref.indexOf("?");
  const qs = qIndex >= 0 ? listHref.slice(qIndex) : "";
  return `/org/${organizationId}/avisos/csv${qs}`;
}

export function alertDedupeKey(incidentId: string, kind: AlertKind): string {
  return `${incidentId}|${kind}`;
}

export function alertKindLabel(kind: string): string {
  if (kind === ALERT_KIND.INCIDENT_CONFIRMED) return MICROCOPY_ALERTS.confirmed;
  if (kind === ALERT_KIND.INCIDENT_RECOVERED) return MICROCOPY_ALERTS.recovered;
  return kind;
}

/**
 * Dentro da janela se now < windowStartedAt + 60min.
 * No instante exato do limite (>=) a janela já expirou → novo aviso.
 */
export function isWithinAlertWindow(
  windowStartedAt: Date,
  now: Date,
  windowMs: number = ALERT_DEDUPE_WINDOW_MS,
): boolean {
  return now.getTime() < windowStartedAt.getTime() + windowMs;
}

type Tx = Prisma.TransactionClient;

async function preferenceAllows(
  tx: Tx,
  organizationId: string,
  userId: string,
  kind: AlertKind,
): Promise<boolean> {
  const pref = await tx.alertPreference.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
  if (!pref) return true;
  if (kind === ALERT_KIND.INCIDENT_CONFIRMED) return pref.notifyConfirmed;
  return pref.notifyRecovered;
}

/** Ausência de registro = avisos ativos (padrão). */
export async function isSiteAlertMuted(
  tx: Tx,
  organizationId: string,
  userId: string,
  siteId: string,
): Promise<boolean> {
  const row = await tx.alertSiteMute.findUnique({
    where: {
      organizationId_userId_siteId: { organizationId, userId, siteId },
    },
    select: { id: true },
  });
  return row != null;
}

/**
 * Emite avisos com janela de 60 min por incidentId|kind.
 * Dentro da janela: agrupa no aviso da janela (groupedCount++) sem estender.
 * No limite ou depois: novo aviso e nova janela. Fim da janela sozinho não emite.
 */
export async function emitInternalAlertsForIncident(
  tx: Tx,
  params: {
    organizationId: string;
    siteId: string;
    incidentId: string;
    kind: AlertKind;
    /** SYNTHETIC (default) | LOCAL */
    source?: string;
    now?: Date;
  },
): Promise<number> {
  const {
    organizationId,
    siteId,
    incidentId,
    kind,
    source = "SYNTHETIC",
    now = new Date(),
  } = params;
  const dedupeKey = alertDedupeKey(incidentId, kind);
  const members = await tx.membership.findMany({
    where: { organizationId },
    select: { userId: true },
  });

  let created = 0;
  for (const m of members) {
    const allowed = await preferenceAllows(tx, organizationId, m.userId, kind);
    if (!allowed) continue;
    if (await isSiteAlertMuted(tx, organizationId, m.userId, siteId)) continue;

    const emission = await tx.alertEmission.findUnique({
      where: { userId_dedupeKey: { userId: m.userId, dedupeKey } },
    });

    if (emission && isWithinAlertWindow(emission.windowStartedAt, now)) {
      const latest = await tx.internalAlert.findFirst({
        where: {
          userId: m.userId,
          dedupeKey,
          createdAt: { gte: emission.windowStartedAt },
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      });
      if (latest) {
        await tx.internalAlert.update({
          where: { id: latest.id },
          data: { groupedCount: { increment: 1 } },
        });
      } else {
        // Aviso da janela foi purgado — recria sem estender a janela
        await tx.internalAlert.create({
          data: {
            organizationId,
            siteId,
            incidentId,
            userId: m.userId,
            kind,
            dedupeKey,
            source,
            groupedCount: 1,
            createdAt: now,
          },
        });
        created += 1;
      }
      continue;
    }

    if (emission) {
      await tx.alertEmission.update({
        where: { id: emission.id },
        data: { windowStartedAt: now },
      });
    } else {
      await tx.alertEmission.create({
        data: {
          organizationId,
          userId: m.userId,
          dedupeKey,
          windowStartedAt: now,
        },
      });
    }

    await tx.internalAlert.create({
      data: {
        organizationId,
        siteId,
        incidentId,
        userId: m.userId,
        kind,
        dedupeKey,
        source,
        groupedCount: 1,
        createdAt: now,
      },
    });
    created += 1;
  }
  return created;
}

/** Remove avisos lidos com mais de 90 dias (não remove controle de janela). */
export async function purgeExpiredReadAlerts(
  organizationId: string,
  userId: string,
  now = new Date(),
): Promise<number> {
  const cutoff = new Date(
    now.getTime() - ALERT_READ_RETENTION_DAYS * 24 * 60 * 60 * 1000,
  );
  const res = await prisma.internalAlert.deleteMany({
    where: {
      organizationId,
      userId,
      readAt: { not: null, lt: cutoff },
    },
  });
  return res.count;
}

/**
 * Contagem de não lidos do usuário na org ativa.
 * OK + count, ou UNAVAILABLE se membership/consulta falhar.
 */
export async function countUnreadAlerts(
  userId: string,
  organizationId: string,
): Promise<UnreadAlertsView> {
  try {
    await requireMembership(userId, organizationId);
    await purgeExpiredReadAlerts(organizationId, userId);
    const count = await prisma.internalAlert.count({
      where: { organizationId, userId, readAt: null },
    });
    return { status: "OK", count };
  } catch {
    return { status: "UNAVAILABLE" };
  }
}

export async function listAlertsForUser(
  userId: string,
  organizationId: string,
  filter: AlertReadFilter = "all",
  options?: { siteId?: string | null; kind?: AlertKindFilter | null },
) {
  await requireMembership(userId, organizationId);
  await purgeExpiredReadAlerts(organizationId, userId);

  const requested = String(options?.siteId ?? "").trim();
  if (requested) {
    const site = await prisma.site.findFirst({
      where: { id: requested, organizationId },
      select: { id: true },
    });
    if (!site) {
      // Fora do escopo / inexistente: mesmo empty, sem metadados.
      return [];
    }
  }

  const where: Prisma.InternalAlertWhereInput = {
    organizationId,
    userId,
  };
  if (filter === "unread") where.readAt = null;
  if (filter === "read") where.readAt = { not: null };
  if (requested) where.siteId = requested;
  const dbKind = alertKindFilterToDbKind(
    parseAlertKindFilter(options?.kind ?? "all"),
  );
  if (dbKind) where.kind = dbKind;

  return prisma.internalAlert.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function markAlertRead(
  userId: string,
  organizationId: string,
  alertId: string,
) {
  await requireMembership(userId, organizationId);
  const alert = await prisma.internalAlert.findFirst({
    where: { id: alertId, organizationId, userId },
  });
  if (!alert) throw new Error("ALERT_NOT_FOUND");
  if (alert.readAt) return alert;
  return prisma.internalAlert.update({
    where: { id: alert.id },
    data: { readAt: new Date() },
  });
}

/**
 * Marca falso positivo no próprio InternalAlert.
 * Membership + ownership (userId). Idempotente: preserva o horário original.
 * Não altera readAt / emissão / preferências.
 */
export async function markAlertFalsePositive(
  userId: string,
  organizationId: string,
  alertId: string,
  now = new Date(),
) {
  await requireMembership(userId, organizationId);
  const alert = await prisma.internalAlert.findFirst({
    where: { id: alertId, organizationId, userId },
  });
  if (!alert) throw new Error("ALERT_NOT_FOUND");
  if (alert.falsePositiveAt) return alert;

  await prisma.internalAlert.updateMany({
    where: {
      id: alert.id,
      organizationId,
      userId,
      falsePositiveAt: null,
    },
    data: { falsePositiveAt: now },
  });

  const refreshed = await prisma.internalAlert.findFirst({
    where: { id: alert.id, organizationId, userId },
  });
  if (!refreshed) throw new Error("ALERT_NOT_FOUND");
  return refreshed;
}

export function isAlertFalsePositive(alert: {
  falsePositiveAt: Date | null;
}): boolean {
  return alert.falsePositiveAt != null;
}

export async function getAlertPreferences(
  userId: string,
  organizationId: string,
) {
  await requireMembership(userId, organizationId);
  const pref = await prisma.alertPreference.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
  });
  return {
    notifyConfirmed: pref?.notifyConfirmed ?? true,
    notifyRecovered: pref?.notifyRecovered ?? true,
  };
}

export async function setAlertPreferences(
  userId: string,
  organizationId: string,
  input: { notifyConfirmed: boolean; notifyRecovered: boolean },
) {
  await requireMembership(userId, organizationId);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.alertPreference.findUnique({
      where: { organizationId_userId: { organizationId, userId } },
    });
    const previous: AlertPrefSnapshot = {
      notifyConfirmed: existing?.notifyConfirmed ?? true,
      notifyRecovered: existing?.notifyRecovered ?? true,
    };
    const next: AlertPrefSnapshot = {
      notifyConfirmed: input.notifyConfirmed,
      notifyRecovered: input.notifyRecovered,
    };
    const diffs = diffAlertPreferenceChanges(previous, next);

    const pref = await tx.alertPreference.upsert({
      where: { organizationId_userId: { organizationId, userId } },
      create: {
        organizationId,
        userId,
        notifyConfirmed: next.notifyConfirmed,
        notifyRecovered: next.notifyRecovered,
      },
      update: {
        notifyConfirmed: next.notifyConfirmed,
        notifyRecovered: next.notifyRecovered,
      },
    });

    if (diffs.length > 0) {
      await tx.alertPreferenceChange.createMany({
        data: diffs.map((d) => ({
          organizationId,
          userId,
          preferenceKey: d.preferenceKey,
          previousValue: d.previousValue,
          newValue: d.newValue,
        })),
      });
    }

    return { pref, changesRecorded: diffs.length };
  });
}

export type AlertPreferenceHistoryItem = {
  id: string;
  preferenceKey: string;
  previousValue: boolean;
  newValue: boolean;
  siteId: string | null;
  siteName: string | null;
  createdAt: Date;
};

export type AlertPreferenceHistoryView = {
  items: AlertPreferenceHistoryItem[];
  hasMore: boolean;
  limit: number;
};

/**
 * Histórico do próprio usuário na org — membership; ≤50; sem escrita.
 */
export async function listAlertPreferenceHistory(
  userId: string,
  organizationId: string,
): Promise<AlertPreferenceHistoryView> {
  await requireMembership(userId, organizationId);
  const rows = await prisma.alertPreferenceChange.findMany({
    where: { organizationId, userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: ALERT_PREF_HISTORY_PAGE_SIZE + 1,
  });
  const hasMore = rows.length > ALERT_PREF_HISTORY_PAGE_SIZE;
  const page = hasMore ? rows.slice(0, ALERT_PREF_HISTORY_PAGE_SIZE) : rows;
  const siteIds = [
    ...new Set(
      page
        .map((r) => r.siteId)
        .filter((id): id is string => typeof id === "string" && id.length > 0),
    ),
  ];
  const sites =
    siteIds.length === 0
      ? []
      : await prisma.site.findMany({
          where: { organizationId, id: { in: siteIds } },
          select: { id: true, name: true },
        });
  const siteNames = new Map(sites.map((s) => [s.id, s.name]));
  return {
    items: page.map((r) => ({
      id: r.id,
      preferenceKey: r.preferenceKey,
      previousValue: r.previousValue,
      newValue: r.newValue,
      siteId: r.siteId,
      siteName: r.siteId ? (siteNames.get(r.siteId) ?? null) : null,
      createdAt: r.createdAt,
    })),
    hasMore,
    limit: ALERT_PREF_HISTORY_PAGE_SIZE,
  };
}

/**
 * Estado do mute para o usuário no site. Sem registro → ativo (false).
 */
export async function getSiteAlertMute(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<{ muted: boolean }> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  const row = await prisma.alertSiteMute.findUnique({
    where: {
      organizationId_userId_siteId: { organizationId, userId, siteId },
    },
    select: { id: true },
  });
  return { muted: row != null };
}

/** Intersecta mutes com sites permitidos (helper puro — SPRINT-067). */
export function collectMutedSiteIds(
  muteRows: { siteId: string }[],
  allowedSiteIds: Iterable<string>,
): Set<string> {
  const allowed = new Set(allowedSiteIds);
  const out = new Set<string>();
  for (const row of muteRows) {
    if (allowed.has(row.siteId)) out.add(row.siteId);
  }
  return out;
}

/**
 * Mutes do usuário para os sites exibidos (lote). Membership + só sites da org.
 */
export async function listMutedSiteIdsForUser(
  userId: string,
  organizationId: string,
  siteIds: string[],
): Promise<Set<string>> {
  await requireMembership(userId, organizationId);
  const unique = [...new Set(siteIds.filter(Boolean))];
  if (unique.length === 0) return new Set();

  const allowed = await prisma.site.findMany({
    where: { organizationId, id: { in: unique } },
    select: { id: true },
  });
  const allowedIds = allowed.map((s) => s.id);
  if (allowedIds.length === 0) return new Set();

  const rows = await prisma.alertSiteMute.findMany({
    where: {
      organizationId,
      userId,
      siteId: { in: allowedIds },
    },
    select: { siteId: true },
  });
  return collectMutedSiteIds(rows, allowedIds);
}

/**
 * Monta Map siteId → contagem (>0) a partir de linhas agregadas.
 * Ignora siteIds fora do escopo permitido; zeros omitidos.
 */
export function collectUnreadCountsBySite(
  rows: { siteId: string; count: number }[],
  allowedSiteIds: Iterable<string>,
): Map<string, number> {
  const allowed = new Set(allowedSiteIds);
  const out = new Map<string, number>();
  for (const row of rows) {
    if (!allowed.has(row.siteId)) continue;
    const n = Math.max(0, Math.floor(Number(row.count) || 0));
    if (n > 0) out.set(row.siteId, n);
  }
  return out;
}

/**
 * Contagens de não lidos por site (lote) para a lista `/sites`.
 * Membership + só sites da org; mute não zera avisos existentes.
 */
export async function countUnreadAlertsBySiteIds(
  userId: string,
  organizationId: string,
  siteIds: string[],
): Promise<Map<string, number>> {
  await requireMembership(userId, organizationId);
  const unique = [...new Set(siteIds.filter(Boolean))];
  if (unique.length === 0) return new Map();

  const allowed = await prisma.site.findMany({
    where: { organizationId, id: { in: unique } },
    select: { id: true },
  });
  const allowedIds = allowed.map((s) => s.id);
  if (allowedIds.length === 0) return new Map();

  const grouped = await prisma.internalAlert.groupBy({
    by: ["siteId"],
    where: {
      organizationId,
      userId,
      readAt: null,
      siteId: { in: allowedIds },
    },
    _count: { _all: true },
  });

  return collectUnreadCountsBySite(
    grouped.map((row) => ({ siteId: row.siteId, count: row._count._all })),
    allowedIds,
  );
}

/**
 * Silencia ou reativa avisos do site para o usuário.
 * No-op sem histórico se já estiver no estado pedido.
 * Reativação não reenvia avisos anteriores.
 */
export async function setSiteAlertMuted(
  userId: string,
  organizationId: string,
  siteId: string,
  muted: boolean,
): Promise<{ muted: boolean; changed: boolean }> {
  await requireMembership(userId, organizationId);
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");

  return prisma.$transaction(async (tx) => {
    const existing = await tx.alertSiteMute.findUnique({
      where: {
        organizationId_userId_siteId: { organizationId, userId, siteId },
      },
    });
    const wasMuted = existing != null;
    if (wasMuted === muted) {
      return { muted, changed: false };
    }

    if (muted) {
      await tx.alertSiteMute.create({
        data: { organizationId, userId, siteId },
      });
    } else {
      await tx.alertSiteMute.delete({
        where: {
          organizationId_userId_siteId: { organizationId, userId, siteId },
        },
      });
    }

    await tx.alertPreferenceChange.create({
      data: {
        organizationId,
        userId,
        siteId,
        preferenceKey: ALERT_PREF_KEY.siteMuted,
        previousValue: wasMuted,
        newValue: muted,
      },
    });

    return { muted, changed: true };
  });
}

export function alertErrorMessage(code: string): string | null {
  switch (code) {
    case "ALERT_NOT_FOUND":
      return "Aviso não encontrado.";
    case "SITE_NOT_FOUND":
      return "Site não encontrado.";
    case "FORBIDDEN_ORG":
      return "Você não tem acesso a esta organização.";
    default:
      return null;
  }
}
