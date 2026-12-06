-- CreateTable
CREATE TABLE "PilotHumanVerdict" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "verdict" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PilotHumanVerdict_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PilotHumanVerdict_organizationId_siteId_createdAt_idx" ON "PilotHumanVerdict"("organizationId", "siteId", "createdAt");

-- AddForeignKey
ALTER TABLE "PilotHumanVerdict" ADD CONSTRAINT "PilotHumanVerdict_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
