import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import Partners from "@/components/sections/Partners";

export const instant = false;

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

            <Partners locale={locale} showViewAll={false} />
        </>
    );
}