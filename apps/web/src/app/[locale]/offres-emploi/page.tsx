import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import JobsListing from "@/components/sections/JobsListing";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export const instant = false;

// Type pour les offres transformées
type JobData = {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    categoryId: string;
    deadline: string | null;
    status: string;
    pdfUrl: string | null;
};

// Type pour les catégories
type CategoryData = {
    id: string;
    name: string;
};

export default async function JobsPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const t = await getTranslations({
        locale,
        namespace: "JobsPage",
    });

    // ✅ Récupérer les offres PUBLISHED depuis Neon
    const jobs = await db.job.findMany({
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
            translations: true,
            pdf: true,
        },
    });

    // ✅ Récupérer les catégories qui ont au moins une offre publiée
    const categories = await db.jobCategory.findMany({
        where: {
            jobs: {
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
    const jobsData: JobData[] = jobs.map((job) => {
        const translation = job.translations.find(
            (t) => t.locale === locale,
        );
        const categoryName = job.category?.translations.find(
            (t) => t.locale === locale,
        )?.name;

        return {
            id: job.id,
            slug: translation?.slug ?? "",
            title: translation?.title ?? "",
            summary: translation?.summary ?? "",
            category: categoryName ?? "",
            categoryId: job.category?.id ?? "",
            deadline: job.deadline?.toISOString() ?? null,
            status: job.status,
            pdfUrl: job.pdf?.url ?? null,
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
                image="/images/about.jpg"
                imageAlt=""
                currentPage={t("hero.breadcrumb")}
                title={t("hero.title")}
                accent={t("hero.accent")}
                description={t("hero.description")}
            />

            <JobsListing
                jobs={jobsData}
                categories={categoriesData}
                locale={locale}
            />
        </>
    );
}