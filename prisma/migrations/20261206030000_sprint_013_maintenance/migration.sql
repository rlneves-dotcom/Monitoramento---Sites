-- SPRINT-013: janelas de manutenção + flag em observação
ALTER TABLE "SiteObservation" ADD COLUMN "inMaintenance" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "MaintenanceWindow" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "updatedByUserId" TEXT,
    "canceledAt" TIMESTAMP(3),
    "canceledByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaintenanceWindow_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MaintenanceWindow_siteId_startsAt_endsAt_idx" ON "MaintenanceWindow"("siteId", "startsAt", "endsAt");
CREATE INDEX "MaintenanceWindow_organizationId_startsAt_idx" ON "MaintenanceWindow"("organizationId", "startsAt");

ALTER TABLE "MaintenanceWindow" ADD CONSTRAINT "MaintenanceWindow_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
