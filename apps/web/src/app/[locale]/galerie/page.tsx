import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import GalleryListing from "@/components/sections/GalleryListing";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export const instant = false;

// Type pour les images de galerie
type GalleryItemData = {
    id: string;
    title: string;
    altText: string;
    description: string | null;
    imageUrl: string;
    category: string;
    categoryId: string;
};

// Type pour les catégories
type CategoryData = {
    id: string;
    name: string;
};

export default async function GalleryPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const t = await getTranslations({
        locale,
        namespace: "GalleryPage",
    });

    // ✅ Récupérer les éléments de galerie PUBLISHED depuis Neon
    const items = await db.galleryItem.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: [
            { sortOrder: "asc" },
            { publishedAt: "desc" },
        ],
        include: {
            category: {
                include: {
                    translations: true,
                },
            },
            mediaAsset: true,
            translations: true,
        },
    });

    // ✅ Récupérer les catégories qui ont au moins un élément publié
    const categories = await db.galleryCategory.findMany({
        where: {
            items: {
                some: {
                    status: "PUBLISHED",
                },
            },
        },
        orderBy: {
            sortOrder: "asc",
        },
        include: {
            translations: true,
        },
    });

    // ✅ Transformer les données pour le client
    const itemsData: GalleryItemData[] = items
        .filter((item) => item.mediaAsset?.url) // Filtrer ceux qui ont une image
        .map((item) => {
            const translation = item.translations.find(
                (t) => t.locale === locale,
            );
            const categoryName = item.category?.translations.find(
                (t) => t.locale === locale,
            )?.name;

            return {
                id: item.id,
                title: translation?.title ?? "",
                altText: translation?.altText ?? translation?.title ?? "",
                description: translation?.description ?? null,
                imageUrl: item.mediaAsset!.url,
                category: categoryName ?? "",
                categoryId: item.category?.id ?? "",
            };
        });

    const categoriesData: CategoryData[] = categories.map((cat) => {
        const translation = cat.translations.find(
            (t) => t.locale === locale,
        );
        return {
            id: cat.id,
            name: translation?.name ?? "",
        };
    });

    return (
        <>
            <PageHero
                image="/images/post-1.jpg"
                imageAlt=""
                currentPage={t("hero.breadcrumb")}
                title={t("hero.title")}
                accent={t("hero.accent")}
                description={t("hero.description")}
            />

            <GalleryListing
                items={itemsData}
                categories={categoriesData}
                locale={locale}
            />
        </>
    );
}