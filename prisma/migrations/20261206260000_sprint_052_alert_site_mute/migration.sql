-- AlterTable
ALTER TABLE "AlertPreferenceChange" ADD COLUMN "siteId" TEXT;

-- CreateTable
CREATE TABLE "AlertSiteMute" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AlertSiteMute_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AlertSiteMute_organizationId_siteId_idx" ON "AlertSiteMute"("organizationId", "siteId");

-- CreateIndex
CREATE UNIQUE INDEX "AlertSiteMute_organizationId_userId_siteId_key" ON "AlertSiteMute"("organizationId", "userId", "siteId");

-- AddForeignKey
ALTER TABLE "AlertSiteMute" ADD CONSTRAINT "AlertSiteMute_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlertSiteMute" ADD CONSTRAINT "AlertSiteMute_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlertSiteMute" ADD CONSTRAINT "AlertSiteMute_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
