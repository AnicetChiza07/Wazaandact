import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import NewsListing from "@/components/sections/NewsListing";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export const instant = false;

// Type pour les articles transformés
type ArticleData = {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    imageUrl: string | null;
    publishedAt: string | null;
    category: string | null;
    featured: boolean;
    readMinutes: number | null;
};

export default async function NewsPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "NewsPage" });

    // ✅ Récupérer les articles PUBLISHED depuis Neon
    const articles = await db.article.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: [
            { publishedAt: "desc" },
            { createdAt: "desc" },
        ],
        include: {
            category: {
                include: {
                    translations: true,
                },
            },
            cover: true,
            translations: true,
        },
    });

    // ✅ Transformer les données pour le client
    const posts: ArticleData[] = articles.map((article) => {
        const translation = article.translations.find(
            (t) => t.locale === locale
        );
        const categoryName = article.category?.translations.find(
            (t) => t.locale === locale
        )?.name;

        return {
            id: article.id,
            slug: translation?.slug ?? "",
            title: translation?.title ?? "",
            excerpt: translation?.excerpt ?? "",
            imageUrl: article.cover?.url ?? null,
            publishedAt: article.publishedAt?.toISOString() ?? null,
            category: categoryName ?? null,
            featured: article.featured,
            readMinutes: article.readMinutes,
        };
    });

    return (
        <>
            <PageHero
                image="/images/post-2.jpg"
                imageAlt=""
                currentPage={t("hero.breadcrumb")}
                title={t("hero.title")}
                accent={t("hero.accent")}
                description={t("hero.description")}
            />

            <NewsListing posts={posts} locale={locale} />
        </>
    );
}