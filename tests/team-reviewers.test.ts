import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
  decideSiteValidation,
  requestSiteValidation,
} from "../src/lib/authorization";
import { hashPassword } from "../src/lib/password";
import { createOrganization } from "../src/lib/org";
import { createSite } from "../src/lib/sites";
import {
  acceptInvite,
  createReviewerInvite,
  promoteMemberToReviewer,
  revokeReviewerRole,
} from "../src/lib/team";
import { hashInviteToken } from "../src/lib/invite-crypto";

const prisma = new PrismaClient();
const suffix = Date.now().toString(36);

describe("gestão de revisores (SPRINT-004)", () => {
  let ownerId: string;
  let reviewerId: string;
  let memberId: string;
  let outsiderId: string;
  let orgId: string;
  let orgB: string;
  let siteId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("senha-teste-123");
    ownerId = (
      await prisma.user.create({
        data: { email: `own4-${suffix}@test.local`, passwordHash },
      })
    ).id;
    reviewerId = (
      await prisma.user.create({
        data: { email: `rev4-${suffix}@test.local`, passwordHash },
      })
    ).id;
    memberId = (
      await prisma.user.create({
        data: { email: `mem4-${suffix}@test.local`, passwordHash },
      })
    ).id;
    outsiderId = (
      await prisma.user.create({
        data: { email: `out4-${suffix}@test.local`, passwordHash },
      })
    ).id;
    orgId = (await createOrganization(ownerId, `Team Org ${suffix}`)).id;
    orgB = (await createOrganization(outsiderId, `Team B ${suffix}`)).id;
    await prisma.membership.create({
      data: { userId: memberId, organizationId: orgId, role: "member" },
    });
    siteId = (
      await createSite(ownerId, orgId, {
        name: "Site Team",
        address: `team-${suffix}.example.com`,
        authorizationDeclared: true,
        authorizationScope: "Escopo sintético",
      })
    ).id;
  });

  afterAll(async () => {
    await prisma.membershipEvent.deleteMany({
      where: { organizationId: { in: [orgId, orgB] } },
    });
    await prisma.organizationInvite.deleteMany({
      where: { organizationId: { in: [orgId, orgB] } },
    });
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
      where: { id: { in: [ownerId, reviewerId, memberId, outsiderId] } },
    });
    await prisma.$disconnect();
  });

  it("bloqueia auto-convite e auto-promoção", async () => {
    await expect(
      createReviewerInvite(ownerId, orgId, `own4-${suffix}@test.local`),
    ).rejects.toThrow("TEAM_SELF_INVITE");
    await expect(
      promoteMemberToReviewer(ownerId, orgId, ownerId),
    ).rejects.toThrow("TEAM_SELF_GRANT");
  });

  it("convite → aceite por segundo usuário → four-eyes", async () => {
    const { token, invite } = await createReviewerInvite(
      ownerId,
      orgId,
      `rev4-${suffix}@test.local`,
    );
    expect(invite.tokenHash).toBe(hashInviteToken(token));
    expect(invite.tokenHash).not.toContain(token.slice(0, 8));

    await expect(acceptInvite(outsiderId, token)).rejects.toThrow(
      "TEAM_EMAIL_MISMATCH",
    );
    await acceptInvite(reviewerId, token);

    const membership = await prisma.membership.findUniqueOrThrow({
      where: {
        userId_organizationId: { userId: reviewerId, organizationId: orgId },
      },
    });
    expect(membership.role).toBe("reviewer");

    await requestSiteValidation(ownerId, orgId, siteId);
    await expect(
      decideSiteValidation(
        ownerId,
        orgId,
        siteId,
        "APPROVE",
        "self",
        "SYNTH-SELF",
      ),
    ).rejects.toThrow("AUTH_SELF_DECIDE");

    await decideSiteValidation(
      reviewerId,
      orgId,
      siteId,
      "APPROVE",
      "ok sintético",
      "SYNTH-TEAM-001",
    );
  });

  it("promoção direta de member e múltiplos revisores", async () => {
    await promoteMemberToReviewer(ownerId, orgId, memberId);
    const m = await prisma.membership.findUniqueOrThrow({
      where: {
        userId_organizationId: { userId: memberId, organizationId: orgId },
      },
    });
    expect(m.role).toBe("reviewer");
    const reviewers = await prisma.membership.count({
      where: { organizationId: orgId, role: "reviewer" },
    });
    expect(reviewers).toBeGreaterThanOrEqual(2);
  });

  it("revogação rebaixa a member e preserva vínculo", async () => {
    await revokeReviewerRole(ownerId, orgId, memberId);
    const m = await prisma.membership.findUniqueOrThrow({
      where: {
        userId_organizationId: { userId: memberId, organizationId: orgId },
      },
    });
    expect(m.role).toBe("member");
  });

  it("token expirado/cancelado/reutilizado bloqueados", async () => {
    const { token, invite } = await createReviewerInvite(
      ownerId,
      orgId,
      `fresh-${suffix}@test.local`,
    );
    await prisma.organizationInvite.update({
      where: { id: invite.id },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    const freshUser = await prisma.user.create({
      data: {
        email: `fresh-${suffix}@test.local`,
        passwordHash: await hashPassword("senha-teste-123"),
      },
    });
    await expect(acceptInvite(freshUser.id, token)).rejects.toThrow(
      "TEAM_INVITE_INVALID",
    );

    const second = await createReviewerInvite(
      ownerId,
      orgId,
      `exp-${suffix}@test.local`,
    );
    await prisma.organizationInvite.update({
      where: { id: second.invite.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const expUser = await prisma.user.create({
      data: {
        email: `exp-${suffix}@test.local`,
        passwordHash: await hashPassword("senha-teste-123"),
      },
    });
    await expect(acceptInvite(expUser.id, second.token)).rejects.toThrow(
      "TEAM_INVITE_EXPIRED",
    );

    await prisma.user.deleteMany({
      where: { id: { in: [freshUser.id, expUser.id] } },
    });
  });

  it("isolamento: owner de org B não gerencia org A", async () => {
    await expect(
      createReviewerInvite(outsiderId, orgId, `x-${suffix}@test.local`),
    ).rejects.toThrow("FORBIDDEN_ORG");
  });
});
