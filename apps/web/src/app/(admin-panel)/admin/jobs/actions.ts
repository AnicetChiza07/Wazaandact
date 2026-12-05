"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/audit";
import { generateSlug } from "@/lib/job-helpers";
import { Prisma, type JobStatus, type ContentLocale } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

type JobTranslationData = {
    locale: ContentLocale;
    title: string;
    summary?: string;
    location?: string;
    contractType?: string;
    contentJson?: Record<string, unknown> | null;
};

type PdfMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

type JobFormData = {
    categoryId: string | null;
    status: JobStatus;
    sortOrder: number;
    publishedAt: string | null;
    deadline: string | null;
    pdfMedia: PdfMediaData;
    translations: JobTranslationData[];
};

function toPrismaJson(value: Record<string, unknown> | null | undefined) {
    return value ? (value as Prisma.InputJsonObject) : Prisma.JsonNull;
}

async function getOrCreateMediaAsset(pdfMedia: PdfMediaData, existingUrl?: string | null) {
    if (!pdfMedia && !existingUrl) return null;

    if (!pdfMedia && existingUrl) {
        const existing = await db.mediaAsset.findFirst({ where: { url: existingUrl } });
        return existing?.id ?? null;
    }

    if (!pdfMedia) return null;

    const existing = await db.mediaAsset.findFirst({ where: { url: pdfMedia.url } });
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

export async function listJobs(filter: string = "all") {
    const where = filter === "all" ? {} : { status: filter as JobStatus };

    const jobs = await db.job.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        include: {
            category: { include: { translations: true } },
            translations: true,
            pdf: true,
        },
    });

    return jobs.map((job) => {
        const fr = job.translations.find((t) => t.locale === "fr");
        const en = job.translations.find((t) => t.locale === "en");
        const categoryFr = job.category?.translations.find((t) => t.locale === "fr");

        return {
            id: job.id,
            titleFr: fr?.title ?? "",
            titleEn: en?.title ?? "",
            summaryFr: fr?.summary ?? "",
            summaryEn: en?.summary ?? "",
            locationFr: fr?.location ?? "",
            locationEn: en?.location ?? "",
            contractTypeFr: fr?.contractType ?? "",
            contractTypeEn: en?.contractType ?? "",
            contentJsonFr: fr?.contentJson as Record<string, unknown> | null,
            contentJsonEn: en?.contentJson as Record<string, unknown> | null,
            status: job.status,
            sortOrder: job.sortOrder,
            publishedAt: job.publishedAt,
            deadline: job.deadline,
            closedAt: job.closedAt,
            createdAt: job.createdAt,
            categoryId: job.categoryId,
            categoryName: categoryFr?.name ?? "—",
            pdfUrl: job.pdf?.url ?? null,
            pdfFileName: job.pdf?.fileName ?? null,
            pdfSizeBytes: job.pdf?.sizeBytes ?? null,
        };
    });
}

export async function listJobCategories() {
    const categories = await db.jobCategory.findMany({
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

export async function createJob(data: JobFormData, actorId?: string | null): Promise<ActionResult> {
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

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    const deadlineDate = data.deadline ? new Date(data.deadline) : null;
    const closedDate = data.status === "CLOSED" ? new Date() : null;

    const pdfMediaId = await getOrCreateMediaAsset(data.pdfMedia);

    try {
        const job = await db.job.create({
            data: {
                categoryId: data.categoryId,
                status: data.status,
                sortOrder: data.sortOrder,
                publishedAt: publishedDate,
                deadline: deadlineDate,
                closedAt: closedDate,
                pdfMediaId,
                translations: {
                    create: data.translations.map((t) => ({
                        locale: t.locale,
                        title: t.title.trim(),
                        slug: t.locale === "fr" ? slugFr : slugEn,
                        summary: t.summary?.trim() || null,
                        location: t.location?.trim() || null,
                        contractType: t.contractType?.trim() || null,
                        contentJson: toPrismaJson(t.contentJson),
                    })),
                },
            },
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "create",
            entityType: "Job",
            entityId: job.id,
            changes: { title: fr.title, status: data.status },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Une offre avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/jobs");
    return { success: true, message: "Offre créée avec succès." };
}

export async function updateJob(jobId: string, data: JobFormData, actorId?: string | null): Promise<ActionResult> {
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

    const publishedDate: Date | null =
        data.status === "PUBLISHED" ? (data.publishedAt ? new Date(data.publishedAt) : new Date()) : null;

    const deadlineDate = data.deadline ? new Date(data.deadline) : null;

    const existingJob = await db.job.findUnique({
        where: { id: jobId },
        select: { pdf: { select: { url: true } }, closedAt: true },
    });

    const pdfMediaId = await getOrCreateMediaAsset(data.pdfMedia, existingJob?.pdf?.url);
    const closedDate = data.status === "CLOSED" ? (existingJob?.closedAt ?? new Date()) : null;

    try {
        await db.$transaction(async (tx) => {
            await tx.job.update({
                where: { id: jobId },
                data: {
                    categoryId: data.categoryId,
                    status: data.status,
                    sortOrder: data.sortOrder,
                    publishedAt: publishedDate,
                    deadline: deadlineDate,
                    closedAt: closedDate,
                    pdfMediaId,
                },
            });

            for (const t of data.translations) {
                const slug = t.locale === "fr" ? slugFr : slugEn;
                const fields = {
                    title: t.title.trim(),
                    slug,
                    summary: t.summary?.trim() || null,
                    location: t.location?.trim() || null,
                    contractType: t.contractType?.trim() || null,
                    contentJson: toPrismaJson(t.contentJson),
                };

                await tx.jobTranslation.upsert({
                    where: { jobId_locale: { jobId, locale: t.locale } },
                    update: fields,
                    create: { jobId, locale: t.locale, ...fields },
                });
            }
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Job",
            entityId: jobId,
            changes: { title: fr.title, status: data.status },
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") {
            return { success: false, error: "Une offre avec ce titre existe déjà." };
        }
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/jobs");
    return { success: true, message: "Offre modifiée avec succès." };
}

export async function deleteJob(jobId: string, actorId?: string | null): Promise<ActionResult> {
    try {
        await db.job.delete({ where: { id: jobId } });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "delete",
            entityType: "Job",
            entityId: jobId,
        });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/jobs");
    return { success: true, message: "Offre supprimée avec succès." };
}

export async function toggleJobStatus(jobId: string, newStatus: JobStatus, actorId?: string | null): Promise<ActionResult> {
    try {
        const existing = await db.job.findUniqueOrThrow({
            where: { id: jobId },
            select: { publishedAt: true, closedAt: true },
        });

        await db.job.update({
            where: { id: jobId },
            data: {
                status: newStatus,
                publishedAt: newStatus === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
                closedAt: newStatus === "CLOSED" ? (existing.closedAt ?? new Date()) : null,
            },
        });

        // ✅ LOG D'AUDIT
        await createAuditLog({
            actorId,
            action: "update",
            entityType: "Job",
            entityId: jobId,
            changes: { status: newStatus },
        });
    } catch {
        return { success: false, error: "Erreur lors du changement de statut." };
    }

    revalidatePath("/admin/jobs");

    const messages: Record<JobStatus, string> = {
        PUBLISHED: "Offre publiée.",
        DRAFT: "Offre remise en brouillon.",
        CLOSED: "Offre clôturée.",
    };

    return { success: true, message: messages[newStatus] };
}