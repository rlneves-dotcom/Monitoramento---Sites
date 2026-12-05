-- CreateTable
CREATE TABLE "SiteObservation" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "availabilityResult" TEXT NOT NULL,
    "durationMs" INTEGER,
    "source" TEXT NOT NULL DEFAULT 'SYNTHETIC',
    "classification" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteObservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteIncident" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "condition" TEXT NOT NULL DEFAULT 'AVAILABILITY_FAILURE',
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "startedAt" TIMESTAMP(3) NOT NULL,
    "confirmedAt" TIMESTAMP(3),
    "recoveredAt" TIMESTAMP(3),
    "uncertaintyNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteIncident_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SiteObservation_siteId_observedAt_idx" ON "SiteObservation"("siteId", "observedAt");
CREATE INDEX "SiteObservation_organizationId_observedAt_idx" ON "SiteObservation"("organizationId", "observedAt");
CREATE INDEX "SiteIncident_siteId_status_idx" ON "SiteIncident"("siteId", "status");
CREATE INDEX "SiteIncident_organizationId_startedAt_idx" ON "SiteIncident"("organizationId", "startedAt");

-- AddForeignKey
ALTER TABLE "SiteObservation" ADD CONSTRAINT "SiteObservation_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SiteIncident" ADD CONSTRAINT "SiteIncident_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
