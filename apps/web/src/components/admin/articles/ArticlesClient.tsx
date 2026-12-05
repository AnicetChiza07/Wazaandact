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
    NewspaperIcon,
    StarIcon,
    ImageIcon,
} from "@phosphor-icons/react";
import {
    STATUS_CONFIG,
    FILTER_OPTIONS,
    type FilterValue,
} from "@/lib/article-helpers";
import type { ContentStatus } from "@/generated/prisma/client";
import {
    createArticle,
    updateArticle,
    deleteArticle,
    toggleArticleStatus,
} from "@/app/(admin-panel)/admin/articles/actions";
import { useToast } from "@/components/admin/ToastProvider";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useUploadThing } from "@/app/api/uploadthing/client";

type ArticleRow = {
    id: string;
    titleFr: string;
    titleEn: string;
    slugFr: string;
    slugEn: string;
    excerptFr: string;
    excerptEn: string;
    contentJsonFr: Record<string, unknown> | null;
    contentJsonEn: Record<string, unknown> | null;
    status: ContentStatus;
    featured: boolean;
    readMinutes: number | null;
    publishedAt: Date | null;
    createdAt: Date;
    categoryId: string | null;
    categoryName: string;
    coverUrl: string | null;
};

type CategoryOption = {
    id: string;
    name: string;
};

type Props = {
    initialArticles: ArticleRow[];
    initialCategories: CategoryOption[];
    initialFilter: string;
    currentUserId: string; // ✅ AJOUTÉ ICI
};

const FALLBACK_STATUS = { label: "Inconnu", color: "text-slate-600", bgColor: "bg-slate-100" };

export function ArticlesClient({ initialArticles, initialCategories, initialFilter, currentUserId }: Props) { // ✅ AJOUTÉ ICI
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const [filter, setFilter] = useState<string>(initialFilter);
    const [articles, setArticles] = useState<ArticleRow[]>(initialArticles);

    const [formOpen, setFormOpen] = useState(false);
    const [editingArticle, setEditingArticle] = useState<ArticleRow | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ArticleRow | null>(null);

    const handleFilterChange = (newFilter: FilterValue) => {
        setFilter(newFilter);
        const params = new URLSearchParams(searchParams.toString());
        if (newFilter === "all") {
            params.delete("filter");
        } else {
            params.set("filter", newFilter);
        }
        startTransition(() => {
            router.push(`/admin/articles?${params.toString()}`);
        });
    };

    if (filter !== initialFilter) {
        setFilter(initialFilter);
        setArticles(initialArticles);
    } else if (articles !== initialArticles) {
        setArticles(initialArticles);
    }

    const openCreateForm = () => {
        setEditingArticle(null);
        setFormOpen(true);
    };

    const openEditForm = (article: ArticleRow) => {
        setEditingArticle(article);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingArticle(null);
    };

    const handleToggleStatus = async (articleId: string, currentStatus: ContentStatus) => {
        const newStatus: ContentStatus = currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
        // ✅ AJOUT DE currentUserId
        const result = await toggleArticleStatus(articleId, newStatus, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: newStatus === "PUBLISHED" ? "Article publié" : "Article remis en brouillon",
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
        const result = await deleteArticle(deleteTarget.id, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: "Article supprimé",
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
                    <h1 className="text-2xl font-bold text-ink">Articles</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Gérez les actualités et communiqués du site public.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                >
                    <PlusIcon size={16} weight="bold" />
                    Nouvel article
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
                ) : articles.length === 0 ? (
                    <div className="py-16 text-center">
                        <NewspaperIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">
                            Aucun article pour le moment.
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
                                    Image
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
                            {articles.map((article) => {
                                const statusConfig = STATUS_CONFIG[article.status as keyof typeof STATUS_CONFIG] ?? FALLBACK_STATUS;
                                return (
                                    <tr key={article.id} className="transition-colors hover:bg-slate-50/50">
                                        <td className="px-3 py-2.5">
                                            <div className="h-10 w-14 overflow-hidden rounded border border-slate-200 bg-slate-100">
                                                {article.coverUrl ? (
                                                    <img
                                                        src={article.coverUrl}
                                                        alt={article.titleFr}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center">
                                                        <NewspaperIcon size={14} className="text-slate-300" weight="regular" />
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center gap-1.5 max-w-xs">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-medium text-ink truncate" title={article.titleFr}>
                                                        {article.titleFr}
                                                    </p>
                                                    <p className="text-xs text-slate-500 truncate" title={article.titleEn}>
                                                        {article.titleEn}
                                                    </p>
                                                </div>
                                                {article.featured && (
                                                    <span title="Article à la une" className="shrink-0">
                                                        <StarIcon size={14} weight="fill" className="text-yellow-500" />
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <p className="text-sm text-slate-600 truncate max-w-[120px]">
                                                {article.categoryName}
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
                                                {formatDate(article.publishedAt)}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(article.id, article.status)}
                                                    aria-label={article.status === "PUBLISHED" ? "Remettre en brouillon" : "Publier"}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
                                                >
                                                    {article.status === "PUBLISHED" ? (
                                                        <EyeSlashIcon size={15} weight="regular" />
                                                    ) : (
                                                        <EyeIcon size={15} weight="regular" />
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(article)}
                                                    aria-label="Modifier"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                                >
                                                    <PencilSimpleIcon size={15} weight="regular" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(article)}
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

            {/* Modal formulaire */}
            {formOpen && (
                <ArticleFormModal
                    article={editingArticle}
                    categories={initialCategories}
                    onClose={closeForm}
                    onToast={toast}
                    currentUserId={currentUserId} // ✅ PASSÉ AU MODAL
                />
            )}

            {/* Modal suppression */}
            {deleteTarget && (
                <DeleteModal
                    articleTitle={deleteTarget.titleFr}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

type CoverMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

function ArticleFormModal({
    article,
    categories,
    onClose,
    onToast,
    currentUserId, // ✅ AJOUTÉ ICI
}: {
    article: ArticleRow | null;
    categories: CategoryOption[];
    onClose: () => void;
    onToast: (params: { type: "success" | "error" | "info"; title: string; description?: string }) => void;
    currentUserId: string; // ✅ AJOUTÉ ICI
}) {
    const [activeLocale, setActiveLocale] = useState<"fr" | "en">("fr");
    const [categoryId, setCategoryId] = useState<string | null>(article?.categoryId ?? null);
    const [status, setStatus] = useState<ContentStatus>(article?.status ?? "DRAFT");
    const [featured, setFeatured] = useState(article?.featured ?? false);

    const [publishedAt, setPublishedAt] = useState<string | null>(
        article?.publishedAt ? new Date(article.publishedAt).toISOString().split("T")[0] : null
    );

    const [titleFr, setTitleFr] = useState(article?.titleFr ?? "");
    const [excerptFr, setExcerptFr] = useState(article?.excerptFr ?? "");
    const [contentJsonFr, setContentJsonFr] = useState<Record<string, unknown> | null>(article?.contentJsonFr ?? null);

    const [titleEn, setTitleEn] = useState(article?.titleEn ?? "");
    const [excerptEn, setExcerptEn] = useState(article?.excerptEn ?? "");
    const [contentJsonEn, setContentJsonEn] = useState<Record<string, unknown> | null>(article?.contentJsonEn ?? null);

    const { startUpload, isUploading } = useUploadThing("articleCover");
    const [coverUrl, setCoverUrl] = useState<string | null>(article?.coverUrl ?? null);
    const [coverMedia, setCoverMedia] = useState<CoverMediaData>(null);
    const [imageModified, setImageModified] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const translations = [
            { locale: "fr" as const, title: titleFr, excerpt: excerptFr, contentJson: contentJsonFr },
            { locale: "en" as const, title: titleEn, excerpt: excerptEn, contentJson: contentJsonEn },
        ].filter((t) => t.title.trim());

        const data = {
            categoryId,
            status,
            featured,
            publishedAt,
            coverMedia: imageModified ? coverMedia : null,
            translations,
        };

        // ✅ AJOUT DE currentUserId DANS LES APPELS
        const result = article
            ? await updateArticle(article.id, data, currentUserId)
            : await createArticle(data, currentUserId);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            onToast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        onToast({
            type: "success",
            title: article ? "Article modifié" : "Article créé",
            description: result.message,
        });

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-ink">
                        {article ? "Modifier l'article" : "Nouvel article"}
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
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Mise en avant
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={featured}
                                onChange={(e) => setFeatured(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                            />
                            <span className="text-sm text-ink">Article à la une</span>
                        </label>
                    </div>

                    {/* ✅ UPLOAD IMAGE DE COUVERTURE */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Image de couverture
                        </label>

                        <div className="relative w-full">
                            {isUploading ? (
                                <div className="flex h-52 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                    <CircleNotchIcon size={32} className="animate-spin text-primary" />
                                    <p className="text-sm font-medium text-primary">Upload en cours...</p>
                                </div>
                            ) : coverUrl ? (
                                <div className="relative h-52 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                    <img
                                        src={coverUrl}
                                        alt="Image de couverture"
                                        className="h-full w-full object-cover"
                                    />
                                    <div className="absolute inset-0 flex items-end justify-center gap-2 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent p-4 opacity-0 transition-opacity hover:opacity-100">
                                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-ink shadow-lg transition-colors hover:bg-slate-100">
                                            <PencilSimpleIcon size={14} weight="bold" />
                                            Remplacer
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                disabled={isUploading}
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0];
                                                    if (!file) return;
                                                    try {
                                                        const res = await startUpload([file], { articleId: article?.id });
                                                        if (res && res[0]) {
                                                            const uploaded = res[0];
                                                            setCoverUrl(uploaded.url);
                                                            setImageModified(true);
                                                            setCoverMedia({
                                                                url: uploaded.url,
                                                                fileName: uploaded.name,
                                                                fileKey: uploaded.key,
                                                                mimeType: uploaded.type,
                                                                sizeBytes: uploaded.size,
                                                            });
                                                            onToast({
                                                                type: "success",
                                                                title: "Image remplacée",
                                                                description: "La nouvelle image a été ajoutée avec succès.",
                                                            });
                                                        }
                                                    } catch (err) {
                                                        console.error(err);
                                                        onToast({
                                                            type: "error",
                                                            title: "Erreur d'upload",
                                                            description: "Impossible d'uploader l'image.",
                                                        });
                                                    }
                                                }}
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCoverUrl(null);
                                                setCoverMedia(null);
                                                setImageModified(true);
                                                onToast({
                                                    type: "info",
                                                    title: "Image supprimée",
                                                    description: "L'image de couverture a été retirée.",
                                                });
                                            }}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-red-700"
                                        >
                                            <TrashIcon size={14} weight="bold" />
                                            Supprimer
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <label className="flex h-52 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 transition hover:border-primary hover:bg-primary/5">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <ImageIcon size={24} weight="regular" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-semibold text-ink">
                                            Cliquez pour ajouter une image
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            ou glissez-déposez votre fichier ici
                                        </p>
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        disabled={isUploading}
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;
                                            try {
                                                const res = await startUpload([file], { articleId: article?.id });
                                                if (res && res[0]) {
                                                    const uploaded = res[0];
                                                    setCoverUrl(uploaded.url);
                                                    setImageModified(true);
                                                    setCoverMedia({
                                                        url: uploaded.url,
                                                        fileName: uploaded.name,
                                                        fileKey: uploaded.key,
                                                        mimeType: uploaded.type,
                                                        sizeBytes: uploaded.size,
                                                    });
                                                    onToast({
                                                        type: "success",
                                                        title: "Image uploadée",
                                                        description: "L'image a été ajoutée avec succès.",
                                                    });
                                                }
                                            } catch (err) {
                                                console.error(err);
                                                onToast({
                                                    type: "error",
                                                    title: "Erreur d'upload",
                                                    description: "Impossible d'uploader l'image.",
                                                });
                                            }
                                        }}
                                    />
                                </label>
                            )}
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-400">
                            <span>Format recommandé : 16:9 (ex: 1200x675px)</span>
                            <span>JPG, PNG ou WebP • Max 4MB</span>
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
                                    placeholder="Ex : Lancement du programme éducatif 2026"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Extrait (FR)
                                </label>
                                <textarea
                                    value={excerptFr}
                                    onChange={(e) => setExcerptFr(e.target.value)}
                                    rows={2}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Résumé court pour les aperçus..."
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Contenu (FR)
                                </label>
                                <RichTextEditor
                                    content={contentJsonFr}
                                    onChange={setContentJsonFr}
                                    placeholder="Rédigez votre article en français..."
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
                                    placeholder="Ex: Launch of the 2026 educational program"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Excerpt (EN)
                                </label>
                                <textarea
                                    value={excerptEn}
                                    onChange={(e) => setExcerptEn(e.target.value)}
                                    rows={2}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Short summary for previews..."
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Content (EN)
                                </label>
                                <RichTextEditor
                                    content={contentJsonEn}
                                    onChange={setContentJsonEn}
                                    placeholder="Write your article in English..."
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
                        {article ? "Enregistrer" : "Créer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({
    articleTitle,
    onConfirm,
    onCancel,
}: {
    articleTitle: string;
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
                        Supprimer cet article ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Vous êtes sur le point de supprimer l&apos;article{" "}
                        <span className="font-semibold text-ink">« {articleTitle} »</span>.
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