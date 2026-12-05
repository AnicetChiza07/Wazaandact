"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/audit";
import { Prisma, type ContentStatus, type ContentLocale } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

type TestimonialTranslationData = {
    locale: ContentLocale;
    quote: string;
    name: string;
    role?: string;
};

type PortraitMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

type TestimonialFormData = {
    categoryId: string | null;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: string | null;
    portraitMedia: PortraitMediaData;
    translations: TestimonialTranslationData[];
};

async function getOrCreateMediaAsset(portraitMedia: PortraitMediaData, existingUrl?: string | null) {
    if (!portraitMedia && !existingUrl) return null;

    if (!portraitMedia && existingUrl) {
        const existing = await db.mediaAsset.findFirst({ where: { url: existingUrl } });
        return existing?.id ?? null;
    }

    if (!portraitMedia) return null;

    const existing = await db.mediaAsset.findFirst({ where: { url: portraitMedia.url } });
    if (existing) return existing.id;

    const newAsset = await db.mediaAsset.create({
        data: {
            url: portraitMedia.url,
            kind: "IMAGE",
            provider: "UPLOADTHING",
            fileName: portraitMedia.fileName,
            fileKey: portraitMedia.fileKey,
            mimeType: portraitMedia.mimeType,
            sizeBytes: portraitMedia.sizeBytes,
        },
    });

    return newAsset.id;
}

export async function listTestimonials(filter: string = "all") {
    const where = filter === "all" ? {} : { status: filter as ContentStatus };

    const testimonials = await db.testimonial.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        include: {
            category: { include: { translations: true } },
            translations: true,
            portrait: true,
        },
    });

    return testimonials.map((testimonial) => {
        const fr = testimonial.translations.find((t) => t.locale === "fr");
        const en = testimonial.translations.find((t) => t.locale === "en");
        const categoryFr = testimonial.category?.translations.find((t) => t.locale === "fr");

        return {
            id: testimonial.id,
            quoteFr: fr?.quote ?? "",
            quoteEn: en?.quote ?? "",
            nameFr: fr?.name ?? "",
            nameEn: en?.name ?? "",
            roleFr: fr?.role ?? "",
            roleEn: en?.role ?? "",
            status: testimonial.status,
            sortOrder: testimonial.sortOrder,
            publishedAt: testimonial.publishedAt,
            createdAt: testimonial.createdAt,
            categoryId: testimonial.categoryId,
            categoryName: categoryFr?.name ?? "—",
            portraitUrl: testimonial.portrait?.url ?? null,
        };
    });
}

export async function listTestimonialCategories() {
    const categories = await db.testimonialCategory.findMany({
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

export async function createTestimonial(data: TestimonialFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    if (!fr?.quote.trim() || !fr?.name.trim()) {
        return { success: false, error: "La citation et le nom en français sont requis." };
    }

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    const portraitMediaId = await getOrCreateMediaAsset(data.portraitMedia);

    try {
        const testimonial = await db.testimonial.create({
            data: {
                categoryId: data.categoryId,
                status: data.status,
                sortOrder: data.sortOrder,
                publishedAt: publishedDate,
                portraitMediaId,
                translations: {
                    create: data.translations.map((t) => ({
                        locale: t.locale,
                        quote: t.quote.trim(),
                        name: t.name.trim(),
                        role: t.role?.trim() || null,
                    })),
                },
            },
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "create",
            entityType: "Testimonial",
            entityId: testimonial.id,
            changes: { name: fr.name, status: data.status },
        });
    } catch (error: unknown) {
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/testimonials");
    return { success: true, message: "Témoignage créé avec succès." };
}

export async function updateTestimonial(testimonialId: string, data: TestimonialFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.translations.length) {
        return { success: false, error: "Au moins une traduction est requise." };
    }

    const fr = data.translations.find((t) => t.locale === "fr");
    if (!fr?.quote.trim() || !fr?.name.trim()) {
        return { success: false, error: "La citation et le nom en français sont requis." };
    }

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    const existingTestimonial = await db.testimonial.findUnique({
        where: { id: testimonialId },
        select: { portrait: { select: { url: true } } },
    });
    const portraitMediaId = await getOrCreateMediaAsset(data.portraitMedia, existingTestimonial?.portrait?.url);

    try {
        await db.$transaction(async (tx) => {
            await tx.testimonial.update({
                where: { id: testimonialId },
                data: {
                    categoryId: data.categoryId,
                    status: data.status,
                    sortOrder: data.sortOrder,
                    publishedAt: publishedDate,
                    portraitMediaId,
                },
            });

            for (const t of data.translations) {
                const fields = {
                    quote: t.quote.trim(),
                    name: t.name.trim(),
                    role: t.role?.trim() || null,
                };

                await tx.testimonialTranslation.upsert({
                    where: { testimonialId_locale: { testimonialId, locale: t.locale } },
                    update: fields,
                    create: { testimonialId, locale: t.locale, ...fields },
                });
            }
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Testimonial",
            entityId: testimonialId,
            changes: { name: fr.name, status: data.status },
        });
    } catch (error: unknown) {
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/testimonials");
    return { success: true, message: "Témoignage modifié avec succès." };
}

export async function deleteTestimonial(testimonialId: string, actorId?: string | null): Promise<ActionResult> {
    try {
        await db.testimonial.delete({ where: { id: testimonialId } });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "delete",
            entityType: "Testimonial",
            entityId: testimonialId,
        });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/testimonials");
    return { success: true, message: "Témoignage supprimé avec succès." };
}

export async function toggleTestimonialStatus(testimonialId: string, newStatus: ContentStatus, actorId?: string | null): Promise<ActionResult> {
    try {
        const existing = await db.testimonial.findUniqueOrThrow({
            where: { id: testimonialId },
            select: { publishedAt: true },
        });

        await db.testimonial.update({
            where: { id: testimonialId },
            data: {
                status: newStatus,
                publishedAt: newStatus === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
            },
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Testimonial",
            entityId: testimonialId,
            changes: { status: newStatus },
        });
    } catch {
        return { success: false, error: "Erreur lors du changement de statut." };
    }

    revalidatePath("/admin/testimonials");
    return { success: true, message: newStatus === "PUBLISHED" ? "Témoignage publié." : "Témoignage remis en brouillon." };
}