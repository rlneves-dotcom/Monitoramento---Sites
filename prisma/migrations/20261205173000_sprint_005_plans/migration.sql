-- CreateTable
CREATE TABLE "PlanChangeEvent" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "fromPlanCode" TEXT,
    "toPlanCode" TEXT,
    "fromMaxSites" INTEGER,
    "toMaxSites" INTEGER,
    "fromMaxInvestigations" INTEGER,
    "toMaxInvestigations" INTEGER,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlanChangeEvent_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Organization" ADD COLUMN "planCode" TEXT NOT NULL DEFAULT 'DEVELOPER';
ALTER TABLE "Organization" ADD COLUMN "maxInvestigationsPerMonth" INTEGER NOT NULL DEFAULT 10;
ALTER TABLE "Organization" ADD COLUMN "planLegacyCustom" BOOLEAN NOT NULL DEFAULT false;

-- Migração de dados: maxSites=3 → Developer; demais → CUSTOM_LEGACY preservando limite
UPDATE "Organization"
SET
  "planCode" = 'DEVELOPER',
  "maxInvestigationsPerMonth" = 10,
  "planLegacyCustom" = false
WHERE "maxSites" = 3;

UPDATE "Organization"
SET
  "planCode" = 'CUSTOM_LEGACY',
  "planLegacyCustom" = true
WHERE "maxSites" <> 3;

-- CreateIndex
CREATE INDEX "PlanChangeEvent_organizationId_createdAt_idx" ON "PlanChangeEvent"("organizationId", "createdAt");

-- AddForeignKey
ALTER TABLE "PlanChangeEvent" ADD CONSTRAINT "PlanChangeEvent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PlanChangeEvent" ADD CONSTRAINT "PlanChangeEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
