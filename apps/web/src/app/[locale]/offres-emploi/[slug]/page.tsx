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
import PageHero from "@/components/sections/PageHero";
import { getJobBySlug, jobs, type Locale } from "@/data/jobs";

export const instant = false;

function formatDate(date: string, locale: Locale) {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(`${date}T12:00:00`));
}

function formatFileSize(bytes: number, locale: Locale) {
    const size = bytes / 1024;
    const number = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        maximumFractionDigits: 0,
    }).format(size);

    return `${number} Ko`;
}

export function generateStaticParams() {
    return jobs.flatMap((job) => [
        { slug: job.slug.fr },
        { slug: job.slug.en },
    ]);
}

export default async function JobDetailPage({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}) {
    const { locale: rawLocale, slug } = await params;
    const locale: Locale = rawLocale === "en" ? "en" : "fr";
    const job = getJobBySlug(slug, locale);

    if (!job) {
        notFound();
    }

    const t = await getTranslations({
        locale,
        namespace: "JobDetail",
    });
    const jobsT = await getTranslations({
        locale,
        namespace: "JobsPage",
    });

    const title = job.title[locale];
    const relatedJobs = jobs
        .filter(
            (item) =>
                item.category === job.category &&
                item.slug[locale] !== job.slug[locale],
        )
        .slice(0, 3);

    return (
        <>
            <PageHero
                image="/images/about.jpg"
                imageAlt=""
                currentPage={jobsT("hero.breadcrumb")}
                title={title}
                accent=""
                description=""
                align="left"
                titleSize="compact"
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

            {job.status === "closed" && (
                <div className="border-b border-red-500/20 bg-red-500/10">
                    <div className="container text-center py-4">
                        <p className="text-[14px] font-medium text-red-700">
                            {t("closedNotice")}
                        </p>
                    </div>
                </div>
            )}

            <section className="section bg-white">
                <div className="container">
                    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
                        {/* Description */}
                        <article className="order-2 min-w-0 lg:order-1">
                            <div className="space-y-9">
                                {job.sections.map((section, index) => (
                                    <section key={index}>
                                        <h2 className="font-display text-[clamp(22px,2.5vw,30px)] font-semibold leading-tight text-ink">
                                            {section.heading[locale]}
                                        </h2>

                                        {section.paragraphs?.[locale]?.length && (
                                            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-600">
                                                {section.paragraphs[locale].map(
                                                    (paragraph, paragraphIndex) => (
                                                        <p key={paragraphIndex}>
                                                            {paragraph}
                                                        </p>
                                                    ),
                                                )}
                                            </div>
                                        )}

                                        {section.bullets?.[locale]?.length && (
                                            <ul className="mt-4 space-y-3">
                                                {section.bullets[locale].map(
                                                    (item, itemIndex) => (
                                                        <li
                                                            key={itemIndex}
                                                            className="flex gap-3 text-[15px] leading-relaxed text-slate-600"
                                                        >
                                                            <span
                                                                aria-hidden="true"
                                                                className="mt-[10px] h-2 w-2 shrink-0 rounded-full bg-primary"
                                                            />
                                                            <span>{item}</span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        )}
                                    </section>
                                ))}
                            </div>
                        </article>

                        {/* Panneau d’informations et de téléchargement */}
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
                                    <span className="inline-flex rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-ink">
                                        {jobsT(`categories.${job.category}`)}
                                    </span>

                                    <dl className="mt-6 space-y-5">
                                        <div>
                                            <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                <CalendarBlankIcon size={16} />
                                                {t("publishedAt")}
                                            </dt>
                                            <dd className="mt-1 text-[14px] text-white">
                                                {formatDate(
                                                    job.publishedAt,
                                                    locale,
                                                )}
                                            </dd>
                                        </div>

                                        <div>
                                            <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                <CalendarBlankIcon size={16} />
                                                {t("deadline")}
                                            </dt>
                                            <dd className="mt-1 text-[14px] text-white">
                                                {formatDate(
                                                    job.deadline,
                                                    locale,
                                                )}
                                            </dd>
                                        </div>

                                        {job.location && (
                                            <div>
                                                <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                    <MapPinLineIcon size={16} />
                                                    {t("location")}
                                                </dt>
                                                <dd className="mt-1 text-[14px] text-white">
                                                    {job.location[locale]}
                                                </dd>
                                            </div>
                                        )}

                                        {job.contractType && (
                                            <div>
                                                <dt className="inline-flex items-center gap-2 text-[12px] text-white/55">
                                                    <BriefcaseIcon size={16} />
                                                    {t("contractType")}
                                                </dt>
                                                <dd className="mt-1 text-[14px] text-white">
                                                    {job.contractType[locale]}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>

                                    <div className="mt-7 border-t border-white/15 pt-6">
                                        {job.status === "open" && job.pdfUrl ? (
                                            <a
                                                href={job.pdfUrl}
                                                download
                                                className="group inline-flex w-full items-center justify-between gap-3 rounded-full bg-primary py-3 pl-5 pr-3 text-[14px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:brightness-110"
                                            >
                                                <span className="inline-flex items-center gap-2">
                                                    <DownloadSimpleIcon
                                                        size={18}
                                                    />
                                                    {t("downloadOffer")}
                                                </span>
                                                <span className="rounded-full bg-ink/10 px-3 py-1 text-[11px]">
                                                    PDF
                                                    {job.pdfSizeBytes
                                                        ? ` · ${formatFileSize(
                                                              job.pdfSizeBytes,
                                                              locale,
                                                          )}`
                                                        : ""}
                                                </span>
                                            </a>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled
                                                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-slate-300 px-5 py-3 text-[14px] font-semibold text-slate-600"
                                            >
                                                <DownloadSimpleIcon size={18} />
                                                {job.status === "closed"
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
                    {relatedJobs.length > 0 && (
                        <div className="mt-16 border-t border-slate-200 pt-10">
                            <h2 className="font-display text-[clamp(24px,3vw,34px)] font-semibold text-ink">
                                {t("relatedJobs")}
                            </h2>

                            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {relatedJobs.map((item) => (
                                    <Link
                                        key={item.slug[locale]}
                                        href={`/${locale}/offres-emploi/${item.slug[locale]}`}
                                        className="group rounded-[20px] border border-slate-200 p-5 transition-colors hover:border-primary/60"
                                    >
                                        <span className="text-[12px] font-medium text-primary">
                                            {jobsT(
                                                `categories.${item.category}`,
                                            )}
                                        </span>
                                        <h3 className="mt-2 font-display text-[18px] font-semibold leading-snug text-ink transition-colors group-hover:text-primary">
                                            {item.title[locale]}
                                        </h3>
                                        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-slate-600">
                                            {item.summary[locale]}
                                        </p>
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