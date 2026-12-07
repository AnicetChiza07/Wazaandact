import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import { PartnersListClient } from "@/components/sections/PartnersListClient";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export const instant = false;

// Types qui correspondent EXACTEMENT à ce que PartnersListClient attend
type PartnerData = {
    id: string;
    name: string;
    logoUrl: string | null;
    websiteUrl: string | null;
    categoryId: string | null;
};

type CategoryData = {
    id: string;
    name: string;
};

export default async function PartnersPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const t = await getTranslations({
        locale,
        namespace: "PartnersPage",
    });

    // ✅ 1. Récupérer les catégories de partenaires qui ont au moins un partenaire publié
    const dbCategories = await db.partnerCategory.findMany({
        where: {
            partners: {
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

    // ✅ 2. Récupérer les partenaires PUBLISHED depuis Neon
    const dbPartners = await db.partner.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: [
            { sortOrder: "asc" },
            { createdAt: "desc" },
        ],
        include: {
            category: true, // On a juste besoin de l'ID pour le filtre
            logo: true,
            translations: true,
        },
    });

    // ✅ 3. Transformer les catégories pour le client (bilingue)
    const categoriesData: CategoryData[] = dbCategories.map((cat) => {
        const translation = cat.translations.find(
            (tr) => tr.locale === locale
        ) || cat.translations[0];

        return {
            id: cat.id,
            name: translation?.name ?? "",
        };
    });

    // ✅ 4. Transformer les partenaires pour le client (bilingue + format attendu)
    const partnersData: PartnerData[] = dbPartners.map((partner) => {
        const translation = partner.translations.find(
            (tr) => tr.locale === locale
        ) || partner.translations[0];

        return {
            id: partner.id,
            name: translation?.name ?? "Partenaire",
            logoUrl: partner.logo?.url ?? null,
            websiteUrl: partner.websiteUrl ?? null, // ✅ Correspond à ton modèle Prisma
            categoryId: partner.categoryId ?? null,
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

            <PartnersListClient
                partners={partnersData}
                categories={categoriesData}
                locale={locale}
                emptyMessage={t("emptyMessage")}
            />
        </>
    );
}