-- CreateTable
CREATE TABLE "InternalAlert" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "dedupeKey" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'SYNTHETIC',
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InternalAlert_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AlertPreference" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "notifyConfirmed" BOOLEAN NOT NULL DEFAULT true,
    "notifyRecovered" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AlertPreference_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AlertEmission" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dedupeKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AlertEmission_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "InternalAlert_userId_dedupeKey_key" ON "InternalAlert"("userId", "dedupeKey");
CREATE INDEX "InternalAlert_organizationId_userId_readAt_idx" ON "InternalAlert"("organizationId", "userId", "readAt");
CREATE INDEX "InternalAlert_userId_createdAt_idx" ON "InternalAlert"("userId", "createdAt");

CREATE UNIQUE INDEX "AlertPreference_organizationId_userId_key" ON "AlertPreference"("organizationId", "userId");

CREATE UNIQUE INDEX "AlertEmission_userId_dedupeKey_key" ON "AlertEmission"("userId", "dedupeKey");
CREATE INDEX "AlertEmission_organizationId_idx" ON "AlertEmission"("organizationId");

ALTER TABLE "InternalAlert" ADD CONSTRAINT "InternalAlert_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InternalAlert" ADD CONSTRAINT "InternalAlert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AlertPreference" ADD CONSTRAINT "AlertPreference_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AlertPreference" ADD CONSTRAINT "AlertPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AlertEmission" ADD CONSTRAINT "AlertEmission_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AlertEmission" ADD CONSTRAINT "AlertEmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
