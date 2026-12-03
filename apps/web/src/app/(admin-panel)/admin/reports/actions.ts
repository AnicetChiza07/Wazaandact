"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { generateSlug } from "@/lib/report-helpers";
import { Prisma, type ContentStatus, type ContentLocale } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

type ReportTranslationData = {
    locale: ContentLocale;
    title: string;
    summary?: string;
    contentJson?: Record<string, unknown> | null;
};

type PdfMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

type ReportFormData = {
    categoryId: string | null;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: string | null;
    pdfMedia: PdfMediaData;
    translations: ReportTranslationData[];
};

function toPrismaJson(value: Record<string, unknown> | null | undefined) {
    return value ? (value as Prisma.InputJsonObject) : Prisma.JsonNull;
}

async function getOrCreateMediaAsset(pdfMedia: PdfMediaData, existingUrl?: string | null) {
    if (!pdfMedia && !existingUrl) return null;

    if (!pdfMedia && existingUrl) {
        const existing = await db.mediaAsset.findFirst({
            where: { url: existingUrl },
        });
        return existing?.id ?? null;
    }

    if (!pdfMedia) return null;

    const existing = await db.mediaAsset.findFirst({
        where: { url: pdfMedia.url },
    });

    if (existing) return existing.id;

    const newAsset = await db.mediaAsset.create({
        data: {
            url: pdfMedia.url,
            kind: "PDF",
            provider: "UPLOADTHING",
            fileName: pdfMedia.fileName,
            fileKey: pdfMedia.fileKey,
            mimeType: pdfMedia.mimeType,
            sizeBytes: pdfMedia.sizeBytes,
        },
    });

    return newAsset.id;
}

export async function listReports(filter: string = "all") {
    const where = filter === "all" ? {} : { status: filter as ContentStatus };

    const reports = await db.report.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        include: {
            category: { include: { translations: true } },
            translations: true,
            pdf: true,
        },
    });

    return reports.map((report) => {
        const fr = report.translations.find((t) => t.locale === "fr");
        const en = report.translations.find((t) => t.locale === "en");
        const categoryFr = report.category?.translations.find((t) => t.locale === "fr");

        return {
            id: report.id,
            titleFr: fr?.title ?? "",
            titleEn: en?.title ?? "",
            summaryFr: fr?.summary ?? "",
            summaryEn: en?.summary ?? "",
            contentJsonFr: fr?.contentJson as Record<string, unknown> | null,
            contentJsonEn: en?.contentJson as Record<string, unknown> | null,
            status: report.status,
            sortOrder: report.sortOrder,
            publishedAt: report.publishedAt,
            createdAt: report.createdAt,
            categoryId: report.categoryId,
            categoryName: categoryFr?.name ?? "—",
            pdfUrl: report.pdf?.url ?? null,
            pdfFileName: report.pdf?.fileName ?? null,
            pdfSizeBytes: report.pdf?.sizeBytes ?? null,
        };
    });
}

export async function listReportCategories() {
    const categories = await db.reportCategory.findMany({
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

export async function createReport(data: ReportFormData): Promise<ActionResult> {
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

    let publishedDate: Date | null = null;
    if (data.status === "PUBLISHED") {
        publishedDate = data.publishedAt ? new Date(data.publishedAt) : new Date();
    }

    const pdfMediaId = await getOrCreateMediaAsset(data.pdfMedia);

    try {
        await db.report.create({
            data: {
                categoryId: data.categoryId,
                status: data.status,
                sortOrder: data.sortOrder,
                publishedAt: publishedDate,
                pdfMediaId,
                translations: {
                    create: data.translations.map((t) => ({
                        locale: t.locale,
                        title: t.title.trim(),
                        slug: t.locale === "fr" ? slugFr : slugEn,
                        summary: t.summary?.trim() || null,
                        contentJson: toPrismaJson(t.contentJson),
                    })),
                },
            },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Un rapport avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/reports");
    return { success: true, message: "Rapport créé avec succès." };
}

export async function updateReport(reportId: string, data: ReportFormData): Promise<ActionResult> {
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

    let publishedDate: Date | null = null;
    if (data.status === "PUBLISHED") {
        publishedDate = data.publishedAt ? new Date(data.publishedAt) : new Date();
    }

    const existingReport = await db.report.findUnique({
        where: { id: reportId },
        select: { pdf: { select: { url: true } } },
    });
    const pdfMediaId = await getOrCreateMediaAsset(data.pdfMedia, existingReport?.pdf?.url);

    try {
        await db.$transaction(async (tx) => {
            await tx.report.update({
                where: { id: reportId },
                data: {
                    categoryId: data.categoryId,
                    status: data.status,
                    sortOrder: data.sortOrder,
                    publishedAt: publishedDate,
                    pdfMediaId,
                },
            });

            for (const t of data.translations) {
                const slug = t.locale === "fr" ? slugFr : slugEn;
                const fields = {
                    title: t.title.trim(),
                    slug,
                    summary: t.summary?.trim() || null,
                    contentJson: toPrismaJson(t.contentJson),
                };

                await tx.reportTranslation.upsert({
                    where: { reportId_locale: { reportId, locale: t.locale } },
                    update: fields,
                    create: { reportId, locale: t.locale, ...fields },
                });
            }
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Un rapport avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/reports");
    return { success: true, message: "Rapport modifié avec succès." };
}

export async function deleteReport(reportId: string): Promise<ActionResult> {
    try {
        await db.report.delete({ where: { id: reportId } });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/reports");
    return { success: true, message: "Rapport supprimé avec succès." };
}

export async function toggleReportStatus(reportId: string, newStatus: ContentStatus): Promise<ActionResult> {
    try {
        const existing = await db.report.findUniqueOrThrow({
            where: { id: reportId },
            select: { publishedAt: true },
        });

        await db.report.update({
            where: { id: reportId },
            data: {
                status: newStatus,
                publishedAt: newStatus === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
            },
        });
    } catch {
        return { success: false, error: "Erreur lors du changement de statut." };
    }

    revalidatePath("/admin/reports");
    return { success: true, message: newStatus === "PUBLISHED" ? "Rapport publié." : "Rapport remis en brouillon." };
}