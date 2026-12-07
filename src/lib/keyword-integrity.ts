import type {
  KeywordIntegrityResult,
  LocalContentFixture,
  SiteKeywordExpectation,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireMembership } from "@/lib/org";

export const KEYWORD_MAX_BYTES = 256;
export const FIXTURE_MAX_BYTES = 256 * 1024;

export const FIXTURE_AVAILABILITY = {
  AVAILABLE: "AVAILABLE",
  RESTRICTED: "RESTRICTED",
} as const;

export const KEYWORD_RESULT = {
  PRESENT: "PRESENT",
  ABSENT: "ABSENT",
  INCONCLUSIVE: "INCONCLUSIVE",
} as const;

export type KeywordResultCode =
  (typeof KEYWORD_RESULT)[keyof typeof KEYWORD_RESULT];

export const MICROCOPY_KEYWORD = {
  title: "Integridade por palavra-chave (local)",
  hint: "Avaliação só com fixtures locais fornecidas — sem consulta externa ou SLA.",
  keyword: "Texto esperado",
  saveKeyword: "Salvar texto esperado",
  fixtures: "Fixtures locais",
  addFixture: "Registrar fixture",
  fixtureKey: "Identificador da fixture",
  fixtureBody: "Conteúdo (texto)",
  availability: "Disponibilidade da fixture",
  available: "Avaliável",
  restricted: "Restrita / indisponível",
  evaluate: "Avaliar fixtures",
  results: "Resultados recentes",
  present: "Presente",
  absent: "Ausente",
  inconclusive: "Inconclusivo",
  noIncident:
    "Ausência isolada não confirma incidente — apenas registra o resultado.",
} as const;

export function utf8ByteLength(value: string): number {
  return Buffer.byteLength(value, "utf8");
}

export function looksLikeUrl(value: string): boolean {
  return /^https?:\/\//i.test(value.trim()) || /^\/\//.test(value.trim());
}

export function validateKeywordInput(raw: string): string {
  const keyword = raw.trim();
  if (!keyword) throw new Error("KEYWORD_EMPTY");
  if (looksLikeUrl(keyword)) throw new Error("KEYWORD_URL_FORBIDDEN");
  if (utf8ByteLength(keyword) > KEYWORD_MAX_BYTES) {
    throw new Error("KEYWORD_TOO_LARGE");
  }
  return keyword;
}

export function validateFixtureKey(raw: string): string {
  const key = raw.trim();
  if (!key) throw new Error("FIXTURE_KEY_EMPTY");
  if (looksLikeUrl(key)) throw new Error("FIXTURE_URL_FORBIDDEN");
  if (key.length > 80) throw new Error("FIXTURE_KEY_TOO_LONG");
  if (!/^[a-zA-Z0-9._-]+$/.test(key)) throw new Error("FIXTURE_KEY_INVALID");
  return key;
}

export function validateFixtureBody(raw: string): string {
  if (utf8ByteLength(raw) > FIXTURE_MAX_BYTES) {
    throw new Error("FIXTURE_TOO_LARGE");
  }
  return raw;
}

/**
 * Avaliador puro — sem I/O, sem fetch.
 * Ausência isolada = ABSENT (não abre incidente).
 */
export function evaluateKeywordAgainstFixture(
  keyword: string,
  fixture: { body: string; availability: string },
): { result: KeywordResultCode; reason: string } {
  if (fixture.availability === FIXTURE_AVAILABILITY.RESTRICTED) {
    return {
      result: KEYWORD_RESULT.INCONCLUSIVE,
      reason: "fixture_restricted",
    };
  }
  if (fixture.availability !== FIXTURE_AVAILABILITY.AVAILABLE) {
    return {
      result: KEYWORD_RESULT.INCONCLUSIVE,
      reason: "fixture_unavailable",
    };
  }
  try {
    validateFixtureBody(fixture.body);
  } catch {
    return {
      result: KEYWORD_RESULT.INCONCLUSIVE,
      reason: "fixture_invalid_or_oversized",
    };
  }
  if (fixture.body.includes(keyword)) {
    return { result: KEYWORD_RESULT.PRESENT, reason: "keyword_found" };
  }
  return { result: KEYWORD_RESULT.ABSENT, reason: "keyword_not_found" };
}

async function requireSiteInOrg(organizationId: string, siteId: string) {
  const site = await prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: { id: true },
  });
  if (!site) throw new Error("SITE_NOT_FOUND");
  return site;
}

export async function getKeywordExpectation(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<SiteKeywordExpectation | null> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  return prisma.siteKeywordExpectation.findUnique({ where: { siteId } });
}

export async function upsertKeywordExpectation(
  userId: string,
  organizationId: string,
  siteId: string,
  rawKeyword: string,
): Promise<SiteKeywordExpectation> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  const expectedKeyword = validateKeywordInput(rawKeyword);
  return prisma.siteKeywordExpectation.upsert({
    where: { siteId },
    create: {
      siteId,
      organizationId,
      expectedKeyword,
      updatedByUserId: userId,
    },
    update: {
      expectedKeyword,
      updatedByUserId: userId,
    },
  });
}

export async function listFixturesForSite(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<LocalContentFixture[]> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  return prisma.localContentFixture.findMany({
    where: { siteId, organizationId },
    orderBy: [{ fixtureKey: "asc" }],
  });
}

export async function createLocalFixture(
  userId: string,
  organizationId: string,
  siteId: string,
  input: { fixtureKey: string; body: string; availability?: string },
): Promise<LocalContentFixture> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  const fixtureKey = validateFixtureKey(input.fixtureKey);
  const body = validateFixtureBody(input.body);
  const availability =
    input.availability === FIXTURE_AVAILABILITY.RESTRICTED
      ? FIXTURE_AVAILABILITY.RESTRICTED
      : FIXTURE_AVAILABILITY.AVAILABLE;

  return prisma.localContentFixture.create({
    data: {
      siteId,
      organizationId,
      fixtureKey,
      body,
      availability,
    },
  });
}

export async function listKeywordResults(
  userId: string,
  organizationId: string,
  siteId: string,
  take = 20,
): Promise<KeywordIntegrityResult[]> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);
  return prisma.keywordIntegrityResult.findMany({
    where: { siteId, organizationId },
    orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }],
    take,
  });
}

/**
 * Avalia todas as fixtures do site. Não cria incidente em ABSENT.
 * Evidência persistida: site + fixtureId + result + reason.
 */
export async function evaluateSiteKeywordFixtures(
  userId: string,
  organizationId: string,
  siteId: string,
): Promise<KeywordIntegrityResult[]> {
  await requireMembership(userId, organizationId);
  await requireSiteInOrg(organizationId, siteId);

  const expectation = await prisma.siteKeywordExpectation.findUnique({
    where: { siteId },
  });
  if (!expectation) throw new Error("KEYWORD_NOT_CONFIGURED");

  let keyword: string;
  try {
    keyword = validateKeywordInput(expectation.expectedKeyword);
  } catch {
    throw new Error("KEYWORD_INVALID");
  }

  const fixtures = await prisma.localContentFixture.findMany({
    where: { siteId, organizationId },
    orderBy: [{ fixtureKey: "asc" }],
  });

  const evaluatedAt = new Date();
  const rows: KeywordIntegrityResult[] = [];

  for (const fixture of fixtures) {
    const { result, reason } = evaluateKeywordAgainstFixture(keyword, fixture);
    const row = await prisma.keywordIntegrityResult.create({
      data: {
        siteId,
        organizationId,
        fixtureId: fixture.fixtureKey,
        result,
        reason,
        evaluatedAt,
      },
    });
    rows.push(row);
  }

  return rows;
}

export function keywordErrorMessage(code: string): string | null {
  switch (code) {
    case "KEYWORD_EMPTY":
      return "Informe o texto esperado.";
    case "KEYWORD_TOO_LARGE":
      return `Texto esperado acima de ${KEYWORD_MAX_BYTES} bytes UTF-8.`;
    case "KEYWORD_URL_FORBIDDEN":
    case "FIXTURE_URL_FORBIDDEN":
      return "URL não é permitida — use apenas conteúdo local.";
    case "FIXTURE_KEY_EMPTY":
      return "Informe o identificador da fixture.";
    case "FIXTURE_KEY_INVALID":
      return "Identificador inválido (use letras, números, . _ -).";
    case "FIXTURE_TOO_LARGE":
      return "Fixture acima de 256 KiB UTF-8.";
    case "KEYWORD_NOT_CONFIGURED":
      return "Configure o texto esperado antes de avaliar.";
    case "SITE_NOT_FOUND":
      return "Site não encontrado nesta organização.";
    default:
      return null;
  }
}
