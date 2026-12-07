-- SPRINT-018: agendamento de probe local
CREATE TABLE "LocalProbeSchedule" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PAUSED',
    "lastObservedAt" TIMESTAMP(3),
    "nextDueAt" TIMESTAMP(3),
    "lastErrorCode" TEXT,
    "updatedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LocalProbeSchedule_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LocalProbeSchedule_siteId_key" ON "LocalProbeSchedule"("siteId");
CREATE INDEX "LocalProbeSchedule_organizationId_status_nextDueAt_idx" ON "LocalProbeSchedule"("organizationId", "status", "nextDueAt");

ALTER TABLE "LocalProbeSchedule" ADD CONSTRAINT "LocalProbeSchedule_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
