import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import JobsListing from "@/components/sections/JobsListing";

export const instant = false;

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

            <JobsListing locale={locale === "en" ? "en" : "fr"} />
        </>
    );
}