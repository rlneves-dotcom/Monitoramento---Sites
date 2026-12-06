-- CreateTable
CREATE TABLE "IncidentManualNote" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IncidentManualNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IncidentManualNote_organizationId_siteId_incidentId_createdAt_idx" ON "IncidentManualNote"("organizationId", "siteId", "incidentId", "createdAt");

-- CreateIndex
CREATE INDEX "IncidentManualNote_incidentId_createdAt_idx" ON "IncidentManualNote"("incidentId", "createdAt");

-- AddForeignKey
ALTER TABLE "IncidentManualNote" ADD CONSTRAINT "IncidentManualNote_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentManualNote" ADD CONSTRAINT "IncidentManualNote_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "SiteIncident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
