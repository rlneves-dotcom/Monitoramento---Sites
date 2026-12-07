import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
  AUTH_STATUS,
  decideSiteValidation,
  isPendingExpired,
  requestSiteValidation,
  revokeSiteAuthorization,
} from "../src/lib/authorization";
import { hashPassword } from "../src/lib/password";
import { createOrganization } from "../src/lib/org";
import { createSite, updateSite } from "../src/lib/sites";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("autorização efetiva do site (SPRINT-003)", () => {
  let ownerId: string;
  let reviewerId: string;
  let outsiderId: string;
  let orgId: string;
  let orgB: string;
  let siteId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    const owner = await prisma.user.create({
      data: { email: `owner-${suffix}@test.local`, passwordHash },
    });
    const reviewer = await prisma.user.create({
      data: { email: `reviewer-${suffix}@test.local`, passwordHash },
    });
    const outsider = await prisma.user.create({
      data: { email: `out-${suffix}@test.local`, passwordHash },
    });
    ownerId = owner.id;
    reviewerId = reviewer.id;
    outsiderId = outsider.id;
    orgId = (await createOrganization(ownerId, `Auth Org ${suffix}`)).id;
    orgB = (await createOrganization(outsiderId, `Other Org ${suffix}`)).id;
    await prisma.membership.create({
      data: {
        userId: reviewerId,
        organizationId: orgId,
        role: "reviewer",
      },
    });
    const site = await createSite(ownerId, orgId, {
      name: "Site Auth",
      address: `auth-${suffix}.example.com`,
      authorizationDeclared: true,
      authorizationScope: "Responsável sintético",
    });
    siteId = site.id;
  });

  afterAll(async () => {
    await prisma.authorizationEvent.deleteMany({
      where: { organizationId: { in: [orgId, orgB] } },
    });
    await prisma.site.deleteMany({
      where: { organizationId: { in: [orgId, orgB] } },
    });
    await prisma.membership.deleteMany({
      where: { organizationId: { in: [orgId, orgB] } },
    });
    await prisma.organization.deleteMany({
      where: { id: { in: [orgId, orgB] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [ownerId, reviewerId, outsiderId] } },
    });
    await prisma.$disconnect();
  });

  it("cadastro inicia em DECLARED e não verificado", async () => {
    const site = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(site.authorizationStatus).toBe(AUTH_STATUS.DECLARED);
    expect(site.authorizationVerified).toBe(false);
  });

  it("solicitação e aprovação por reviewer distinto", async () => {
    await requestSiteValidation(ownerId, orgId, siteId);
    const pending = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(pending.authorizationStatus).toBe(AUTH_STATUS.PENDING_REVIEW);

    await expect(
      decideSiteValidation(
        ownerId,
        orgId,
        siteId,
        "APPROVE",
        "auto",
        "SYNTH-001",
      ),
    ).rejects.toThrow("AUTH_SELF_DECIDE");

    await decideSiteValidation(
      reviewerId,
      orgId,
      siteId,
      "APPROVE",
      "Parecer sintético ok",
      "SYNTH-EVIDENCE-001",
    );
    const approved = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(approved.authorizationStatus).toBe(AUTH_STATUS.APPROVED);
    expect(approved.authorizationVerified).toBe(true);
    expect(approved.evidenceRef).toBe("SYNTH-EVIDENCE-001");
  });

  it("isolamento: outsider não decide nem solicita na org A", async () => {
    await expect(
      requestSiteValidation(outsiderId, orgId, siteId),
    ).rejects.toThrow("FORBIDDEN_ORG");
    await expect(
      decideSiteValidation(
        outsiderId,
        orgId,
        siteId,
        "REJECT",
        "x",
        "SYNTH",
      ),
    ).rejects.toThrow("FORBIDDEN_ORG");
  });

  it("revogação remove elegibilidade", async () => {
    await revokeSiteAuthorization(
      reviewerId,
      orgId,
      siteId,
      "Revogação sintética",
    );
    const revoked = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(revoked.authorizationStatus).toBe(AUTH_STATUS.REVOKED);
    expect(revoked.authorizationVerified).toBe(false);
  });

  it("alterar hostname reseta para DECLARED e audita", async () => {
    await requestSiteValidation(ownerId, orgId, siteId);
    await decideSiteValidation(
      reviewerId,
      orgId,
      siteId,
      "APPROVE",
      "Reaprovação",
      "SYNTH-002",
    );
    await updateSite(ownerId, orgId, siteId, {
      name: "Site Auth",
      address: `auth-new-${suffix}.example.com`,
      authorizationDeclared: true,
      authorizationScope: "Responsável sintético",
    });
    const reset = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(reset.authorizationStatus).toBe(AUTH_STATUS.DECLARED);
    expect(reset.authorizationVerified).toBe(false);
    const events = await prisma.authorizationEvent.findMany({
      where: { siteId, action: "DOMAIN_CHANGE_RESET" },
    });
    expect(events.length).toBeGreaterThan(0);
  });

  it("pedido expirado bloqueia decisão e permite novo pedido", async () => {
    await requestSiteValidation(ownerId, orgId, siteId);
    const old = new Date();
    old.setUTCDate(old.getUTCDate() - 31);
    await prisma.site.update({
      where: { id: siteId },
      data: { requestedAt: old },
    });
    const pending = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(isPendingExpired(pending)).toBe(true);

    await expect(
      decideSiteValidation(
        reviewerId,
        orgId,
        siteId,
        "APPROVE",
        "tarde",
        "SYNTH-LATE",
      ),
    ).rejects.toThrow("AUTH_REQUEST_EXPIRED");

    const after = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(after.expiredReconciledAt).not.toBeNull();

    await requestSiteValidation(ownerId, orgId, siteId);
    const renewed = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(renewed.authorizationStatus).toBe(AUTH_STATUS.PENDING_REVIEW);
    expect(renewed.expiredReconciledAt).toBeNull();
    expect(isPendingExpired(renewed)).toBe(false);
  });

  it("concorrência: alteração de escopo invalida pending", async () => {
    await updateSite(ownerId, orgId, siteId, {
      name: "Site Auth",
      address: `auth-new-${suffix}.example.com`,
      authorizationDeclared: true,
      authorizationScope: "Escopo alterado concorrente",
    });
    const site = await prisma.site.findUniqueOrThrow({ where: { id: siteId } });
    expect(site.authorizationStatus).toBe(AUTH_STATUS.DECLARED);
    await expect(
      decideSiteValidation(
        reviewerId,
        orgId,
        siteId,
        "APPROVE",
        "obsoleto",
        "SYNTH-OLD",
      ),
    ).rejects.toThrow("AUTH_NOT_PENDING");
  });

  it("org B não lista/acessa site da org A", async () => {
    await expect(
      requestSiteValidation(outsiderId, orgB, siteId),
    ).rejects.toThrow();
  });
});
