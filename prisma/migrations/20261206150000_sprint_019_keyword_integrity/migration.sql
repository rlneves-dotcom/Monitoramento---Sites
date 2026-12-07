-- SPRINT-019: integridade por palavra-chave com fixtures locais
CREATE TABLE "SiteKeywordExpectation" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "expectedKeyword" TEXT NOT NULL,
    "updatedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteKeywordExpectation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SiteKeywordExpectation_siteId_key" ON "SiteKeywordExpectation"("siteId");
CREATE INDEX "SiteKeywordExpectation_organizationId_idx" ON "SiteKeywordExpectation"("organizationId");
ALTER TABLE "SiteKeywordExpectation" ADD CONSTRAINT "SiteKeywordExpectation_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "LocalContentFixture" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "fixtureKey" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "availability" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LocalContentFixture_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LocalContentFixture_siteId_fixtureKey_key" ON "LocalContentFixture"("siteId", "fixtureKey");
CREATE INDEX "LocalContentFixture_organizationId_siteId_idx" ON "LocalContentFixture"("organizationId", "siteId");
ALTER TABLE "LocalContentFixture" ADD CONSTRAINT "LocalContentFixture_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "KeywordIntegrityResult" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "fixtureId" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "evaluatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KeywordIntegrityResult_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "KeywordIntegrityResult_siteId_evaluatedAt_idx" ON "KeywordIntegrityResult"("siteId", "evaluatedAt");
CREATE INDEX "KeywordIntegrityResult_organizationId_evaluatedAt_idx" ON "KeywordIntegrityResult"("organizationId", "evaluatedAt");
ALTER TABLE "KeywordIntegrityResult" ADD CONSTRAINT "KeywordIntegrityResult_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
