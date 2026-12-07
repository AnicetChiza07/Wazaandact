import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRightIcon, HandshakeIcon } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/db";

type PartnersProps = {
    locale: string;
    showViewAll?: boolean;
    limit?: number;
};

export default async function Partners({
    locale,
    showViewAll = true,
    limit = 5, // Par défaut : 5 partenaires
}: PartnersProps) {
    // Utilisation de getTranslations (version serveur)
    const t = await getTranslations("Partners");

    // Récupérer les partenaires PUBLISHED depuis la base de données
    const partners = await db.partner.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: [
            { sortOrder: "asc" },
            { publishedAt: "desc" },
        ],
        take: limit, 
        include: {
            logo: true,
            translations: true,
        },
    });

    return (
        <section className="section bg-white">
            <div className="container">
                <div className="text-center">
                    <span className="inline-flex w-fit items-center rounded-full border border-neutral-400/50 px-4 py-2 text-[12px] font-normal uppercase tracking-[0.14em] text-ink">
                        {t("badge")}
                    </span>

                    <h2 className="mx-auto mt-5 max-w-[720px] text-[clamp(28px,4vw,48px)] leading-[1.12]">
                        {t("title")}{" "}
                        <span className="bg-linear-to-r from-primary to-ink bg-clip-text text-transparent">
                            {t("accent")}
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-[620px] text-[15px] leading-relaxed text-slate-600 min-[481px]:text-[16px]">
                        {t("description")}
                    </p>
                </div>

                {/* Message si aucun partenaire */}
                {partners.length === 0 ? (
                    <div className="mt-12 flex flex-col items-center justify-center py-16 text-center">
                        <HandshakeIcon size={64} className="mb-4 text-slate-300" />
                        <p className="text-lg text-slate-500">
                            {t("empty")}
                        </p>
                    </div>
                ) : (
                    // Affichage dynamique des partenaires
                    <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                        {partners.map((partner) => {
                            const translation = partner.translations.find(
                                (t) => t.locale === locale
                            );
                            const altText = translation?.name ?? "Partenaire";

                            return (
                                <div
                                    key={partner.id}
                                    className="group flex h-[140px] items-center justify-center rounded-[20px] border border-slate-200 bg-white p-6 transition-colors duration-300 hover:border-primary/60"
                                >
                                    {partner.logo ? (
                                        <Image
                                            src={partner.logo.url}
                                            alt={altText}
                                            width={180}
                                            height={90}
                                            sizes="(max-width: 640px) 40vw, (max-width: 1024px) 28vw, 18vw"
                                            className="max-h-[64px] max-w-[150px] object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                        />
                                    ) : (
                                        <HandshakeIcon
                                            size={48}
                                            className="text-slate-300"
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {showViewAll && partners.length > 0 && (
                    <div className="mt-10 flex justify-center">
                        <Link
                            href={`/${locale}/partners`}
                            className="group inline-flex w-fit items-center gap-3 rounded-full bg-primary py-[10px] pl-6 pr-[10px] text-[15px] font-semibold text-ink transition-all duration-300 hover:-translate-y-[2px] hover:brightness-110"
                        >
                            {t("viewAll")}
                            <span className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-ink text-white transition-transform duration-300 group-hover:translate-x-[2px]">
                                <ArrowRightIcon size={16} weight="bold" />
                            </span>
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}