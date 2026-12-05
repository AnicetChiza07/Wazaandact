"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/audit";
import { generateSlug } from "@/lib/partner-helpers";
import { Prisma, type ContentStatus, type ContentLocale } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

type PartnerTranslationData = {
    locale: ContentLocale;
    name: string;
    description?: string;
};

type LogoMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

type PartnerFormData = {
    categoryId: string | null;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: string | null;
    logoMedia: LogoMediaData;
    translations: PartnerTranslationData[];
};

async function getOrCreateMediaAsset(logoMedia: LogoMediaData, existingUrl?: string | null) {
    if (!logoMedia && !existingUrl) return null;

    if (!logoMedia && existingUrl) {
        const existing = await db.mediaAsset.findFirst({ where: { url: existingUrl } });
        return existing?.id ?? null;
    }

    if (!logoMedia) return null;

    const existing = await db.mediaAsset.findFirst({ where: { url: logoMedia.url } });
    if (existing) return existing.id;

    const newAsset = await db.mediaAsset.create({
        data: {
            url: logoMedia.url,
            kind: "IMAGE",
            provider: "UPLOADTHING",
            fileName: logoMedia.fileName,
            fileKey: logoMedia.fileKey,
            mimeType: logoMedia.mimeType,
            sizeBytes: logoMedia.sizeBytes,
        },
    });

    return newAsset.id;
}

export async function listPartners(filter: string = "all") {
    const where = filter === "all" ? {} : { status: filter as ContentStatus };

    const partners = await db.partner.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        include: {
            category: { include: { translations: true } },
            translations: true,
            logo: true,
        },
    });

    return partners.map((partner) => {
        const fr = partner.translations.find((t) => t.locale === "fr");
        const en = partner.translations.find((t) => t.locale === "en");
        const categoryFr = partner.category?.translations.find((t) => t.locale === "fr");

        return {
            id: partner.id,
            nameFr: fr?.name ?? "",
            nameEn: en?.name ?? "",
            descriptionFr: fr?.description ?? "",
            descriptionEn: en?.description ?? "",
            status: partner.status,
            sortOrder: partner.sortOrder,
            publishedAt: partner.publishedAt,
            createdAt: partner.createdAt,
            categoryId: partner.categoryId,
            categoryName: categoryFr?.name ?? "—",
            logoUrl: partner.logo?.url ?? null,
        };
    });
}

export async function listPartnerCategories() {
    const categories = await db.partnerCategory.findMany({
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

export async function createPartner(data: PartnerFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    const en = data.translations.find((t) => t.locale === "en");

    if (!fr?.name.trim()) {
        return { success: false, error: "Le nom en français est requis." };
    }

    const slugFr = generateSlug(fr.name);
    const slugEn = en?.name ? generateSlug(en.name) : slugFr;

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    const logoMediaId = await getOrCreateMediaAsset(data.logoMedia);

    try {
        const partner = await db.partner.create({
            data: {
                categoryId: data.categoryId,
                status: data.status,
                sortOrder: data.sortOrder,
                publishedAt: publishedDate,
                logoMediaId,
                translations: {
                    create: data.translations.map((t) => ({
                        locale: t.locale,
                        name: t.name.trim(),
                        slug: t.locale === "fr" ? slugFr : slugEn,
                        description: t.description?.trim() || null,
                    })),
                },
            },
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "create",
            entityType: "Partner",
            entityId: partner.id,
            changes: { name: fr.name, status: data.status },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Un partenaire avec ce nom existe déjà." };
        }
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/partners");
    return { success: true, message: "Partenaire créé avec succès." };
}

export async function updatePartner(partnerId: string, data: PartnerFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    const en = data.translations.find((t) => t.locale === "en");

    if (!fr?.name.trim()) {
        return { success: false, error: "Le nom en français est requis." };
    }

    const slugFr = generateSlug(fr.name);
    const slugEn = en?.name ? generateSlug(en.name) : slugFr;

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    const existingPartner = await db.partner.findUnique({
        where: { id: partnerId },
        select: { logo: { select: { url: true } } },
    });
    const logoMediaId = await getOrCreateMediaAsset(data.logoMedia, existingPartner?.logo?.url);

    try {
        await db.$transaction(async (tx) => {
            await tx.partner.update({
                where: { id: partnerId },
                data: {
                    categoryId: data.categoryId,
                    status: data.status,
                    sortOrder: data.sortOrder,
                    publishedAt: publishedDate,
                    logoMediaId,
                },
            });

            for (const t of data.translations) {
                const slug = t.locale === "fr" ? slugFr : slugEn;
                const fields = {
                    name: t.name.trim(),
                    slug,
                    description: t.description?.trim() || null,
                };

                await tx.partnerTranslation.upsert({
                    where: { partnerId_locale: { partnerId, locale: t.locale } },
                    update: fields,
                    create: { partnerId, locale: t.locale, ...fields },
                });
            }
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Partner",
            entityId: partnerId,
            changes: { name: fr.name, status: data.status },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Un partenaire avec ce nom existe déjà." };
        }
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/partners");
    return { success: true, message: "Partenaire modifié avec succès." };
}

export async function deletePartner(partnerId: string, actorId?: string | null): Promise<ActionResult> {
    try {
        await db.partner.delete({ where: { id: partnerId } });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "delete",
            entityType: "Partner",
            entityId: partnerId,
        });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/partners");
    return { success: true, message: "Partenaire supprimé avec succès." };
}

export async function togglePartnerStatus(partnerId: string, newStatus: ContentStatus, actorId?: string | null): Promise<ActionResult> {
    try {
        const existing = await db.partner.findUniqueOrThrow({
            where: { id: partnerId },
            select: { publishedAt: true },
        });

        await db.partner.update({
            where: { id: partnerId },
            data: {
                status: newStatus,
                publishedAt: newStatus === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
            },
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Partner",
            entityId: partnerId,
            changes: { status: newStatus },
        });
    } catch {
        return { success: false, error: "Erreur lors du changement de statut." };
    }

    revalidatePath("/admin/partners");
    return { success: true, message: newStatus === "PUBLISHED" ? "Partenaire publié." : "Partenaire remis en brouillon." };
}