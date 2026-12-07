import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    ClockIcon,
} from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/db";

/** « 7 Nov. » : jour + mois abrégé, selon la langue de la page */
function shortDate(dateString: string | null, locale: string) {
    if (!dateString) return "";
    const parts = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
    }).formatToParts(new Date(dateString));

    return parts
        .map((part) =>
            part.type === "month"
                ? part.value.charAt(0).toUpperCase() + part.value.slice(1)
                : part.value,
        )
        .join("")
        .trim();
}

/** « 20 Oct. 2026 » : pour les petites cartes */
function dateWithYear(dateString: string | null, locale: string) {
    if (!dateString) return "";
    const parts = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).formatToParts(new Date(dateString));

    return parts
        .map((part) =>
            part.type === "month"
                ? part.value.charAt(0).toUpperCase() + part.value.slice(1)
                : part.value,
        )
        .join("")
        .trim();
}

/** Style des cartes de droite */
const side = {
    card: "border border-slate-200 bg-slate-50",
    category: "text-primary",
    title: "text-ink group-hover:text-primary",
    excerpt: "text-slate-600",
    date: "text-slate-500",
    link: "text-ink",
    ring: "border-slate-200",
};

// Type pour les articles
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

export default async function BlogPreview({
    locale,
}: {
    locale: string;
}) {
    const t = await getTranslations("BlogPreview");

    // ✅ Récupérer les 3 derniers articles PUBLISHED depuis Neon
    const articles = await db.article.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: [
            { publishedAt: "desc" },
            { createdAt: "desc" },
        ],
        take: 3,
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

    // ✅ Transformer les données
    const posts: ArticleData[] = articles.map((article) => {
        const translation = article.translations.find(
            (t) => t.locale === locale,
        );
        const categoryName = article.category?.translations.find(
            (t) => t.locale === locale,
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

    // ✅ Si aucun article, ne rien afficher
    if (posts.length === 0) {
        return null;
    }

    const [featured, ...others] = posts;

    return (
        <section className="section bg-white">
            <div className="container">
                {/* En-tête */}
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div>
                        <span className="inline-flex w-fit items-center rounded-full border border-neutral-400/50 px-4 py-2 text-[12px] font-normal uppercase tracking-[0.14em] text-ink">
                            {t("badge")}
                        </span>
                        <h2 className="mt-5 max-w-[640px] text-[clamp(28px,4vw,48px)] leading-[1.12]">
                            {t("title")}{" "}
                            <span className="bg-linear-to-r from-primary to-ink bg-clip-text text-transparent">
                                {t("accent")}
                            </span>
                        </h2>
                    </div>
                </div>

                <div className="mt-10 grid gap-5 min-[481px]:mt-14 lg:grid-cols-[1.1fr_1fr]">
                    {/* Article à la une */}
                    <Link
                        href={`/${locale}/actualites/${featured.slug}`}
                        className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[28px] bg-ink lg:min-h-[500px]"
                    >
                        {featured.imageUrl ? (
                            <Image
                                src={featured.imageUrl}
                                alt=""
                                fill
                                sizes="(min-width: 1024px) 55vw, 100vw"
                                priority
                                className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-slate-700" />
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-black/25" />

                        {/* Haut : catégorie à gauche, date à droite */}
                        <div className="relative flex items-start justify-between gap-3 p-5 min-[481px]:p-7">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center rounded-full bg-primary px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink">
                                    {t("featured")}
                                </span>
                                {featured.category && (
                                    <span className="inline-flex items-center rounded-full border border-neutral-300/50 bg-black/35 px-4 py-2 text-[12px] text-white backdrop-blur-md">
                                        {featured.category}
                                    </span>
                                )}
                            </div>

                            {featured.publishedAt && (
                                <time
                                    dateTime={featured.publishedAt}
                                    className="inline-flex shrink-0 items-center rounded-full border border-neutral-300/50 bg-white/15 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-md"
                                >
                                    {shortDate(featured.publishedAt, locale)}
                                </time>
                            )}
                        </div>

                        {/* Bas : texte directement sur l'image */}
                        <div className="relative p-5 min-[481px]:p-7">
                            {/* ✅ Titre limité à 2 lignes */}
                            <h3 className="max-w-[560px] line-clamp-2 text-[clamp(22px,2.4vw,32px)] leading-[1.15] text-white">
                                {featured.title}
                            </h3>

                            <p className="mt-3 line-clamp-2 max-w-[520px] text-[15px] leading-relaxed text-white/75">
                                {featured.excerpt}
                            </p>

                            {/* ✅ Footer : temps de lecture à gauche, icône à droite */}
                            <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/20 pt-5">
                                {featured.readMinutes ? (
                                    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-white/85">
                                        <ClockIcon size={15} />
                                        {t("readTime", {
                                            minutes: featured.readMinutes,
                                        })}
                                    </span>
                                ) : (
                                    <span />
                                )}

                                <span className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white text-ink transition-all duration-300 group-hover:rotate-45 group-hover:bg-primary group-hover:text-white">
                                    <ArrowUpRightIcon size={20} weight="bold" />
                                </span>
                            </div>
                        </div>
                    </Link>

                    {/* Articles suivants + bouton */}
                    {others.length > 0 && (
                        <div className="flex flex-col gap-6">
                            <ul className="grid flex-1 gap-5 lg:grid-rows-2">
                                {others.map((post) => {
                                    const style = side;

                                    return (
                                        <li key={post.id} className="flex">
                                            <Link
                                                href={`/${locale}/actualites/${post.slug}`}
                                                className={`group relative flex w-full flex-col overflow-hidden rounded-[28px] min-[481px]:flex-row ${style.card}`}
                                            >
                                                {/* Cercles décoratifs */}
                                                <span
                                                    aria-hidden="true"
                                                    className={`pointer-events-none absolute -bottom-24 -right-24 h-[260px] w-[260px] rounded-full border border-dashed ${style.ring}`}
                                                />
                                                <span
                                                    aria-hidden="true"
                                                    className={`pointer-events-none absolute -bottom-12 -right-12 h-[160px] w-[160px] rounded-full border ${style.ring}`}
                                                />

                                                {/* Photo collée au bord de la carte */}
                                                <span className="relative h-[190px] shrink-0 overflow-hidden bg-black/20 min-[481px]:h-auto min-[481px]:w-[180px] lg:w-[190px]">
                                                    {post.imageUrl ? (
                                                        <Image
                                                            src={post.imageUrl}
                                                            alt=""
                                                            fill
                                                            sizes="(min-width: 481px) 190px, 100vw"
                                                            className="object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                                                        />
                                                    ) : (
                                                        <div className="absolute inset-0 bg-slate-300" />
                                                    )}
                                                    {post.publishedAt && (
                                                        <time
                                                            dateTime={post.publishedAt}
                                                            className="absolute right-2.5 top-2.5 inline-flex items-center rounded-full bg-white px-3 py-1 text-[12px] font-medium text-ink"
                                                        >
                                                            {shortDate(
                                                                post.publishedAt,
                                                                locale,
                                                            )}
                                                        </time>
                                                    )}
                                                </span>

                                                {/* Texte */}
                                                <span className="relative flex flex-1 flex-col p-5">
                                                    {post.category && (
                                                        <span
                                                            className={`text-[12px] font-semibold uppercase tracking-[0.12em] ${style.category}`}
                                                        >
                                                            {post.category}
                                                        </span>
                                                    )}

                                                    <span
                                                        className={`mt-2 line-clamp-2 font-display text-[clamp(18px,1.7vw,22px)] font-semibold leading-[1.22] ${style.title}`}
                                                    >
                                                        {post.title}
                                                    </span>

                                                    <span
                                                        className={`mt-2 line-clamp-2 text-[14px] leading-relaxed ${style.excerpt}`}
                                                    >
                                                        {post.excerpt}
                                                    </span>

                                                    <span className="mt-auto flex items-center justify-between gap-4 pt-4">
                                                        {post.publishedAt && (
                                                            <time
                                                                dateTime={post.publishedAt}
                                                                className={`text-[13px] ${style.date}`}
                                                            >
                                                                {dateWithYear(
                                                                    post.publishedAt,
                                                                    locale,
                                                                )}
                                                            </time>
                                                        )}
                                                        <span
                                                            className={`inline-flex items-center gap-2 text-[14px] font-medium ${style.link}`}
                                                        >
                                                            {t("readMore")}
                                                            <ArrowUpRightIcon
                                                                size={15}
                                                                weight="bold"
                                                                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                                            />
                                                        </span>
                                                    </span>
                                                </span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>

                            <Link
                                href={`/${locale}/actualites`}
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
            </div>
        </section>
    );
}