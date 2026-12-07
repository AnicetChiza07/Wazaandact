"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    ArrowUpRightIcon,
    CalendarBlankIcon,
    FileTextIcon,
} from "@phosphor-icons/react";

const JOBS_PER_PAGE = 9;

// Types pour les données
type JobData = {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    categoryId: string;
    deadline: string | null;
    status: string;
    pdfUrl: string | null;
};

type CategoryData = {
    id: string;
    name: string;
};

function formatDate(dateString: string | null, locale: string) {
    if (!dateString) return "";
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(dateString));
}

export default function JobsListing({
    jobs,
    categories,
    locale,
}: {
    jobs: JobData[];
    categories: CategoryData[];
    locale: string;
}) {
    const t = useTranslations("JobsPage");
    const [activeCategory, setActiveCategory] = useState<string>("all");
    const [currentPage, setCurrentPage] = useState(1);

    const filteredJobs = useMemo(() => {
        if (activeCategory === "all") {
            return jobs;
        }
        return jobs.filter((job) => job.categoryId === activeCategory);
    }, [activeCategory, jobs]);

    const totalPages = Math.ceil(filteredJobs.length / JOBS_PER_PAGE);
    const startIndex = (currentPage - 1) * JOBS_PER_PAGE;
    const visibleJobs = filteredJobs.slice(
        startIndex,
        startIndex + JOBS_PER_PAGE,
    );

    function selectCategory(category: string) {
        setActiveCategory(category);
        setCurrentPage(1);
    }

    function countForCategory(category: string) {
        if (category === "all") {
            return jobs.length;
        }
        return jobs.filter((job) => job.categoryId === category).length;
    }

    return (
        <section className="section bg-slate-50">
            <div className="container">
                {/* Filtres et nombres d'offres */}
                <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <button
                        type="button"
                        aria-pressed={activeCategory === "all"}
                        onClick={() => selectCategory("all")}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-3 text-[13px] font-semibold transition-colors ${
                            activeCategory === "all"
                                ? "border-ink bg-ink text-white"
                                : "border-slate-200 bg-white text-ink hover:border-primary"
                        }`}
                    >
                        {t("allCategories")}
                        <span
                            className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] ${
                                activeCategory === "all"
                                    ? "bg-white/15 text-white"
                                    : "bg-slate-100 text-slate-600"
                            }`}
                        >
                            {countForCategory("all")}
                        </span>
                    </button>

                    {categories.map((category) => (
                        <button
                            key={category.id}
                            type="button"
                            aria-pressed={activeCategory === category.id}
                            onClick={() => selectCategory(category.id)}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-3 text-[13px] font-semibold transition-colors ${
                                activeCategory === category.id
                                    ? "border-ink bg-ink text-white"
                                    : "border-slate-200 bg-white text-ink hover:border-primary"
                            }`}
                        >
                            {category.name}
                            <span
                                className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] ${
                                    activeCategory === category.id
                                        ? "bg-white/15 text-white"
                                        : "bg-slate-100 text-slate-600"
                                }`}
                            >
                                {countForCategory(category.id)}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Grille des offres */}
                {visibleJobs.length > 0 ? (
                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {visibleJobs.map((job) => (
                            <JobCard
                                key={job.id}
                                job={job}
                                locale={locale}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="mt-8 rounded-[24px] border border-slate-200 bg-white p-7">
                        <h2 className="font-display text-[23px] font-semibold text-ink">
                            {t("emptyTitle")}
                        </h2>
                        <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                            {t("emptyDescription")}
                        </p>
                        <button
                            type="button"
                            onClick={() => selectCategory("all")}
                            className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-ink transition-colors hover:text-primary"
                        >
                            {t("showAll")}
                            <ArrowRightIcon size={16} />
                        </button>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <nav
                        aria-label={t("paginationLabel")}
                        className="mt-10 flex flex-wrap items-center justify-center gap-2"
                    >
                        <button
                            type="button"
                            aria-label={t("previousPage")}
                            disabled={currentPage === 1}
                            onClick={() =>
                                setCurrentPage((page) => Math.max(1, page - 1))
                            }
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-ink transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ArrowLeftIcon size={17} />
                        </button>

                        {Array.from(
                            { length: totalPages },
                            (_, index) => index + 1,
                        ).map((page) => (
                            <button
                                key={page}
                                type="button"
                                aria-current={
                                    currentPage === page ? "page" : undefined
                                }
                                aria-label={t("goToPage", { page })}
                                onClick={() => setCurrentPage(page)}
                                className={`flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-[14px] font-medium transition-colors ${
                                    currentPage === page
                                        ? "border-primary bg-primary text-ink"
                                        : "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-ink"
                                }`}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            type="button"
                            aria-label={t("nextPage")}
                            disabled={currentPage === totalPages}
                            onClick={() =>
                                setCurrentPage((page) =>
                                    Math.min(totalPages, page + 1),
                                )
                            }
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-ink transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ArrowRightIcon size={17} />
                        </button>
                    </nav>
                )}
            </div>
        </section>
    );
}

function JobCard({
    job,
    locale,
}: {
    job: JobData;
    locale: string;
}) {
    const t = useTranslations("JobsPage");

    return (
        <Link
            href={`/${locale}/offres-emploi/${job.slug}`}
            className="group flex min-h-[300px] flex-col rounded-[24px] border border-slate-200 bg-white p-5 transition-colors duration-300 hover:border-primary/60 min-[481px]:p-6"
        >
            <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-ink transition-colors group-hover:bg-primary">
                    <FileTextIcon size={21} />
                </span>

                {job.category && (
                    <span className="rounded-full bg-primary/10 px-3 py-1.5 text-[12px] font-semibold text-ink">
                        {job.category}
                    </span>
                )}

                {job.status === "CLOSED" && (
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[12px] font-medium text-slate-500">
                        {t("closed")}
                    </span>
                )}
            </div>

            <h2 className="mt-5 font-display text-[20px] font-semibold leading-snug text-ink transition-colors group-hover:text-primary">
                {job.title}
            </h2>

            <p className="mt-3 line-clamp-2 text-[14px] leading-relaxed text-slate-600">
                {job.summary}
            </p>

            <div className="mt-auto flex flex-col border-t border-slate-100 pt-5">
                {job.deadline && (
                    <span className="inline-flex items-center gap-2 text-[13px] text-slate-500">
                        <CalendarBlankIcon size={16} />
                        <span>{t("deadline")} :</span>
                        <time dateTime={job.deadline}>
                            {formatDate(job.deadline, locale)}
                        </time>
                    </span>
                )}

                <span className="mt-3 inline-flex items-center gap-2 text-[13px] font-semibold text-ink transition-colors group-hover:text-primary">
                    {t("readMore")}
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-ink">
                        <ArrowUpRightIcon size={15} weight="bold" />
                    </span>
                </span>
            </div>
        </Link>
    );
}