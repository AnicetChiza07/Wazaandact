import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
    ArrowLeftIcon,
    ArrowUpRightIcon,
    FilePdfIcon,
} from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHero from "@/components/sections/PageHero";
import TipTapRenderer, { type TipTapDoc } from "@/components/TipTapRenderer";
import DownloadPdfButton from "@/components/DownloadPdfButton";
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

/* ------------------------------------------------------------------ */
/* SEO dynamique                                                       */
/* ------------------------------------------------------------------ */

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
    const { locale, slug } = await params;

    if (locale !== "fr" && locale !== "en") return {};

    const translation = await db.reportTranslation.findUnique({
        where: {
            locale_slug: {
                locale: locale as ContentLocale,
                slug,
            },
        },
        include: {
            report: {
                select: {
                    status: true,
                },
            },
        },
    });

    // 🔒 Sécurité : les brouillons ne sont jamais visibles publiquement
    if (!translation || translation.report.status === "DRAFT") return {};

    return {
        title: `${translation.title} | Waza and Act`,
        description: translation.summary ?? "",
        openGraph: {
            title: translation.title,
            description: translation.summary ?? "",
            type: "article",
        },
    };
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default async function ReportDetailPage({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}) {
    const { locale, slug } = await params;

    if (locale !== "fr" && locale !== "en") {
        notFound();
    }

    // ✅ Récupérer le rapport par slug + locale
    const translation = await db.reportTranslation.findUnique({
        where: {
            locale_slug: {
                locale: locale as ContentLocale,
                slug,
            },
        },
        include: {
            report: {
                include: {
                    category: {
                        include: {
                            translations: true,
                        },
                    },
                    pdf: true,
                },
            },
        },
    });

    // 🔒 Sécurité : les brouillons ne sont jamais visibles publiquement
    if (!translation || translation.report.status === "DRAFT") {
        notFound();
    }

    const report = translation.report;
    const categoryName = report.category?.translations.find(
        (t) => t.locale === locale,
    )?.name;

    const t = await getTranslations({
        locale,
        namespace: "ReportsPage",
    });

    return (
        <>
            <PageHero
                image="/images/post-2.jpg"
                imageAlt=""
                currentPage={t("hero.breadcrumb")}
                title={translation.title}
                accent=""
                description=""
                align="left"
                titleSize="article"
                topContent={
                    <div className="flex flex-col items-start gap-4">
                        <Link
                            href={`/${locale}/rapports`}
                            className="inline-flex items-center gap-2 text-[14px] font-medium text-white/85 transition-colors hover:text-primary"
                        >
                            <ArrowLeftIcon size={17} />
                            {t("backToReports")}
                        </Link>

                        <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-full border border-white/25 bg-ink/55 px-4 py-2.5 text-[13px] text-white/90 backdrop-blur-sm">
                            {categoryName && (
                                <span className="font-medium text-white">
                                    {categoryName}
                                </span>
                            )}

                            {categoryName && report.publishedAt && (
                                <span
                                    aria-hidden="true"
                                    className="h-1 w-1 shrink-0 rounded-full bg-white/60"
                                />
                            )}

                            {report.publishedAt && (
                                <time dateTime={report.publishedAt.toISOString()}>
                                    {formatDate(
                                        report.publishedAt.toISOString(),
                                        locale,
                                    )}
                                </time>
                            )}
                        </div>
                    </div>
                }
            />

            <section className="section bg-white">
                <div className="container">
                    <div className="mx-auto max-w-[1000px]">
                        {/* Résumé et téléchargement */}
                        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                            <div>
                                <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-primary">
                                    {t("documentDetails")}
                                </span>

                                <h2 className="mt-3 font-display text-[clamp(24px,3vw,34px)] leading-tight text-ink">
                                    {t("aboutDocument")}
                                </h2>

                                {translation.summary && (
                                    <p className="mt-4 max-w-[640px] text-[15px] leading-relaxed text-slate-600 min-[481px]:text-[16px]">
                                        {translation.summary}
                                    </p>
                                )}
                            </div>

                            {report.pdf?.url && (
                                <DownloadPdfButton
                                    href={report.pdf.url}
                                    fileName={
                                        report.pdf.fileName ??
                                        `rapport-${translation.slug}`
                                    }
                                    fileSizeBytes={report.pdf.sizeBytes}
                                    downloadLabel={t("downloadPdf")}
                                    pdfLabel="PDF"
                                />
                            )}
                        </div>

                        {/* Contenu détaillé (TipTap) */}
                        {translation.contentJson && (
                            <div className="mt-12">
                                <TipTapRenderer
                                    doc={translation.contentJson as TipTapDoc | null}
                                />
                            </div>
                        )}

                        {/* Aperçu du PDF */}
                        {report.pdf?.url && (
                            <div className="mt-10 overflow-hidden rounded-[24px] border border-slate-200 bg-slate-50">
                                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 min-[481px]:px-7">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-ink">
                                            <FilePdfIcon size={20} />
                                        </span>

                                        <div>
                                            <h3 className="text-[14px] font-semibold text-ink">
                                                {t("previewTitle")}
                                            </h3>
                                            <p className="mt-0.5 text-[12px] text-slate-500">
                                                PDF
                                            </p>
                                        </div>
                                    </div>

                                    <a
                                        href={report.pdf.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-[13px] font-medium text-ink transition-colors hover:text-primary"
                                    >
                                        {t("openInNewTab")}
                                        <ArrowUpRightIcon size={15} />
                                    </a>
                                </div>

                                <iframe
                                    src={report.pdf.url}
                                    title={translation.title}
                                    className="h-[70vh] min-h-[520px] w-full bg-white"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}