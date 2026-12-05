-- CreateTable
CREATE TABLE "site_setting" (
    "id" TEXT NOT NULL,
    "siteName" TEXT NOT NULL DEFAULT 'Waza and Act',
    "siteDescription" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "address" TEXT,
    "socialMedia" JSONB,
    "logoMediaId" TEXT,
    "faviconMediaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_setting_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "site_setting" ADD CONSTRAINT "site_setting_logoMediaId_fkey" FOREIGN KEY ("logoMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_setting" ADD CONSTRAINT "site_setting_faviconMediaId_fkey" FOREIGN KEY ("faviconMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;
