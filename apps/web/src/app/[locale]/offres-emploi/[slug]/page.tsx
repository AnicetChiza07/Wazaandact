import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
    ArrowLeftIcon,
    BriefcaseIcon,
    CalendarBlankIcon,
    DownloadSimpleIcon,
    MapPinLineIcon,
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

    const translation = await db.jobTranslation.findUnique({
        where: {
            locale_slug: {
                locale: locale as ContentLocale,
                slug,
            },
        },
        include: {
            job: {
                select: {
                    status: true,
                },
            },
        },
    });

    // 🔒 Sécurité : aucun brouillon ne doit être référencé
    if (!translation || translation.job.status === "DRAFT") return {};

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

export default async function JobDetailPage({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}) {
    const { locale, slug } = await params;

    if (locale !== "fr" && locale !== "en") {
        notFound();
    }

    // ✅ Récupérer l'offre par slug + locale
    const translation = await db.jobTranslation.findUnique({
        where: {
            locale_slug: {
                locale: locale as ContentLocale,
                slug,
            },
        },
        include: {
            job: {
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
    if (!translation || translation.job.status === "DRAFT") {
        notFound();
    }

    const job = translation.job;
    const isClosed = job.status === "CLOSED";

    const categoryName = job.category?.translations.find(
        (t) => t.locale === locale,
    )?.name;

    const t = await getTranslations({ locale, namespace: "JobDetail" });
    const jobsT = await getTranslations({ locale, namespace: "JobsPage" });

    // ✅ Offres similaires (uniquement si une catégorie existe)
    const relatedJobs = job.categoryId
        ? await db.job.findMany({
              where: {
                  status: "PUBLISHED",
                  categoryId: job.categoryId,
                  id: { not: job.id },
              },
              take: 3,
              orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
              include: {
                  translations: true,
              },
          })
        : [];

    const relatedJobsData = relatedJobs
        .map((relatedJob) => {
            const relatedTranslation = relatedJob.translations.find(
                (item) => item.locale === locale,
            );
            return {
                id: relatedJob.id,
                slug: relatedTranslation?.slug ?? "",
                title: relatedTranslation?.title ?? "",
                summary: relatedTranslation?.summary ?? "",
            };
        })
        .filter((item) => item.slug && item.title);

    return (
        <>
            <PageHero
                image="/images/about.jpg"
                imageAlt=""
                currentPage={jobsT("hero.breadcrumb")}
                title={translation.title}
                accent=""
                description=""
                align="left"
                titleSize="article"
                topContent={
                    <Link
                        href={`/${locale}/offres-emploi`}
                        className="inline-flex items-center gap-2 text-[14px] font-medium text-white/85 transition-colors hover:text-primary"
                    >
                        <ArrowLeftIcon size={17} />
                        {t("allJobs")}
                    </Link>
                }
            />

            {isClosed && (
                <div className="border-b border-red-500/20 bg-red-500/10">
                    <div className="container py-4 text-center">
                        <p className="text-[14px] font-medium text-red-700">
                            {t("closedNotice")}
                        </p>
                    </div>
                </div>
            )}

            <section className="section bg-white">
                <div className="container">
                    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
                        {/* Description complète (TipTap) */}
                        <article className="order-2 min-w-0 lg:order-1">
                            <TipTapRenderer
                                doc={translation.contentJson as TipTapDoc | null}
                            />
                        </article>

                        {/* Panneau d'informations et de téléchargement */}
                        <aside className="order-1 lg:sticky lg:top-28 lg:order-2">
                            <div className="relative overflow-hidden rounded-[24px] bg-linear-to-br from-ink via-ink to-ink-soft p-6 text-white min-[481px]:p-7">
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -bottom-24 -right-20 h-[250px] w-[250px] rounded-full border border-dashed border-white/15"
                                />
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -bottom-14 -right-10 h-[150px] w-[150px] rounded-full border border-white/10"
                                />

                                <div className="relative">
                                    {categoryName && (
                                        <span className="inline-flex rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-ink">
                                            {categoryName}
                                        </span>
                                    )}

                                    <dl className="mt-6 space-y-5">
                                        {job.publishedAt && (
                                            <div>
                                                <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                    <CalendarBlankIcon size={16} />
                                                    {t("publishedAt")}
                                                </dt>
                                                <dd className="mt-1 text-[14px] text-white">
                                                    {formatDate(
                                                        job.publishedAt.toISOString(),
                                                        locale,
                                                    )}
                                                </dd>
                                            </div>
                                        )}

                                        {job.deadline && (
                                            <div>
                                                <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                    <CalendarBlankIcon size={16} />
                                                    {t("deadline")}
                                                </dt>
                                                <dd className="mt-1 text-[14px] text-white">
                                                    {formatDate(
                                                        job.deadline.toISOString(),
                                                        locale,
                                                    )}
                                                </dd>
                                            </div>
                                        )}

                                        {translation.location && (
                                            <div>
                                                <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                    <MapPinLineIcon size={16} />
                                                    {t("location")}
                                                </dt>
                                                <dd className="mt-1 text-[14px] text-white">
                                                    {translation.location}
                                                </dd>
                                            </div>
                                        )}

                                        {translation.contractType && (
                                            <div>
                                                <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                    <BriefcaseIcon size={16} />
                                                    {t("contractType")}
                                                </dt>
                                                <dd className="mt-1 text-[14px] text-white">
                                                    {translation.contractType}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>

                                    <div className="mt-7 border-t border-white/15 pt-6">
                                        {!isClosed && job.pdf?.url ? (
                                            <DownloadPdfButton
                                                href={job.pdf.url}
                                                fileName={
                                                    job.pdf.fileName ??
                                                    `offre-${translation.slug}`
                                                }
                                                fileSizeBytes={job.pdf.sizeBytes}
                                                downloadLabel={t("downloadOffer")}
                                                pdfLabel="PDF"
                                            />
                                        ) : (
                                            <button
                                                type="button"
                                                disabled
                                                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-slate-300 px-5 py-3 text-[14px] font-semibold text-slate-600"
                                            >
                                                <DownloadSimpleIcon size={18} />
                                                {isClosed
                                                    ? t("closed")
                                                    : t("pdfUnavailable")}
                                            </button>
                                        )}

                                        <p className="mt-3 text-[12px] leading-relaxed text-white/60">
                                            {t("applicationInstructions")}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* Autres offres de la même catégorie */}
                    {relatedJobsData.length > 0 && (
                        <div className="mt-16 border-t border-slate-200 pt-10">
                            <h2 className="font-display text-[clamp(24px,3vw,34px)] font-semibold text-ink">
                                {t("relatedJobs")}
                            </h2>

                            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {relatedJobsData.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={`/${locale}/offres-emploi/${item.slug}`}
                                        className="group rounded-[20px] border border-slate-200 p-5 transition-colors hover:border-primary/60"
                                    >
                                        {categoryName && (
                                            <span className="text-[12px] font-medium text-primary">
                                                {categoryName}
                                            </span>
                                        )}
                                        <h3 className="mt-2 font-display text-[18px] font-semibold leading-snug text-ink transition-colors group-hover:text-primary">
                                            {item.title}
                                        </h3>
                                        {item.summary && (
                                            <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-slate-600">
                                                {item.summary}
                                            </p>
                                        )}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}