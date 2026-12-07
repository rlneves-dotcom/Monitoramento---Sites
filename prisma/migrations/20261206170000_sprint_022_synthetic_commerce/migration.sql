-- CreateTable
CREATE TABLE "SyntheticCommerceJourney" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SyntheticCommerceJourney_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyntheticCommerceStep" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "stepOrder" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "expectedValue" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SyntheticCommerceStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyntheticCommerceStepResult" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "stepId" TEXT NOT NULL,
    "expected" TEXT NOT NULL,
    "observed" TEXT,
    "result" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "journeyResult" TEXT NOT NULL,
    "evaluatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SyntheticCommerceStepResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SyntheticCommerceJourney_organizationId_siteId_idx" ON "SyntheticCommerceJourney"("organizationId", "siteId");

-- CreateIndex
CREATE UNIQUE INDEX "SyntheticCommerceStep_journeyId_stepOrder_key" ON "SyntheticCommerceStep"("journeyId", "stepOrder");

-- CreateIndex
CREATE INDEX "SyntheticCommerceStep_organizationId_siteId_idx" ON "SyntheticCommerceStep"("organizationId", "siteId");

-- CreateIndex
CREATE INDEX "SyntheticCommerceStepResult_siteId_evaluatedAt_idx" ON "SyntheticCommerceStepResult"("siteId", "evaluatedAt");

-- CreateIndex
CREATE INDEX "SyntheticCommerceStepResult_organizationId_journeyId_evaluatedAt_idx" ON "SyntheticCommerceStepResult"("organizationId", "journeyId", "evaluatedAt");

-- AddForeignKey
ALTER TABLE "SyntheticCommerceJourney" ADD CONSTRAINT "SyntheticCommerceJourney_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyntheticCommerceStep" ADD CONSTRAINT "SyntheticCommerceStep_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "SyntheticCommerceJourney"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyntheticCommerceStep" ADD CONSTRAINT "SyntheticCommerceStep_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyntheticCommerceStepResult" ADD CONSTRAINT "SyntheticCommerceStepResult_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
