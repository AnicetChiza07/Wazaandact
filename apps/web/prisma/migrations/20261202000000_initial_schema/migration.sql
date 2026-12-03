-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ContentLocale" AS ENUM ('fr', 'en');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED');

-- CreateEnum
CREATE TYPE "MessageStatus" AS ENUM ('NEW', 'READ', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MediaKind" AS ENUM ('IMAGE', 'PDF', 'DOCUMENT');

-- CreateEnum
CREATE TYPE "MediaProvider" AS ENUM ('UPLOADTHING');

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "role" TEXT NOT NULL DEFAULT 'editor',
    "banned" BOOLEAN NOT NULL DEFAULT false,
    "banReason" TEXT,
    "banExpires" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "impersonatedBy" TEXT,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_limit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "lastRequest" BIGINT NOT NULL,

    CONSTRAINT "rate_limit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_asset" (
    "id" TEXT NOT NULL,
    "provider" "MediaProvider" NOT NULL DEFAULT 'UPLOADTHING',
    "kind" "MediaKind" NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article_category" (
    "id" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "article_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article_category_translation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "article_category_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT,
    "coverMediaId" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "readMinutes" INTEGER,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article_translation" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "excerpt" TEXT,
    "contentJson" JSONB,
    "seoTitle" TEXT,
    "seoDescription" TEXT,

    CONSTRAINT "article_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_category" (
    "id" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_category_translation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "job_category_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT,
    "pdfMediaId" TEXT,
    "status" "JobStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "deadline" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_translation" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT,
    "location" TEXT,
    "contractType" TEXT,
    "contentJson" JSONB,

    CONSTRAINT "job_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report_category" (
    "id" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "report_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report_category_translation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "report_category_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT,
    "pdfMediaId" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report_translation" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT,
    "contentJson" JSONB,

    CONSTRAINT "report_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner_category" (
    "id" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner_category_translation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "partner_category_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT,
    "logoMediaId" TEXT,
    "websiteUrl" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner_translation" (
    "id" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "partner_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievement_category" (
    "id" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "achievement_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievement_category_translation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "achievement_category_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievement" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT,
    "imageMediaId" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "achievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievement_translation" (
    "id" TEXT NOT NULL,
    "achievementId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "title" TEXT NOT NULL,
    "location" TEXT,
    "description" TEXT,

    CONSTRAINT "achievement_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonial_category" (
    "id" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "testimonial_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonial_category_translation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "testimonial_category_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonial" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT,
    "portraitMediaId" TEXT,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "testimonial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonial_translation" (
    "id" TEXT NOT NULL,
    "testimonialId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "quote" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT,

    CONSTRAINT "testimonial_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gallery_category" (
    "id" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gallery_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gallery_category_translation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "gallery_category_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gallery_item" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT,
    "mediaAssetId" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gallery_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gallery_item_translation" (
    "id" TEXT NOT NULL,
    "galleryItemId" TEXT NOT NULL,
    "locale" "ContentLocale" NOT NULL,
    "title" TEXT,
    "altText" TEXT,
    "description" TEXT,

    CONSTRAINT "gallery_item_translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_message" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "MessageStatus" NOT NULL DEFAULT 'NEW',
    "readAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contact_message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "changes" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE INDEX "user_role_idx" ON "user"("role");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "session_expiresAt_idx" ON "session"("expiresAt");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE INDEX "verification_expiresAt_idx" ON "verification"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "rate_limit_key_key" ON "rate_limit"("key");

-- CreateIndex
CREATE UNIQUE INDEX "media_asset_fileKey_key" ON "media_asset"("fileKey");

-- CreateIndex
CREATE INDEX "media_asset_kind_createdAt_idx" ON "media_asset"("kind", "createdAt");

-- CreateIndex
CREATE INDEX "media_asset_uploadedById_idx" ON "media_asset"("uploadedById");

-- CreateIndex
CREATE INDEX "article_category_sortOrder_idx" ON "article_category"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "article_category_translation_categoryId_locale_key" ON "article_category_translation"("categoryId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "article_category_translation_locale_slug_key" ON "article_category_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "article_status_publishedAt_idx" ON "article"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "article_categoryId_status_idx" ON "article"("categoryId", "status");

-- CreateIndex
CREATE INDEX "article_featured_status_idx" ON "article"("featured", "status");

-- CreateIndex
CREATE UNIQUE INDEX "article_translation_articleId_locale_key" ON "article_translation"("articleId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "article_translation_locale_slug_key" ON "article_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "job_category_sortOrder_idx" ON "job_category"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "job_category_translation_categoryId_locale_key" ON "job_category_translation"("categoryId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "job_category_translation_locale_slug_key" ON "job_category_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "job_status_publishedAt_idx" ON "job"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "job_categoryId_status_idx" ON "job"("categoryId", "status");

-- CreateIndex
CREATE INDEX "job_deadline_idx" ON "job"("deadline");

-- CreateIndex
CREATE UNIQUE INDEX "job_translation_jobId_locale_key" ON "job_translation"("jobId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "job_translation_locale_slug_key" ON "job_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "report_category_sortOrder_idx" ON "report_category"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "report_category_translation_categoryId_locale_key" ON "report_category_translation"("categoryId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "report_category_translation_locale_slug_key" ON "report_category_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "report_status_publishedAt_idx" ON "report"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "report_categoryId_status_idx" ON "report"("categoryId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "report_translation_reportId_locale_key" ON "report_translation"("reportId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "report_translation_locale_slug_key" ON "report_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "partner_category_sortOrder_idx" ON "partner_category"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "partner_category_translation_categoryId_locale_key" ON "partner_category_translation"("categoryId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "partner_category_translation_locale_slug_key" ON "partner_category_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "partner_status_sortOrder_idx" ON "partner"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "partner_categoryId_status_idx" ON "partner"("categoryId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "partner_translation_partnerId_locale_key" ON "partner_translation"("partnerId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "partner_translation_locale_slug_key" ON "partner_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "achievement_category_sortOrder_idx" ON "achievement_category"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "achievement_category_translation_categoryId_locale_key" ON "achievement_category_translation"("categoryId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "achievement_category_translation_locale_slug_key" ON "achievement_category_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "achievement_status_sortOrder_idx" ON "achievement"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "achievement_categoryId_status_idx" ON "achievement"("categoryId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "achievement_translation_achievementId_locale_key" ON "achievement_translation"("achievementId", "locale");

-- CreateIndex
CREATE INDEX "testimonial_category_sortOrder_idx" ON "testimonial_category"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "testimonial_category_translation_categoryId_locale_key" ON "testimonial_category_translation"("categoryId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "testimonial_category_translation_locale_slug_key" ON "testimonial_category_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "testimonial_status_sortOrder_idx" ON "testimonial"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "testimonial_categoryId_status_idx" ON "testimonial"("categoryId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "testimonial_translation_testimonialId_locale_key" ON "testimonial_translation"("testimonialId", "locale");

-- CreateIndex
CREATE INDEX "gallery_category_sortOrder_idx" ON "gallery_category"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "gallery_category_translation_categoryId_locale_key" ON "gallery_category_translation"("categoryId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "gallery_category_translation_locale_slug_key" ON "gallery_category_translation"("locale", "slug");

-- CreateIndex
CREATE INDEX "gallery_item_status_sortOrder_idx" ON "gallery_item"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "gallery_item_categoryId_status_idx" ON "gallery_item"("categoryId", "status");

-- CreateIndex
CREATE INDEX "gallery_item_mediaAssetId_idx" ON "gallery_item"("mediaAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "gallery_item_translation_galleryItemId_locale_key" ON "gallery_item_translation"("galleryItemId", "locale");

-- CreateIndex
CREATE INDEX "contact_message_status_createdAt_idx" ON "contact_message"("status", "createdAt");

-- CreateIndex
CREATE INDEX "contact_message_email_idx" ON "contact_message"("email");

-- CreateIndex
CREATE INDEX "audit_log_actorId_createdAt_idx" ON "audit_log"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_log_entityType_entityId_idx" ON "audit_log"("entityType", "entityId");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_asset" ADD CONSTRAINT "media_asset_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_category_translation" ADD CONSTRAINT "article_category_translation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "article_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article" ADD CONSTRAINT "article_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "article_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article" ADD CONSTRAINT "article_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_translation" ADD CONSTRAINT "article_translation_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "article"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_category_translation" ADD CONSTRAINT "job_category_translation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "job_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job" ADD CONSTRAINT "job_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "job_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job" ADD CONSTRAINT "job_pdfMediaId_fkey" FOREIGN KEY ("pdfMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_translation" ADD CONSTRAINT "job_translation_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_category_translation" ADD CONSTRAINT "report_category_translation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "report_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report" ADD CONSTRAINT "report_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "report_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report" ADD CONSTRAINT "report_pdfMediaId_fkey" FOREIGN KEY ("pdfMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_translation" ADD CONSTRAINT "report_translation_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partner_category_translation" ADD CONSTRAINT "partner_category_translation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "partner_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partner" ADD CONSTRAINT "partner_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "partner_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partner" ADD CONSTRAINT "partner_logoMediaId_fkey" FOREIGN KEY ("logoMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partner_translation" ADD CONSTRAINT "partner_translation_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partner"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievement_category_translation" ADD CONSTRAINT "achievement_category_translation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "achievement_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievement" ADD CONSTRAINT "achievement_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "achievement_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievement" ADD CONSTRAINT "achievement_imageMediaId_fkey" FOREIGN KEY ("imageMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievement_translation" ADD CONSTRAINT "achievement_translation_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "testimonial_category_translation" ADD CONSTRAINT "testimonial_category_translation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "testimonial_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "testimonial" ADD CONSTRAINT "testimonial_portraitMediaId_fkey" FOREIGN KEY ("portraitMediaId") REFERENCES "media_asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "testimonial" ADD CONSTRAINT "testimonial_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "testimonial_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "testimonial_translation" ADD CONSTRAINT "testimonial_translation_testimonialId_fkey" FOREIGN KEY ("testimonialId") REFERENCES "testimonial"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_category_translation" ADD CONSTRAINT "gallery_category_translation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "gallery_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_item" ADD CONSTRAINT "gallery_item_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "gallery_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_item" ADD CONSTRAINT "gallery_item_mediaAssetId_fkey" FOREIGN KEY ("mediaAssetId") REFERENCES "media_asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_item_translation" ADD CONSTRAINT "gallery_item_translation_galleryItemId_fkey" FOREIGN KEY ("galleryItemId") REFERENCES "gallery_item"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
