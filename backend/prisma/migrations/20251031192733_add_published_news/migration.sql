-- CreateEnum
CREATE TYPE "NewsContentType" AS ENUM ('URL', 'HTML', 'HYBRID');

-- CreateTable
CREATE TABLE "published_news" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "contentType" "NewsContentType" NOT NULL,
    "sourceUrl" TEXT,
    "htmlContent" TEXT,
    "thumbnail" TEXT,
    "excerpt" TEXT,
    "category" TEXT,
    "tags" TEXT[],
    "relatedSymbols" TEXT[],
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "showInDashboard" BOOLEAN NOT NULL DEFAULT true,
    "showInNewsPage" BOOLEAN NOT NULL DEFAULT true,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT,
    "publishedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "published_news_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "published_news_isPublished_priority_idx" ON "published_news"("isPublished", "priority");

-- CreateIndex
CREATE INDEX "published_news_publishedAt_idx" ON "published_news"("publishedAt");

-- CreateIndex
CREATE INDEX "published_news_isPinned_idx" ON "published_news"("isPinned");

-- CreateIndex
CREATE INDEX "published_news_category_idx" ON "published_news"("category");
