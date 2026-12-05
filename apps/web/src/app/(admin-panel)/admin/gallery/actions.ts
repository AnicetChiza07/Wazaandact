"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/audit";
import { type ContentStatus, type ContentLocale } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

type GalleryItemTranslationData = {
    locale: ContentLocale;
    title?: string;
    altText?: string;
    description?: string;
};

type MediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
};

type GalleryItemFormData = {
    categoryId: string | null;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: string | null;
    media: MediaData;
    translations: GalleryItemTranslationData[];
};

async function getOrCreateMediaAsset(media: MediaData, existingUrl?: string | null) {
    if (!existingUrl) {
        // Création : on crée toujours un nouvel asset
        const existing = await db.mediaAsset.findFirst({ where: { url: media.url } });
        if (existing) return existing.id;

        const newAsset = await db.mediaAsset.create({
            data: {
                url: media.url,
                kind: "IMAGE",
                provider: "UPLOADTHING",
                fileName: media.fileName,
                fileKey: media.fileKey,
                mimeType: media.mimeType,
                sizeBytes: media.sizeBytes,
            },
        });
        return newAsset.id;
    }

    // Édition : si l'URL n'a pas changé, on garde l'asset existant
    if (media.url === existingUrl) {
        const existing = await db.mediaAsset.findFirst({ where: { url: existingUrl } });
        return existing?.id ?? null;
    }

    // Sinon on crée un nouvel asset
    const existing = await db.mediaAsset.findFirst({ where: { url: media.url } });
    if (existing) return existing.id;

    const newAsset = await db.mediaAsset.create({
        data: {
            url: media.url,
            kind: "IMAGE",
            provider: "UPLOADTHING",
            fileName: media.fileName,
            fileKey: media.fileKey,
            mimeType: media.mimeType,
            sizeBytes: media.sizeBytes,
        },
    });
    return newAsset.id;
}

export async function listGalleryItems(filter: string = "all", categoryId?: string | null) {
    const where: Record<string, unknown> = {};

    if (filter !== "all") {
        where.status = filter as ContentStatus;
    }
    if (categoryId) {
        where.categoryId = categoryId;
    }

    const items = await db.galleryItem.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        include: {
            category: { include: { translations: true } },
            translations: true,
            mediaAsset: true,
        },
    });

    return items.map((item) => {
        const fr = item.translations.find((t) => t.locale === "fr");
        const en = item.translations.find((t) => t.locale === "en");
        const categoryFr = item.category?.translations.find((t) => t.locale === "fr");

        return {
            id: item.id,
            titleFr: fr?.title ?? "",
            titleEn: en?.title ?? "",
            altTextFr: fr?.altText ?? "",
            altTextEn: en?.altText ?? "",
            descriptionFr: fr?.description ?? "",
            descriptionEn: en?.description ?? "",
            status: item.status,
            sortOrder: item.sortOrder,
            publishedAt: item.publishedAt,
            createdAt: item.createdAt,
            categoryId: item.categoryId,
            categoryName: categoryFr?.name ?? "—",
            mediaUrl: item.mediaAsset?.url ?? null,
            mediaAssetId: item.mediaAssetId,
        };
    });
}

export async function listGalleryCategories() {
    const categories = await db.galleryCategory.findMany({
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

export async function createGalleryItem(data: GalleryItemFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.media) {
        return { success: false, error: "Une image est requise." };
    }

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    const mediaAssetId = await getOrCreateMediaAsset(data.media);

    if (!mediaAssetId) {
        return { success: false, error: "Impossible de créer l'asset média." };
    }

    try {
        const item = await db.galleryItem.create({
            data: {
                categoryId: data.categoryId,
                status: data.status,
                sortOrder: data.sortOrder,
                publishedAt: publishedDate,
                mediaAssetId,
                translations: {
                    create: data.translations.map((t) => ({
                        locale: t.locale,
                        title: t.title?.trim() || null,
                        altText: t.altText?.trim() || null,
                        description: t.description?.trim() || null,
                    })),
                },
            },
        });

        // ✅ LOG D'AUDIT
        const firstTitle = data.translations.find((t) => t.title)?.title ?? "Sans titre";
        await createAuditLog({
            actorId,
            action: "create",
            entityType: "GalleryItem",
            entityId: item.id,
            changes: { title: firstTitle, status: data.status },
        });
    } catch (error: unknown) {
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/gallery");
    return { success: true, message: "Élément de galerie créé avec succès." };
}

export async function updateGalleryItem(itemId: string, data: GalleryItemFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.media) {
        return { success: false, error: "Une image est requise." };
    }

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    // Récupérer l'URL existante pour préserver l'image si elle n'a pas changé
    const existingItem = await db.galleryItem.findUnique({
        where: { id: itemId },
        select: { mediaAsset: { select: { url: true } } },
    });
    const existingUrl = existingItem?.mediaAsset?.url ?? null;

    const mediaAssetId = await getOrCreateMediaAsset(data.media, existingUrl);

    if (!mediaAssetId) {
        return { success: false, error: "Impossible de créer l'asset média." };
    }

    try {
        await db.$transaction(async (tx) => {
            await tx.galleryItem.update({
                where: { id: itemId },
                data: {
                    categoryId: data.categoryId,
                    status: data.status,
                    sortOrder: data.sortOrder,
                    publishedAt: publishedDate,
                    mediaAssetId,
                },
            });

            for (const t of data.translations) {
                const fields = {
                    title: t.title?.trim() || null,
                    altText: t.altText?.trim() || null,
                    description: t.description?.trim() || null,
                };

                await tx.galleryItemTranslation.upsert({
                    where: { galleryItemId_locale: { galleryItemId: itemId, locale: t.locale } },
                    update: fields,
                    create: { galleryItemId: itemId, locale: t.locale, ...fields },
                });
            }
        });

        // ✅ LOG D'AUDIT
        const firstTitle = data.translations.find((t) => t.title)?.title ?? "Sans titre";
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "GalleryItem",
            entityId: itemId,
            changes: { title: firstTitle, status: data.status },
        });
    } catch (error: unknown) {
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/gallery");
    return { success: true, message: "Élément de galerie modifié avec succès." };
}

export async function deleteGalleryItem(itemId: string, actorId?: string | null): Promise<ActionResult> {
    try {
        await db.galleryItem.delete({ where: { id: itemId } });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "delete",
            entityType: "GalleryItem",
            entityId: itemId,
        });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/gallery");
    return { success: true, message: "Élément de galerie supprimé avec succès." };
}

export async function toggleGalleryItemStatus(itemId: string, newStatus: ContentStatus, actorId?: string | null): Promise<ActionResult> {
    try {
        const existing = await db.galleryItem.findUniqueOrThrow({
            where: { id: itemId },
            select: { publishedAt: true },
        });

        await db.galleryItem.update({
            where: { id: itemId },
            data: {
                status: newStatus,
                publishedAt: newStatus === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
            },
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "GalleryItem",
            entityId: itemId,
            changes: { status: newStatus },
        });
    } catch {
        return { success: false, error: "Erreur lors du changement de statut." };
    }

    revalidatePath("/admin/gallery");
    return { success: true, message: newStatus === "PUBLISHED" ? "Élément publié." : "Élément remis en brouillon." };
}