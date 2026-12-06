-- SPRINT-036: janela de 60 min + agrupamento (sem unique vitalício em InternalAlert)

ALTER TABLE "InternalAlert" ADD COLUMN IF NOT EXISTS "groupedCount" INTEGER NOT NULL DEFAULT 1;

DROP INDEX IF EXISTS "InternalAlert_userId_dedupeKey_key";
CREATE INDEX IF NOT EXISTS "InternalAlert_userId_dedupeKey_createdAt_idx"
  ON "InternalAlert"("userId", "dedupeKey", "createdAt");

ALTER TABLE "AlertEmission" ADD COLUMN IF NOT EXISTS "windowStartedAt" TIMESTAMP(3);
UPDATE "AlertEmission" SET "windowStartedAt" = "createdAt" WHERE "windowStartedAt" IS NULL;
ALTER TABLE "AlertEmission" ALTER COLUMN "windowStartedAt" SET NOT NULL;
ALTER TABLE "AlertEmission" ALTER COLUMN "windowStartedAt" SET DEFAULT CURRENT_TIMESTAMP;
