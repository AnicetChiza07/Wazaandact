import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import ReportsListing from "@/components/sections/ReportsListing";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export const instant = false;

// Type pour les rapports transformés
type ReportData = {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    categoryId: string;
    publishedAt: string | null;
    pdfUrl: string | null;
};

// Type pour les catégories
type CategoryData = {
    id: string;
    name: string;
};

export default async function ReportsPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const t = await getTranslations({
        locale,
        namespace: "ReportsPage",
    });

    // ✅ Récupérer les rapports PUBLISHED depuis Neon
    const reports = await db.report.findMany({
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
            pdf: true,
            translations: true,
        },
    });

    // ✅ Récupérer les catégories qui ont au moins un rapport publié
    const categories = await db.reportCategory.findMany({
        where: {
            reports: {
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
    const reportsData: ReportData[] = reports.map((report) => {
        const translation = report.translations.find(
            (t) => t.locale === locale,
        );
        const categoryName = report.category?.translations.find(
            (t) => t.locale === locale,
        )?.name;

        return {
            id: report.id,
            slug: translation?.slug ?? "",
            title: translation?.title ?? "",
            summary: translation?.summary ?? "",
            category: categoryName ?? "",
            categoryId: report.category?.id ?? "",
            publishedAt: report.publishedAt?.toISOString() ?? null,
            pdfUrl: report.pdf?.url ?? null,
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
                image="/images/post-2.jpg"
                imageAlt=""
                currentPage={t("hero.breadcrumb")}
                title={t("hero.title")}
                accent={t("hero.accent")}
                description={t("hero.description")}
            />

            <ReportsListing
                reports={reportsData}
                categories={categoriesData}
                locale={locale}
            />
        </>
    );
}