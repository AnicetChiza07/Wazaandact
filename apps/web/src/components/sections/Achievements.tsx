import { getTranslations } from "next-intl/server";
import AchievementsCarousel from "./AchievementsCarousel";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export default async function Achievements({ locale }: { locale: string }) {
    const t = await getTranslations("Achievements");

    // ✅ Récupérer les réalisations PUBLISHED depuis Neon
    const dbAchievements = await db.achievement.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        take: 12, // Limite raisonnable pour un carrousel
        include: {
            image: true,
            translations: true,
        },
    });

    // ✅ Transformer les données
    const items = dbAchievements
        .filter((item) => item.image?.url) // On garde seulement ceux qui ont une image
        .map((item) => {
            const translation = item.translations.find(
                (tr) => tr.locale === locale
            ) || item.translations[0];

            return {
                id: item.id,
                imageUrl: item.image!.url,
                title: translation?.title ?? "",
                location: translation?.location ?? "",
                description: translation?.description ?? "",
            };
        });

    // Si aucune réalisation, on n'affiche rien
    if (items.length === 0) return null;

    return (
        <section className="section bg-slate-50">
            <div className="container">
                {/* En-tête */}
                <div className="flex flex-col items-center text-center">
                    <span className="inline-flex w-fit items-center rounded-full border border-neutral-400/50 px-4 py-2 text-[12px] font-normal uppercase tracking-[0.14em] text-ink">
                        {t("badge")}
                    </span>
                    <h2 className="mt-5 max-w-[720px] text-[clamp(28px,4vw,48px)] leading-[1.12]">
                        {t("title")}{" "}
                        <span className="bg-linear-to-r from-primary to-ink bg-clip-text text-transparent">
                            {t("accent")}
                        </span>
                    </h2>
                </div>

                {/* Carrousel dynamique */}
                <AchievementsCarousel items={items} />
            </div>
        </section>
    );
}