-- CreateTable
CREATE TABLE "AppLogImportBatch" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "recordCount" INTEGER NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdByUserId" TEXT,
    "removedAt" TIMESTAMP(3),
    "removedByUserId" TEXT,
    "contentPurgedAt" TIMESTAMP(3),
    "metadataExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppLogImportBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppLogImportRecord" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "lineNumber" INTEGER NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "level" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AppLogImportRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AppLogImportBatch_organizationId_siteId_removedAt_importedAt_idx" ON "AppLogImportBatch"("organizationId", "siteId", "removedAt", "importedAt");

-- CreateIndex
CREATE INDEX "AppLogImportBatch_siteId_importedAt_idx" ON "AppLogImportBatch"("siteId", "importedAt");

-- CreateIndex
CREATE INDEX "AppLogImportBatch_contentPurgedAt_metadataExpiresAt_idx" ON "AppLogImportBatch"("contentPurgedAt", "metadataExpiresAt");

-- CreateIndex
CREATE INDEX "AppLogImportRecord_batchId_lineNumber_idx" ON "AppLogImportRecord"("batchId", "lineNumber");

-- CreateIndex
CREATE INDEX "AppLogImportRecord_organizationId_siteId_occurredAt_idx" ON "AppLogImportRecord"("organizationId", "siteId", "occurredAt");

-- AddForeignKey
ALTER TABLE "AppLogImportBatch" ADD CONSTRAINT "AppLogImportBatch_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppLogImportRecord" ADD CONSTRAINT "AppLogImportRecord_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "AppLogImportBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppLogImportRecord" ADD CONSTRAINT "AppLogImportRecord_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
