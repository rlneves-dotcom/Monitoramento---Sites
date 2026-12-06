-- CreateTable
CREATE TABLE "SiteVersionDeployContext" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "versionLabel" TEXT NOT NULL,
    "notes" TEXT,
    "source" TEXT NOT NULL DEFAULT 'Manual',
    "deployedAt" TIMESTAMP(3) NOT NULL,
    "deployedAtTimezone" TEXT NOT NULL,
    "createdByUserId" TEXT,
    "removedAt" TIMESTAMP(3),
    "removedByUserId" TEXT,
    "contentPurgedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteVersionDeployContext_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SiteVersionDeployContext_organizationId_siteId_removedAt_deployedAt_idx" ON "SiteVersionDeployContext"("organizationId", "siteId", "removedAt", "deployedAt");

-- CreateIndex
CREATE INDEX "SiteVersionDeployContext_siteId_deployedAt_idx" ON "SiteVersionDeployContext"("siteId", "deployedAt");

-- AddForeignKey
ALTER TABLE "SiteVersionDeployContext" ADD CONSTRAINT "SiteVersionDeployContext_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
