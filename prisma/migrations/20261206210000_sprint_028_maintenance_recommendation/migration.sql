-- CreateTable
CREATE TABLE "MaintenanceRecommendation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "proposedAction" TEXT NOT NULL,
    "signalSource" TEXT NOT NULL,
    "signalReference" TEXT NOT NULL,
    "signalObservedAt" TIMESTAMP(3) NOT NULL,
    "signalJustification" TEXT NOT NULL,
    "confidence" TEXT NOT NULL,
    "confidenceJustification" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "impactScope" TEXT NOT NULL,
    "impactJustification" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RASCUNHO',
    "reviewNote" TEXT,
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "followUpLog" TEXT NOT NULL DEFAULT '[]',
    "outcomeNote" TEXT,
    "createdByUserId" TEXT NOT NULL,
    "updatedByUserId" TEXT,
    "removedAt" TIMESTAMP(3),
    "removedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaintenanceRecommendation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MaintenanceRecommendation_siteId_removedAt_createdAt_idx" ON "MaintenanceRecommendation"("siteId", "removedAt", "createdAt");

-- CreateIndex
CREATE INDEX "MaintenanceRecommendation_organizationId_siteId_status_idx" ON "MaintenanceRecommendation"("organizationId", "siteId", "status");

-- CreateIndex
CREATE INDEX "MaintenanceRecommendation_incidentId_removedAt_idx" ON "MaintenanceRecommendation"("incidentId", "removedAt");

-- AddForeignKey
ALTER TABLE "MaintenanceRecommendation" ADD CONSTRAINT "MaintenanceRecommendation_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceRecommendation" ADD CONSTRAINT "MaintenanceRecommendation_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "SiteIncident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
