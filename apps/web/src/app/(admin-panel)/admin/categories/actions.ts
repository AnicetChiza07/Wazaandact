"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { type CategoryType, isValidCategoryType, generateSlug } from "@/lib/category-helpers";
import type { ContentLocale } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

type CategoryFormData = {
    nameFr: string;
    nameEn: string;
    sortOrder: number;
};

type TranslationData = {
    locale: ContentLocale;
    name: string;
    slug: string;
};

export async function listCategories(type: CategoryType) {
    switch (type) {
        case "articles":
            return (await db.articleCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { translations: true } })).map((cat) => ({
                id: cat.id, sortOrder: cat.sortOrder,
                nameFr: cat.translations.find((t) => t.locale === "fr")?.name ?? "",
                nameEn: cat.translations.find((t) => t.locale === "en")?.name ?? "",
                slugFr: cat.translations.find((t) => t.locale === "fr")?.slug ?? "",
                slugEn: cat.translations.find((t) => t.locale === "en")?.slug ?? "",
            }));
        case "jobs":
            return (await db.jobCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { translations: true } })).map((cat) => ({
                id: cat.id, sortOrder: cat.sortOrder,
                nameFr: cat.translations.find((t) => t.locale === "fr")?.name ?? "",
                nameEn: cat.translations.find((t) => t.locale === "en")?.name ?? "",
                slugFr: cat.translations.find((t) => t.locale === "fr")?.slug ?? "",
                slugEn: cat.translations.find((t) => t.locale === "en")?.slug ?? "",
            }));
        case "reports":
            return (await db.reportCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { translations: true } })).map((cat) => ({
                id: cat.id, sortOrder: cat.sortOrder,
                nameFr: cat.translations.find((t) => t.locale === "fr")?.name ?? "",
                nameEn: cat.translations.find((t) => t.locale === "en")?.name ?? "",
                slugFr: cat.translations.find((t) => t.locale === "fr")?.slug ?? "",
                slugEn: cat.translations.find((t) => t.locale === "en")?.slug ?? "",
            }));
        case "achievements":
            return (await db.achievementCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { translations: true } })).map((cat) => ({
                id: cat.id, sortOrder: cat.sortOrder,
                nameFr: cat.translations.find((t) => t.locale === "fr")?.name ?? "",
                nameEn: cat.translations.find((t) => t.locale === "en")?.name ?? "",
                slugFr: cat.translations.find((t) => t.locale === "fr")?.slug ?? "",
                slugEn: cat.translations.find((t) => t.locale === "en")?.slug ?? "",
            }));
        case "testimonials":
            return (await db.testimonialCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { translations: true } })).map((cat) => ({
                id: cat.id, sortOrder: cat.sortOrder,
                nameFr: cat.translations.find((t) => t.locale === "fr")?.name ?? "",
                nameEn: cat.translations.find((t) => t.locale === "en")?.name ?? "",
                slugFr: cat.translations.find((t) => t.locale === "fr")?.slug ?? "",
                slugEn: cat.translations.find((t) => t.locale === "en")?.slug ?? "",
            }));
        case "gallery":
            return (await db.galleryCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { translations: true } })).map((cat) => ({
                id: cat.id, sortOrder: cat.sortOrder,
                nameFr: cat.translations.find((t) => t.locale === "fr")?.name ?? "",
                nameEn: cat.translations.find((t) => t.locale === "en")?.name ?? "",
                slugFr: cat.translations.find((t) => t.locale === "fr")?.slug ?? "",
                slugEn: cat.translations.find((t) => t.locale === "en")?.slug ?? "",
            }));
    }
}

export async function countRelatedItems(type: CategoryType, categoryId: string): Promise<number> {
    switch (type) {
        case "articles": return db.article.count({ where: { categoryId } });
        case "jobs": return db.job.count({ where: { categoryId } });
        case "reports": return db.report.count({ where: { categoryId } });
        case "achievements": return db.achievement.count({ where: { categoryId } });
        case "testimonials": return db.testimonial.count({ where: { categoryId } });
        case "gallery": return db.galleryItem.count({ where: { categoryId } });
    }
}

export async function createCategory(type: CategoryType, data: CategoryFormData): Promise<ActionResult> {
    if (!isValidCategoryType(type)) return { success: false, error: "Type invalide." };
    if (!data.nameFr.trim()) return { success: false, error: "Le nom français est requis." };
    if (!data.nameEn.trim()) return { success: false, error: "Le nom anglais est requis." };

    const slugFr = generateSlug(data.nameFr);
    const slugEn = generateSlug(data.nameEn);

    const translations: TranslationData[] = [
        { locale: "fr", name: data.nameFr.trim(), slug: slugFr },
        { locale: "en", name: data.nameEn.trim(), slug: slugEn },
    ];

    try {
        switch (type) {
            case "articles": await db.articleCategory.create({ data: { sortOrder: data.sortOrder, translations: { create: translations } } }); break;
            case "jobs": await db.jobCategory.create({ data: { sortOrder: data.sortOrder, translations: { create: translations } } }); break;
            case "reports": await db.reportCategory.create({ data: { sortOrder: data.sortOrder, translations: { create: translations } } }); break;
            case "achievements": await db.achievementCategory.create({ data: { sortOrder: data.sortOrder, translations: { create: translations } } }); break;
            case "testimonials": await db.testimonialCategory.create({ data: { sortOrder: data.sortOrder, translations: { create: translations } } }); break;
            case "gallery": await db.galleryCategory.create({ data: { sortOrder: data.sortOrder, translations: { create: translations } } }); break;
        }
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") return { success: false, error: "Une catégorie avec ce nom existe déjà." };
        return { success: false, error: "Erreur lors de la création." };
    }

    revalidatePath("/admin/categories");
    return { success: true };
}

export async function updateCategory(type: CategoryType, categoryId: string, data: CategoryFormData): Promise<ActionResult> {
    if (!isValidCategoryType(type)) return { success: false, error: "Type invalide." };
    if (!data.nameFr.trim()) return { success: false, error: "Le nom français est requis." };
    if (!data.nameEn.trim()) return { success: false, error: "Le nom anglais est requis." };

    const slugFr = generateSlug(data.nameFr);
    const slugEn = generateSlug(data.nameEn);

    try {
        await db.$transaction(async (tx) => {
            if (type === "articles") {
                await tx.articleCategory.update({ where: { id: categoryId }, data: { sortOrder: data.sortOrder } });
                await tx.articleCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "fr" } }, update: { name: data.nameFr.trim(), slug: slugFr }, create: { categoryId, locale: "fr", name: data.nameFr.trim(), slug: slugFr } });
                await tx.articleCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "en" } }, update: { name: data.nameEn.trim(), slug: slugEn }, create: { categoryId, locale: "en", name: data.nameEn.trim(), slug: slugEn } });
            } else if (type === "jobs") {
                await tx.jobCategory.update({ where: { id: categoryId }, data: { sortOrder: data.sortOrder } });
                await tx.jobCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "fr" } }, update: { name: data.nameFr.trim(), slug: slugFr }, create: { categoryId, locale: "fr", name: data.nameFr.trim(), slug: slugFr } });
                await tx.jobCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "en" } }, update: { name: data.nameEn.trim(), slug: slugEn }, create: { categoryId, locale: "en", name: data.nameEn.trim(), slug: slugEn } });
            } else if (type === "reports") {
                await tx.reportCategory.update({ where: { id: categoryId }, data: { sortOrder: data.sortOrder } });
                await tx.reportCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "fr" } }, update: { name: data.nameFr.trim(), slug: slugFr }, create: { categoryId, locale: "fr", name: data.nameFr.trim(), slug: slugFr } });
                await tx.reportCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "en" } }, update: { name: data.nameEn.trim(), slug: slugEn }, create: { categoryId, locale: "en", name: data.nameEn.trim(), slug: slugEn } });
            } else if (type === "achievements") {
                await tx.achievementCategory.update({ where: { id: categoryId }, data: { sortOrder: data.sortOrder } });
                await tx.achievementCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "fr" } }, update: { name: data.nameFr.trim(), slug: slugFr }, create: { categoryId, locale: "fr", name: data.nameFr.trim(), slug: slugFr } });
                await tx.achievementCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "en" } }, update: { name: data.nameEn.trim(), slug: slugEn }, create: { categoryId, locale: "en", name: data.nameEn.trim(), slug: slugEn } });
            } else if (type === "testimonials") {
                await tx.testimonialCategory.update({ where: { id: categoryId }, data: { sortOrder: data.sortOrder } });
                await tx.testimonialCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "fr" } }, update: { name: data.nameFr.trim(), slug: slugFr }, create: { categoryId, locale: "fr", name: data.nameFr.trim(), slug: slugFr } });
                await tx.testimonialCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "en" } }, update: { name: data.nameEn.trim(), slug: slugEn }, create: { categoryId, locale: "en", name: data.nameEn.trim(), slug: slugEn } });
            } else if (type === "gallery") {
                await tx.galleryCategory.update({ where: { id: categoryId }, data: { sortOrder: data.sortOrder } });
                await tx.galleryCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "fr" } }, update: { name: data.nameFr.trim(), slug: slugFr }, create: { categoryId, locale: "fr", name: data.nameFr.trim(), slug: slugFr } });
                await tx.galleryCategoryTranslation.upsert({ where: { categoryId_locale: { categoryId, locale: "en" } }, update: { name: data.nameEn.trim(), slug: slugEn }, create: { categoryId, locale: "en", name: data.nameEn.trim(), slug: slugEn } });
            }
        });
    } catch (error: unknown) {
        const err = error as { code?: string };
        if (err?.code === "P2002") return { success: false, error: "Une catégorie avec ce nom existe déjà." };
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/categories");
    return { success: true };
}

export async function deleteCategory(type: CategoryType, categoryId: string): Promise<ActionResult> {
    if (!isValidCategoryType(type)) return { success: false, error: "Type invalide." };

    try {
        switch (type) {
            case "articles": await db.articleCategory.delete({ where: { id: categoryId } }); break;
            case "jobs": await db.jobCategory.delete({ where: { id: categoryId } }); break;
            case "reports": await db.reportCategory.delete({ where: { id: categoryId } }); break;
            case "achievements": await db.achievementCategory.delete({ where: { id: categoryId } }); break;
            case "testimonials": await db.testimonialCategory.delete({ where: { id: categoryId } }); break;
            case "gallery": await db.galleryCategory.delete({ where: { id: categoryId } }); break;
        }
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    // Dans createCategory, à la fin :
    revalidatePath("/admin/categories");
    return { success: true, message: "Catégorie créée avec succès." };

    // Dans updateCategory, à la fin :
    revalidatePath("/admin/categories");
    return { success: true, message: "Catégorie modifiée avec succès." };

    // Dans deleteCategory, à la fin :
    revalidatePath("/admin/categories");
    return { success: true, message: "Catégorie supprimée avec succès." };
}