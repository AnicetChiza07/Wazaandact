import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowLeftIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHero from "@/components/sections/PageHero";
import ArticleShare from "@/components/sections/ArticleShare";
import TipTapRenderer, { type TipTapDoc } from "@/components/TipTapRenderer";
import { db } from "@/lib/db";
import type { ContentLocale } from "@/generated/prisma/client";

export const instant = false;

function formatDate(dateString: string | null, locale: string) {
    if (!dateString) return "";
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(dateString));
}

// ✅ SEO dynamique
export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
    const { locale, slug } = await params;

    if (locale !== "fr" && locale !== "en") {
        return {};
    }

    const translation = await db.articleTranslation.findUnique({
        where: {
            locale_slug: {
                locale: locale as ContentLocale,
                slug,
            },
        },
        include: {
            article: {
                include: {
                    cover: true,
                },
            },
        },
    });

    if (!translation) {
        return {};
    }

    return {
        title: translation.seoTitle ?? translation.title,
        description: translation.seoDescription ?? translation.excerpt,
        openGraph: {
            title: translation.title,
            description: translation.excerpt ?? "",
            images: translation.article.cover?.url
                ? [{ url: translation.article.cover.url }]
                : [],
        },
    };
}

export default async function ArticlePage({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}) {
    const { locale, slug } = await params;

    // ✅ Vérifier que la locale est valide
    if (locale !== "fr" && locale !== "en") {
        notFound();
    }

    // ✅ Récupérer l'article par slug + locale
    const translation = await db.articleTranslation.findUnique({
        where: {
            locale_slug: {
                locale: locale as ContentLocale,
                slug,
            },
        },
        include: {
            article: {
                include: {
                    category: {
                        include: {
                            translations: true,
                        },
                    },
                    cover: true,
                },
            },
        },
    });

    if (!translation) {
        notFound();
    }

    const article = translation.article;
    const categoryName = article.category?.translations.find(
        (t) => t.locale === locale,
    )?.name;

    const t = await getTranslations({
        locale,
        namespace: "ArticlePage",
    });

    return (
        <>
            <PageHero
                image={article.cover?.url ?? "/images/post-2.jpg"}
                imageAlt={translation.title}
                currentPage={t("breadcrumb")}
                title={translation.title}
                accent=""
                description=""
                align="left"
                titleSize="article"
                topContent={
                    <div className="flex flex-col items-start gap-4">
                        <Link
                            href={`/${locale}/actualites`}
                            className="inline-flex items-center gap-2 text-[14px] font-medium text-white/85 transition-colors hover:text-primary"
                        >
                            <ArrowLeftIcon size={17} />
                            {t("backToNews")}
                        </Link>

                        <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-full border border-white/25 bg-ink/55 px-4 py-2.5 text-[13px] text-white/90 backdrop-blur-sm">
                            {categoryName && (
                                <span className="font-medium text-white">
                                    {categoryName}
                                </span>
                            )}

                            {categoryName && article.publishedAt && (
                                <span
                                    aria-hidden="true"
                                    className="h-1 w-1 shrink-0 rounded-full bg-white/60"
                                />
                            )}

                            {article.publishedAt && (
                                <time dateTime={article.publishedAt.toISOString()}>
                                    {formatDate(
                                        article.publishedAt.toISOString(),
                                        locale,
                                    )}
                                </time>
                            )}

                            {article.readMinutes && (
                                <span className="inline-flex items-center gap-1.5">
                                    <ClockIcon size={15} />
                                    {t("readTime", {
                                        minutes: article.readMinutes,
                                    })}
                                </span>
                            )}
                        </div>
                    </div>
                }
            />

            <article className="section bg-white">
                <div className="container">
                    <div className="mx-auto max-w-[820px]">
                        {/* ✅ Rendu du contenu TipTap */}
                        <TipTapRenderer
                            doc={translation.contentJson as TipTapDoc | null}
                        />

                        <div className="mt-12 border-t border-slate-200 pt-6">
                            <ArticleShare
                                title={translation.title}
                                copyLabel={t("copyLink")}
                                copiedLabel={t("copied")}
                                shareLabel={t("shareArticle")}
                            />
                        </div>
                    </div>
                </div>
            </article>
        </>
    );
}