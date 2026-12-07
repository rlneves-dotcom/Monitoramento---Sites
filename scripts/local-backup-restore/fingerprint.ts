import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { PrismaClient } from "@prisma/client";
import {
  BACKUP_SEED_ORG_A,
  BACKUP_SEED_ORG_B,
  type BackupFingerprint,
} from "../../src/lib/local-backup-restore";

const prisma = new PrismaClient();

async function buildFingerprint(): Promise<BackupFingerprint> {
  const names = [BACKUP_SEED_ORG_A, BACKUP_SEED_ORG_B];
  const orgs = await prisma.organization.findMany({
    where: { name: { in: names } },
    include: {
      sites: { select: { hostnameNormalized: true } },
      memberships: { include: { user: { select: { email: true } } } },
    },
  });

  const [organizations, users, sites, memberships] = await Promise.all([
    prisma.organization.count(),
    prisma.user.count(),
    prisma.site.count(),
    prisma.membership.count(),
  ]);

  return {
    version: 1,
    capturedAt: new Date().toISOString(),
    totals: { organizations, users, sites, memberships },
    orgs: orgs.map((o) => ({
      name: o.name,
      siteCount: o.sites.length,
      membershipCount: o.memberships.length,
      siteHostnames: o.sites.map((s) => s.hostnameNormalized).sort(),
      memberEmails: o.memberships.map((m) => m.user.email).sort(),
    })),
  };
}

async function main() {
  const out = process.argv[2];
  if (!out) {
    console.error("Uso: tsx fingerprint.ts <caminho-expected.json>");
    process.exit(2);
  }
  const fp = await buildFingerprint();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(fp, null, 2), "utf8");
  console.log(JSON.stringify({ ok: true, out, orgs: fp.orgs.length }));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
