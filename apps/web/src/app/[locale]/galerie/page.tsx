import { getTranslations } from "next-intl/server";
import PageHero from "@/components/sections/PageHero";
import GalleryListing from "@/components/sections/GalleryListing";

export const instant = false;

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

            <GalleryListing />
        </>
    );
}