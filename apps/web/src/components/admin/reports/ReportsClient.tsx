"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    PlusIcon,
    PencilSimpleIcon,
    TrashIcon,
    EyeIcon,
    EyeSlashIcon,
    CircleNotchIcon,
    XIcon,
    WarningIcon,
    ClockIcon,
    FileTextIcon,
    FileArrowUpIcon,
    DownloadSimpleIcon,
} from "@phosphor-icons/react";
import {
    STATUS_CONFIG,
    FILTER_OPTIONS,
    formatFileSize,
    type FilterValue,
} from "@/lib/report-helpers";
import type { ContentStatus } from "@/generated/prisma/client";
import {
    createReport,
    updateReport,
    deleteReport,
    toggleReportStatus,
} from "@/app/(admin-panel)/admin/reports/actions";
import { useToast } from "@/components/admin/ToastProvider";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useUploadThing } from "@/app/api/uploadthing/client";

type ReportRow = {
    id: string;
    titleFr: string;
    titleEn: string;
    summaryFr: string;
    summaryEn: string;
    contentJsonFr: Record<string, unknown> | null;
    contentJsonEn: Record<string, unknown> | null;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: Date | null;
    createdAt: Date;
    categoryId: string | null;
    categoryName: string;
    pdfUrl: string | null;
    pdfFileName: string | null;
    pdfSizeBytes: number | null;
};

type CategoryOption = {
    id: string;
    name: string;
};

type Props = {
    initialReports: ReportRow[];
    initialCategories: CategoryOption[];
    initialFilter: string;
    currentUserId: string; // ✅ AJOUTÉ
};

const FALLBACK_STATUS = { label: "Inconnu", color: "text-slate-600", bgColor: "bg-slate-100" };

export function ReportsClient({ initialReports, initialCategories, initialFilter, currentUserId }: Props) { // ✅ AJOUTÉ currentUserId
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const [filter, setFilter] = useState<string>(initialFilter);
    const [reports, setReports] = useState<ReportRow[]>(initialReports);

    const [formOpen, setFormOpen] = useState(false);
    const [editingReport, setEditingReport] = useState<ReportRow | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ReportRow | null>(null);

    const handleFilterChange = (newFilter: FilterValue) => {
        setFilter(newFilter);
        const params = new URLSearchParams(searchParams.toString());
        if (newFilter === "all") {
            params.delete("filter");
        } else {
            params.set("filter", newFilter);
        }
        startTransition(() => {
            router.push(`/admin/reports?${params.toString()}`);
        });
    };

    if (filter !== initialFilter) {
        setFilter(initialFilter);
        setReports(initialReports);
    } else if (reports !== initialReports) {
        setReports(initialReports);
    }

    const openCreateForm = () => {
        setEditingReport(null);
        setFormOpen(true);
    };

    const openEditForm = (report: ReportRow) => {
        setEditingReport(report);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingReport(null);
    };

    const handleToggleStatus = async (reportId: string, currentStatus: ContentStatus) => {
        const newStatus: ContentStatus = currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
        // ✅ AJOUT DE currentUserId
        const result = await toggleReportStatus(reportId, newStatus, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: newStatus === "PUBLISHED" ? "Rapport publié" : "Rapport remis en brouillon",
                description: result.message,
            });
        } else {
            toast({
                type: "error",
                title: "Erreur",
                description: result.error,
            });
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        // ✅ AJOUT DE currentUserId
        const result = await deleteReport(deleteTarget.id, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: "Rapport supprimé",
                description: result.message,
            });
        } else {
            toast({
                type: "error",
                title: "Erreur",
                description: result.error,
            });
        }
        setDeleteTarget(null);
    };

    const formatDate = (date: Date | null) => {
        if (!date) return "—";
        return new Date(date).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="space-y-6">
            <header className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-ink">Rapports</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {`Gérez les rapports et documents officiels de l'organisation.`}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                >
                    <PlusIcon size={16} weight="bold" />
                    Nouveau rapport
                </button>
            </header>

            {/* Filtres */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200">
                {FILTER_OPTIONS.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => handleFilterChange(option.value)}
                        className={`relative cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors ${
                            filter === option.value
                                ? "text-primary"
                                : "text-slate-500 hover:text-ink"
                        }`}
                    >
                        {option.label}
                        {filter === option.value && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                        )}
                    </button>
                ))}
            </div>

            {/* Liste */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {isPending ? (
                    <div className="flex items-center justify-center py-16 text-slate-400">
                        <CircleNotchIcon size={24} className="animate-spin" />
                    </div>
                ) : reports.length === 0 ? (
                    <div className="py-16 text-center">
                        <FileTextIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">
                            Aucun rapport pour le moment.
                        </p>
                        <button
                            type="button"
                            onClick={openCreateForm}
                            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-primary/40 hover:text-primary"
                        >
                            <PlusIcon size={14} weight="bold" />
                            Créer le premier
                        </button>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="border-b border-slate-200 bg-slate-50/60">
                            <tr>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    PDF
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Titre
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Catégorie
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Statut
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Publié le
                                </th>
                                <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {reports.map((report) => {
                                const statusConfig = STATUS_CONFIG[report.status as keyof typeof STATUS_CONFIG] ?? FALLBACK_STATUS;
                                return (
                                    <tr key={report.id} className="transition-colors hover:bg-slate-50/50">
                                        <td className="px-3 py-2.5">
                                            <div className="flex h-10 w-10 items-center justify-center rounded border border-slate-200 bg-red-50">
                                                <FileTextIcon size={18} className="text-red-500" weight="regular" />
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="max-w-xs">
                                                <p className="text-sm font-medium text-ink truncate" title={report.titleFr}>
                                                    {report.titleFr}
                                                </p>
                                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                                    <span className="truncate" title={report.titleEn}>
                                                        {report.titleEn}
                                                    </span>
                                                    {report.pdfSizeBytes && (
                                                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                                                            {formatFileSize(report.pdfSizeBytes)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <p className="text-sm text-slate-600 truncate max-w-[120px]">
                                                {report.categoryName}
                                            </p>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}
                                            >
                                                {statusConfig.label}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
                                                <ClockIcon size={12} weight="regular" />
                                                {formatDate(report.publishedAt)}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center justify-end gap-1">
                                                {report.pdfUrl && (
                                                    <a
                                                        href={report.pdfUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        aria-label="Télécharger le PDF"
                                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                                                    >
                                                        <DownloadSimpleIcon size={15} weight="regular" />
                                                    </a>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(report.id, report.status)}
                                                    aria-label={report.status === "PUBLISHED" ? "Remettre en brouillon" : "Publier"}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
                                                >
                                                    {report.status === "PUBLISHED" ? (
                                                        <EyeSlashIcon size={15} weight="regular" />
                                                    ) : (
                                                        <EyeIcon size={15} weight="regular" />
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(report)}
                                                    aria-label="Modifier"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                                >
                                                    <PencilSimpleIcon size={15} weight="regular" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(report)}
                                                    aria-label="Supprimer"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <TrashIcon size={15} weight="regular" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {formOpen && (
                <ReportFormModal
                    report={editingReport}
                    categories={initialCategories}
                    onClose={closeForm}
                    onToast={toast}
                    currentUserId={currentUserId} // ✅ AJOUTÉ
                />
            )}

            {deleteTarget && (
                <DeleteModal
                    reportTitle={deleteTarget.titleFr}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

type PdfMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

function ReportFormModal({
    report,
    categories,
    onClose,
    onToast,
    currentUserId, // ✅ AJOUTÉ
}: {
    report: ReportRow | null;
    categories: CategoryOption[];
    onClose: () => void;
    onToast: (params: { type: "success" | "error" | "info"; title: string; description?: string }) => void;
    currentUserId: string; // ✅ AJOUTÉ
}) {
    const [activeLocale, setActiveLocale] = useState<"fr" | "en">("fr");
    const [categoryId, setCategoryId] = useState<string | null>(report?.categoryId ?? null);
    const [status, setStatus] = useState<ContentStatus>(report?.status ?? "DRAFT");
    const [sortOrder, setSortOrder] = useState(report?.sortOrder ?? 0);

    const [publishedAt, setPublishedAt] = useState<string | null>(
        report?.publishedAt ? new Date(report.publishedAt).toISOString().split("T")[0] : null
    );

    const [titleFr, setTitleFr] = useState(report?.titleFr ?? "");
    const [summaryFr, setSummaryFr] = useState(report?.summaryFr ?? "");
    const [contentJsonFr, setContentJsonFr] = useState<Record<string, unknown> | null>(report?.contentJsonFr ?? null);

    const [titleEn, setTitleEn] = useState(report?.titleEn ?? "");
    const [summaryEn, setSummaryEn] = useState(report?.summaryEn ?? "");
    const [contentJsonEn, setContentJsonEn] = useState<Record<string, unknown> | null>(report?.contentJsonEn ?? null);

    const { startUpload, isUploading } = useUploadThing("reportPdf");
    const [pdfUrl, setPdfUrl] = useState<string | null>(report?.pdfUrl ?? null);
    const [pdfFileName, setPdfFileName] = useState<string | null>(report?.pdfFileName ?? null);
    const [pdfMedia, setPdfMedia] = useState<PdfMediaData>(null);
    const [pdfModified, setPdfModified] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const translations = [
            { locale: "fr" as const, title: titleFr, summary: summaryFr, contentJson: contentJsonFr },
            { locale: "en" as const, title: titleEn, summary: summaryEn, contentJson: contentJsonEn },
        ].filter((t) => t.title.trim());

        const data = {
            categoryId,
            status,
            sortOrder,
            publishedAt,
            pdfMedia: pdfModified ? pdfMedia : null,
            translations,
        };

        // ✅ AJOUT DE currentUserId
        const result = report
            ? await updateReport(report.id, data, currentUserId)
            : await createReport(data, currentUserId);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            onToast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        onToast({
            type: "success",
            title: report ? "Rapport modifié" : "Rapport créé",
            description: result.message,
        });

        onClose();
    };

    const handlePdfUpload = async (file: File) => {
        if (file.type !== "application/pdf") {
            onToast({
                type: "error",
                title: "Format invalide",
                description: "Seuls les fichiers PDF sont acceptés.",
            });
            return;
        }
        try {
            const res = await startUpload([file], { reportId: report?.id });
            if (res && res[0]) {
                const uploaded = res[0];
                setPdfUrl(uploaded.url);
                setPdfFileName(uploaded.name);
                setPdfModified(true);
                setPdfMedia({
                    url: uploaded.url,
                    fileName: uploaded.name,
                    fileKey: uploaded.key,
                    mimeType: uploaded.type,
                    sizeBytes: uploaded.size,
                });
                onToast({
                    type: "success",
                    title: "PDF uploadé",
                    description: "Le fichier a été ajouté avec succès.",
                });
            }
        } catch (err) {
            console.error(err);
            onToast({
                type: "error",
                title: "Erreur d'upload",
                description: "Impossible d'uploader le PDF.",
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-ink">
                        {report ? "Modifier le rapport" : "Nouveau rapport"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                    >
                        <XIcon size={18} weight="regular" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
                    {/* Métadonnées */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Catégorie
                            </label>
                            <select
                                value={categoryId ?? ""}
                                onChange={(e) => setCategoryId(e.target.value || null)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            >
                                <option value="">— Aucune —</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Statut
                            </label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            >
                                <option value="DRAFT">Brouillon</option>
                                <option value="PUBLISHED">Publié</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Date de publication
                            </label>
                            <input
                                type="date"
                                value={publishedAt ?? ""}
                                onChange={(e) => setPublishedAt(e.target.value || null)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Ordre
                            </label>
                            <input
                                type="number"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            />
                        </div>
                    </div>

                    {/* UPLOAD PDF */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Fichier PDF *
                        </label>

                        <div className="relative w-full">
                            {isUploading ? (
                                <div className="flex h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                    <CircleNotchIcon size={32} className="animate-spin text-primary" />
                                    <p className="text-sm font-medium text-primary">Upload en cours...</p>
                                </div>
                            ) : pdfUrl ? (
                                <div className="relative flex h-32 w-full items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-red-50">
                                        <FileTextIcon size={32} className="text-red-500" weight="regular" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-ink truncate">
                                            {pdfFileName}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Fichier PDF uploadé avec succès
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-slate-50">
                                            <PencilSimpleIcon size={12} weight="bold" />
                                            Remplacer
                                            <input
                                                type="file"
                                                accept="application/pdf"
                                                className="hidden"
                                                disabled={isUploading}
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) await handlePdfUpload(file);
                                                }}
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPdfUrl(null);
                                                setPdfFileName(null);
                                                setPdfMedia(null);
                                                setPdfModified(true);
                                                onToast({
                                                    type: "info",
                                                    title: "PDF supprimé",
                                                    description: "Le fichier a été retiré.",
                                                });
                                            }}
                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700"
                                        >
                                            <TrashIcon size={12} weight="bold" />
                                            Supprimer
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 transition hover:border-primary hover:bg-primary/5">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                                        <FileArrowUpIcon size={24} weight="regular" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-semibold text-ink">
                                            Cliquez pour ajouter un PDF
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Format PDF uniquement • Max 4MB
                                        </p>
                                    </div>
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        className="hidden"
                                        disabled={isUploading}
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (file) await handlePdfUpload(file);
                                        }}
                                    />
                                </label>
                            )}
                        </div>
                    </div>

                    {/* Onglets de langue */}
                    <div className="border-b border-slate-200">
                        <div className="flex gap-1">
                            <button
                                type="button"
                                onClick={() => setActiveLocale("fr")}
                                className={`relative cursor-pointer px-4 py-2 text-sm font-medium transition-colors ${
                                    activeLocale === "fr" ? "text-primary" : "text-slate-500 hover:text-ink"
                                }`}
                            >
                                🇫🇷 Français
                                {activeLocale === "fr" && (
                                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveLocale("en")}
                                className={`relative cursor-pointer px-4 py-2 text-sm font-medium transition-colors ${
                                    activeLocale === "en" ? "text-primary" : "text-slate-500 hover:text-ink"
                                }`}
                            >
                                🇬🇧 English
                                {activeLocale === "en" && (
                                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Contenu selon la langue active */}
                    {activeLocale === "fr" ? (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Titre (FR) *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={titleFr}
                                    onChange={(e) => setTitleFr(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Ex : Rapport annuel d'activités 2024"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Résumé (FR)
                                </label>
                                <textarea
                                    value={summaryFr}
                                    onChange={(e) => setSummaryFr(e.target.value)}
                                    rows={2}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Bref aperçu du contenu du rapport..."
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Contenu détaillé (FR)
                                </label>
                                <RichTextEditor
                                    content={contentJsonFr}
                                    onChange={setContentJsonFr}
                                    placeholder="Rédigez le contenu détaillé du rapport..."
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Title (EN)
                                </label>
                                <input
                                    type="text"
                                    value={titleEn}
                                    onChange={(e) => setTitleEn(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Ex: Annual Activity Report 2024"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Summary (EN)
                                </label>
                                <textarea
                                    value={summaryEn}
                                    onChange={(e) => setSummaryEn(e.target.value)}
                                    rows={2}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Brief overview of the report content..."
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Detailed content (EN)
                                </label>
                                <RichTextEditor
                                    content={contentJsonEn}
                                    onChange={setContentJsonEn}
                                    placeholder="Write the detailed content of the report..."
                                />
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
                            <WarningIcon size={15} className="mt-0.5 shrink-0" weight="regular" />
                            <p>{error}</p>
                        </div>
                    )}
                </form>

                <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >
                        Annuler
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting && <CircleNotchIcon size={14} className="animate-spin" />}
                        {report ? "Enregistrer" : "Créer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({
    reportTitle,
    onConfirm,
    onCancel,
}: {
    reportTitle: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirm = async () => {
        setIsDeleting(true);
        await onConfirm();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="p-5">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                        <WarningIcon size={24} weight="regular" />
                    </div>
                    <h2 className="text-center text-base font-semibold text-ink">
                        Supprimer ce rapport ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Vous êtes sur le point de supprimer le rapport{" "}
                        <span className="font-semibold text-ink">« {reportTitle} »</span>.
                    </p>
                    <p className="mt-2 text-center text-xs text-slate-500">
                        Cette action est irréversible.
                    </p>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={isDeleting}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isDeleting && <CircleNotchIcon size={14} className="animate-spin" />}
                        Supprimer
                    </button>
                </div>
            </div>
        </div>
    );
}