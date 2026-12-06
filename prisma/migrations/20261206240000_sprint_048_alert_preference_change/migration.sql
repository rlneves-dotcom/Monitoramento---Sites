-- CreateTable
CREATE TABLE "AlertPreferenceChange" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "preferenceKey" TEXT NOT NULL,
    "previousValue" BOOLEAN NOT NULL,
    "newValue" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AlertPreferenceChange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AlertPreferenceChange_organizationId_userId_createdAt_idx" ON "AlertPreferenceChange"("organizationId", "userId", "createdAt");

-- AddForeignKey
ALTER TABLE "AlertPreferenceChange" ADD CONSTRAINT "AlertPreferenceChange_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlertPreferenceChange" ADD CONSTRAINT "AlertPreferenceChange_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
