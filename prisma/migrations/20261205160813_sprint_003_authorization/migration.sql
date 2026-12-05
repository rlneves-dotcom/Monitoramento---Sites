-- AlterTable
ALTER TABLE "Site" ADD COLUMN     "authorizationStatus" TEXT NOT NULL DEFAULT 'DECLARED',
ADD COLUMN     "decidedAt" TIMESTAMP(3),
ADD COLUMN     "decidedByUserId" TEXT,
ADD COLUMN     "decisionNote" TEXT,
ADD COLUMN     "evidenceRef" TEXT,
ADD COLUMN     "expiredReconciledAt" TIMESTAMP(3),
ADD COLUMN     "requestedAt" TIMESTAMP(3),
ADD COLUMN     "requestedByUserId" TEXT,
ADD COLUMN     "revokedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "AuthorizationEvent" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "note" TEXT,
    "evidenceRef" TEXT,
    "fromStatus" TEXT,
    "toStatus" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthorizationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuthorizationEvent_siteId_createdAt_idx" ON "AuthorizationEvent"("siteId", "createdAt");

-- CreateIndex
CREATE INDEX "AuthorizationEvent_organizationId_createdAt_idx" ON "AuthorizationEvent"("organizationId", "createdAt");

-- CreateIndex
CREATE INDEX "Site_organizationId_authorizationStatus_idx" ON "Site"("organizationId", "authorizationStatus");

-- AddForeignKey
ALTER TABLE "Site" ADD CONSTRAINT "Site_requestedByUserId_fkey" FOREIGN KEY ("requestedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Site" ADD CONSTRAINT "Site_decidedByUserId_fkey" FOREIGN KEY ("decidedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthorizationEvent" ADD CONSTRAINT "AuthorizationEvent_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthorizationEvent" ADD CONSTRAINT "AuthorizationEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
