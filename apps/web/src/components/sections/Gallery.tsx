import { getTranslations } from "next-intl/server";
import GalleryCarousel from "./GalleryCarousel";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export default async function Gallery({ locale }: { locale: string }) {
    const t = await getTranslations("Gallery");

    // ✅ Récupérer les éléments de galerie PUBLISHED depuis Neon
    const items = await db.galleryItem.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: [
            { sortOrder: "asc" },
            { publishedAt: "desc" },
        ],
        take: 7, // ✅ Limite à 7 images pour un carrousel fluide et élégant sur l'accueil
        include: {
            mediaAsset: true,
            translations: true,
        },
    });

    // ✅ Transformer les données pour le composant client
    const galleryData = items
        .filter((item) => item.mediaAsset?.url) // On garde seulement ceux qui ont une image
        .map((item) => {
            const translation = item.translations.find(
                (tr) => tr.locale === locale
            ) || item.translations[0];

            return {
                id: item.id,
                src: item.mediaAsset!.url,
                title: translation?.title ?? "",
                place: translation?.description ?? "", // On utilise la description comme lieu/détail
            };
        });

    // Si aucune image publiée, on n'affiche pas la section
    if (galleryData.length === 0) {
        return null;
    }

    return (
        <section className="section overflow-hidden bg-white">
            <div className="container">
                {/* En-tête */}
                <div className="flex flex-col items-center text-center">
                    <span className="inline-flex w-fit items-center rounded-full border border-neutral-400/50 px-4 py-2 text-[12px] font-normal uppercase tracking-[0.14em] text-ink">
                        {t("badge")}
                    </span>
                    <h2 className="mt-5 max-w-[680px] text-[clamp(28px,4vw,48px)] leading-[1.12]">
                        {t("title")}{" "}
                        <span className="bg-linear-to-r from-primary to-ink bg-clip-text text-transparent">
                            {t("accent")}
                        </span>
                    </h2>
                </div>
            </div>

            {/* Le carrousel interactif */}
            <GalleryCarousel items={galleryData} locale={locale} />
        </section>
    );
}