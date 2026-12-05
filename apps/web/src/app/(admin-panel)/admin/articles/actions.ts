"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { generateSlug, calculateReadMinutes } from "@/lib/article-helpers";
import { Prisma, type ContentStatus, type ContentLocale } from "@/generated/prisma/client";
import { createAuditLog } from "@/lib/audit";

type ActionResult = { success: boolean; error?: string; message?: string };

type ArticleTranslationData = {
    locale: ContentLocale;
    title: string;
    excerpt?: string;
    contentJson?: Record<string, unknown> | null;
};

type CoverMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

type ArticleFormData = {
    categoryId: string | null;
    status: ContentStatus;
    featured: boolean;
    publishedAt: string | null;
    coverMedia: CoverMediaData;
    translations: ArticleTranslationData[];
};

function toPrismaJson(value: Record<string, unknown> | null | undefined) {
    return value ? (value as Prisma.InputJsonObject) : Prisma.JsonNull;
}

// ✅ Fonction améliorée : gère la préservation de l'image existante
async function getOrCreateMediaAsset(coverMedia: CoverMediaData, existingImageUrl?: string | null) {
    // Si aucune nouvelle image et pas d'image existante → pas d'image
    if (!coverMedia && !existingImageUrl) return null;

    // Si pas de nouvelle image mais une image existante → on garde l'existante
    if (!coverMedia && existingImageUrl) {
        const existing = await db.mediaAsset.findFirst({
            where: { url: existingImageUrl },
        });
        return existing?.id ?? null;
    }

    // Sinon on traite la nouvelle image
    if (!coverMedia) return null;

    const existing = await db.mediaAsset.findFirst({
        where: { url: coverMedia.url },
    });

    if (existing) return existing.id;

    const newAsset = await db.mediaAsset.create({
        data: {
            url: coverMedia.url,
            kind: "IMAGE",
            provider: "UPLOADTHING",
            fileName: coverMedia.fileName,
            fileKey: coverMedia.fileKey,
            mimeType: coverMedia.mimeType,
            sizeBytes: coverMedia.sizeBytes,
        },
    });

    return newAsset.id;
}

export async function listArticles(filter: string = "all") {
    const where = filter === "all" ? {} : { status: filter as ContentStatus };

    const articles = await db.article.findMany({
        where,
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        include: {
            category: { include: { translations: true } },
            translations: true,
            cover: true,
        },
    });

    return articles.map((article) => {
        const fr = article.translations.find((t) => t.locale === "fr");
        const en = article.translations.find((t) => t.locale === "en");
        const categoryFr = article.category?.translations.find((t) => t.locale === "fr");

        return {
            id: article.id,
            titleFr: fr?.title ?? "",
            titleEn: en?.title ?? "",
            slugFr: fr?.slug ?? "",
            slugEn: en?.slug ?? "",
            excerptFr: fr?.excerpt ?? "",
            excerptEn: en?.excerpt ?? "",
            contentJsonFr: fr?.contentJson as Record<string, unknown> | null,
            contentJsonEn: en?.contentJson as Record<string, unknown> | null,
            status: article.status,
            featured: article.featured,
            readMinutes: article.readMinutes,
            publishedAt: article.publishedAt,
            createdAt: article.createdAt,
            categoryId: article.categoryId,
            categoryName: categoryFr?.name ?? "—",
            coverUrl: article.cover?.url ?? null,
        };
    });
}

export async function listArticleCategories() {
    const categories = await db.articleCategory.findMany({
        orderBy: [{ sortOrder: "asc" }],
        include: { translations: true },
    });

    return categories.map((cat) => {
        const fr = cat.translations.find((t) => t.locale === "fr");
        return {
            id: cat.id,
            name: fr?.name ?? "—",
        };
    });
}

export async function createArticle(data: ArticleFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    const en = data.translations.find((t) => t.locale === "en");

    if (!fr?.title.trim()) {
        return { success: false, error: "Le titre en français est requis." };
    }

    const slugFr = generateSlug(fr.title);
    const slugEn = en?.title ? generateSlug(en.title) : slugFr;

    const contentJson = fr.contentJson || en?.contentJson;
    const readMinutes = calculateReadMinutes(contentJson);

    let publishedDate: Date | null = null;
    if (data.status === "PUBLISHED") {
        publishedDate = data.publishedAt ? new Date(data.publishedAt) : new Date();
    }

    const coverMediaId = await getOrCreateMediaAsset(data.coverMedia);

    let createdArticleId: string | null = null;

    try {
        const article = await db.article.create({
            data: {
                categoryId: data.categoryId,
                status: data.status,
                featured: data.featured,
                readMinutes,
                publishedAt: publishedDate,
                coverMediaId,
                translations: {
                    create: data.translations.map((t) => ({
                        locale: t.locale,
                        title: t.title.trim(),
                        slug: t.locale === "fr" ? slugFr : slugEn,
                        excerpt: t.excerpt?.trim() || null,
                        contentJson: toPrismaJson(t.contentJson),
                    })),
                },
            },
        });

        createdArticleId = article.id;

        // ✅ Log d'audit
        await createAuditLog({
            actorId,
            action: "create",
            entityType: "Article",
            entityId: article.id,
            changes: {
                title: fr.title,
                status: data.status,
            },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Un article avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/articles");
    return { success: true, message: "Article créé avec succès." };
}

export async function updateArticle(articleId: string, data: ArticleFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    const en = data.translations.find((t) => t.locale === "en");

    if (!fr?.title.trim()) {
        return { success: false, error: "Le titre en français est requis." };
    }

    const slugFr = generateSlug(fr.title);
    const slugEn = en?.title ? generateSlug(en.title) : slugFr;

    const contentJson = fr.contentJson || en?.contentJson;
    const readMinutes = calculateReadMinutes(contentJson);

    let publishedDate: Date | null = null;
    if (data.status === "PUBLISHED") {
        publishedDate = data.publishedAt ? new Date(data.publishedAt) : new Date();
    }

    const existingArticle = await db.article.findUnique({
        where: { id: articleId },
        select: { cover: { select: { url: true } } },
    });
    const coverMediaId = await getOrCreateMediaAsset(data.coverMedia, existingArticle?.cover?.url);

    try {
        await db.$transaction(async (tx) => {
            await tx.article.update({
                where: { id: articleId },
                data: {
                    categoryId: data.categoryId,
                    status: data.status,
                    featured: data.featured,
                    readMinutes,
                    publishedAt: publishedDate,
                    coverMediaId,
                },
            });

            for (const t of data.translations) {
                const slug = t.locale === "fr" ? slugFr : slugEn;
                const fields = {
                    title: t.title.trim(),
                    slug,
                    excerpt: t.excerpt?.trim() || null,
                    contentJson: toPrismaJson(t.contentJson),
                };

                await tx.articleTranslation.upsert({
                    where: { articleId_locale: { articleId, locale: t.locale } },
                    update: fields,
                    create: { articleId, locale: t.locale, ...fields },
                });
            }
        });

        // ✅ Log d'audit
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Article",
            entityId: articleId,
            changes: {
                title: fr.title,
                status: data.status,
            },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Un article avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/articles");
    return { success: true, message: "Article modifié avec succès." };
}

export async function deleteArticle(articleId: string, actorId?: string | null): Promise<ActionResult> {
    try {
        await db.article.delete({ where: { id: articleId } });

        // ✅ Log d'audit
        await createAuditLog({
            actorId,
            action: "delete",
            entityType: "Article",
            entityId: articleId,
        });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/articles");
    return { success: true, message: "Article supprimé avec succès." };
}

export async function toggleArticleStatus(articleId: string, newStatus: ContentStatus, actorId?: string | null): Promise<ActionResult> {
    try {
        const existing = await db.article.findUniqueOrThrow({
            where: { id: articleId },
            select: { publishedAt: true },
        });

        await db.article.update({
            where: { id: articleId },
            data: {
                status: newStatus,
                publishedAt: newStatus === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
            },
        });

        // ✅ Log d'audit
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Article",
            entityId: articleId,
            changes: {
                status: newStatus,
            },
        });
    } catch {
        return { success: false, error: "Erreur lors du changement de statut." };
    }

    revalidatePath("/admin/articles");
    return { success: true, message: newStatus === "PUBLISHED" ? "Article publié." : "Article remis en brouillon." };
}