"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { Prisma, type ContentStatus, type ContentLocale } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

type AchievementTranslationData = {
    locale: ContentLocale;
    title: string;
    location?: string;
    description?: string;
};

type ImageMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

type AchievementFormData = {
    categoryId: string | null;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: string | null;
    imageMedia: ImageMediaData;
    translations: AchievementTranslationData[];
};

// ✅ Fonction améliorée : gère la préservation de l'image existante
async function getOrCreateMediaAsset(imageMedia: ImageMediaData, existingImageUrl?: string | null) {
    // Si aucune nouvelle image et pas d'image existante → pas d'image
    if (!imageMedia && !existingImageUrl) return null;

    // Si pas de nouvelle image mais une image existante → on garde l'existante
    if (!imageMedia && existingImageUrl) {
        const existing = await db.mediaAsset.findFirst({
            where: { url: existingImageUrl },
        });
        return existing?.id ?? null;
    }

    // Sinon on traite la nouvelle image
    if (!imageMedia) return null;

    const existing = await db.mediaAsset.findFirst({
        where: { url: imageMedia.url },
    });

    if (existing) return existing.id;

    const newAsset = await db.mediaAsset.create({
        data: {
            url: imageMedia.url,
            kind: "IMAGE",
            provider: "UPLOADTHING",
            fileName: imageMedia.fileName,
            fileKey: imageMedia.fileKey,
            mimeType: imageMedia.mimeType,
            sizeBytes: imageMedia.sizeBytes,
        },
    });

    return newAsset.id;
}

export async function listAchievements(filter: string = "all") {
    const where = filter === "all" ? {} : { status: filter as ContentStatus };

    const achievements = await db.achievement.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        include: {
            category: { include: { translations: true } },
            translations: true,
            image: true,
        },
    });

    return achievements.map((achievement) => {
        const fr = achievement.translations.find((t) => t.locale === "fr");
        const en = achievement.translations.find((t) => t.locale === "en");
        const categoryFr = achievement.category?.translations.find((t) => t.locale === "fr");

        return {
            id: achievement.id,
            titleFr: fr?.title ?? "",
            titleEn: en?.title ?? "",
            locationFr: fr?.location ?? "",
            locationEn: en?.location ?? "",
            descriptionFr: fr?.description ?? "",
            descriptionEn: en?.description ?? "",
            status: achievement.status,
            sortOrder: achievement.sortOrder,
            publishedAt: achievement.publishedAt,
            createdAt: achievement.createdAt,
            categoryId: achievement.categoryId,
            categoryName: categoryFr?.name ?? "—",
            imageUrl: achievement.image?.url ?? null,
        };
    });
}

export async function listAchievementCategories() {
    const categories = await db.achievementCategory.findMany({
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

export async function createAchievement(data: AchievementFormData): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    const en = data.translations.find((t) => t.locale === "en");

    if (!fr?.title.trim()) {
        return { success: false, error: "Le titre en français est requis." };
    }

    let publishedDate: Date | null = null;
    if (data.status === "PUBLISHED") {
        publishedDate = data.publishedAt ? new Date(data.publishedAt) : new Date();
    }

    const imageMediaId = await getOrCreateMediaAsset(data.imageMedia);

    try {
        await db.achievement.create({
            data: {
                categoryId: data.categoryId,
                status: data.status,
                sortOrder: data.sortOrder,
                publishedAt: publishedDate,
                imageMediaId,
                translations: {
                    create: data.translations.map((t) => ({
                        locale: t.locale,
                        title: t.title.trim(),
                        location: t.location?.trim() || null,
                        description: t.description?.trim() || null,
                    })),
                },
            },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Une réalisation avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/achievements");
    return { success: true, message: "Réalisation créée avec succès." };
}

export async function updateAchievement(achievementId: string, data: AchievementFormData): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    const en = data.translations.find((t) => t.locale === "en");

    if (!fr?.title.trim()) {
        return { success: false, error: "Le titre en français est requis." };
    }

    let publishedDate: Date | null = null;
    if (data.status === "PUBLISHED") {
        publishedDate = data.publishedAt ? new Date(data.publishedAt) : new Date();
    }

    // ✅ On récupère l'image existante pour la préserver si aucune nouvelle n'est fournie
    const existingAchievement = await db.achievement.findUnique({
        where: { id: achievementId },
        select: { image: { select: { url: true } } },
    });
    const imageMediaId = await getOrCreateMediaAsset(data.imageMedia, existingAchievement?.image?.url);

    try {
        await db.$transaction(async (tx) => {
            await tx.achievement.update({
                where: { id: achievementId },
                data: {
                    categoryId: data.categoryId,
                    status: data.status,
                    sortOrder: data.sortOrder,
                    publishedAt: publishedDate,
                    imageMediaId,
                },
            });

            for (const t of data.translations) {
                const fields = {
                    title: t.title.trim(),
                    location: t.location?.trim() || null,
                    description: t.description?.trim() || null,
                };

                await tx.achievementTranslation.upsert({
                    where: { achievementId_locale: { achievementId, locale: t.locale } },
                    update: fields,
                    create: { achievementId, locale: t.locale, ...fields },
                });
            }
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Une réalisation avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/achievements");
    return { success: true, message: "Réalisation modifiée avec succès." };
}

export async function deleteAchievement(achievementId: string): Promise<ActionResult> {
    try {
        await db.achievement.delete({ where: { id: achievementId } });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/achievements");
    return { success: true, message: "Réalisation supprimée avec succès." };
}

export async function toggleAchievementStatus(achievementId: string, newStatus: ContentStatus): Promise<ActionResult> {
    try {
        const existing = await db.achievement.findUniqueOrThrow({
            where: { id: achievementId },
            select: { publishedAt: true },
        });

        await db.achievement.update({
            where: { id: achievementId },
            data: {
                status: newStatus,
                publishedAt: newStatus === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
            },
        });
    } catch {
        return { success: false, error: "Erreur lors du changement de statut." };
    }

    revalidatePath("/admin/achievements");
    return { success: true, message: newStatus === "PUBLISHED" ? "Réalisation publiée." : "Réalisation remise en brouillon." };
}