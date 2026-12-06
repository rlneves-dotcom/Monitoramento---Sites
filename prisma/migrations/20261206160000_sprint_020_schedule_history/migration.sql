-- AlterTable
ALTER TABLE "LocalProbeSchedule" ADD COLUMN "enabledAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "LocalScheduleTaskSignal" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "expectedAt" TIMESTAMP(3) NOT NULL,
    "observedAt" TIMESTAMP(3),
    "result" TEXT NOT NULL,
    "periodMs" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'SYNTHETIC',
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LocalScheduleTaskSignal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LocalScheduleTaskSignal_organizationId_siteId_taskId_recordedAt_idx" ON "LocalScheduleTaskSignal"("organizationId", "siteId", "taskId", "recordedAt");

-- CreateIndex
CREATE INDEX "LocalScheduleTaskSignal_siteId_recordedAt_idx" ON "LocalScheduleTaskSignal"("siteId", "recordedAt");

-- AddForeignKey
ALTER TABLE "LocalScheduleTaskSignal" ADD CONSTRAINT "LocalScheduleTaskSignal_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
