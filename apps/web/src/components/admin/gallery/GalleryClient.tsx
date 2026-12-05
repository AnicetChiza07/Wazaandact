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
    ImagesIcon,
    ImageIcon,
} from "@phosphor-icons/react";
import {
    STATUS_CONFIG,
    FILTER_OPTIONS,
    type FilterValue,
} from "@/lib/gallery-helpers";
import type { ContentStatus } from "@/generated/prisma/client";
import {
    createGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    toggleGalleryItemStatus,
} from "@/app/(admin-panel)/admin/gallery/actions";
import { useToast } from "@/components/admin/ToastProvider";
import { useUploadThing } from "@/app/api/uploadthing/client";

type GalleryItemRow = {
    id: string;
    titleFr: string;
    titleEn: string;
    altTextFr: string;
    altTextEn: string;
    descriptionFr: string;
    descriptionEn: string;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: Date | null;
    createdAt: Date;
    categoryId: string | null;
    categoryName: string;
    mediaUrl: string | null;
    mediaAssetId: string;
};

type CategoryOption = {
    id: string;
    name: string;
};

type Props = {
    initialItems: GalleryItemRow[];
    initialCategories: CategoryOption[];
    initialFilter: string;
    initialCategory: string;
    currentUserId: string; // ✅ AJOUTÉ
};

const FALLBACK_STATUS = { label: "Inconnu", color: "text-slate-600", bgColor: "bg-slate-100" };

export function GalleryClient({
    initialItems,
    initialCategories,
    initialFilter,
    initialCategory,
    currentUserId, // ✅ AJOUTÉ
}: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const [filter, setFilter] = useState<string>(initialFilter);
    const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory);
    const [items, setItems] = useState<GalleryItemRow[]>(initialItems);

    const [formOpen, setFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<GalleryItemRow | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<GalleryItemRow | null>(null);

    const updateFilters = (newFilter: string, newCategory: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (newFilter === "all") {
            params.delete("filter");
        } else {
            params.set("filter", newFilter);
        }
        if (newCategory === "all") {
            params.delete("category");
        } else {
            params.set("category", newCategory);
        }
        startTransition(() => {
            router.push(`/admin/gallery?${params.toString()}`);
        });
    };

    const handleFilterChange = (newFilter: FilterValue) => {
        setFilter(newFilter);
        updateFilters(newFilter, categoryFilter);
    };

    const handleCategoryChange = (newCategory: string) => {
        setCategoryFilter(newCategory);
        updateFilters(filter, newCategory);
    };

    if (filter !== initialFilter || categoryFilter !== initialCategory) {
        setFilter(initialFilter);
        setCategoryFilter(initialCategory);
        setItems(initialItems);
    } else if (items !== initialItems) {
        setItems(initialItems);
    }

    const openCreateForm = () => {
        setEditingItem(null);
        setFormOpen(true);
    };

    const openEditForm = (item: GalleryItemRow) => {
        setEditingItem(item);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingItem(null);
    };

    const handleToggleStatus = async (itemId: string, currentStatus: ContentStatus) => {
        const newStatus: ContentStatus = currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
        // ✅ AJOUT DE currentUserId
        const result = await toggleGalleryItemStatus(itemId, newStatus, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: newStatus === "PUBLISHED" ? "Élément publié" : "Élément remis en brouillon",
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
        const result = await deleteGalleryItem(deleteTarget.id, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: "Élément supprimé",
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
                    <h1 className="text-2xl font-bold text-ink">Galerie</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Gérez les photos et médias de l&apos;organisation.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                >
                    <PlusIcon size={16} weight="bold" />
                    Nouvelle image
                </button>
            </header>

            {/* Filtres */}
            <div className="flex flex-wrap items-center gap-4 border-b border-slate-200">
                <div className="flex flex-wrap gap-2">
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

                <div className="ml-auto">
                    <select
                        value={categoryFilter}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                    >
                        <option value="all">Toutes les catégories</option>
                        {initialCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Grille */}
            {isPending ? (
                <div className="flex items-center justify-center py-16 text-slate-400">
                    <CircleNotchIcon size={24} className="animate-spin" />
                </div>
            ) : items.length === 0 ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white py-16 text-center">
                    <ImagesIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                    <p className="mt-3 text-sm text-slate-500">
                        Aucune image dans la galerie.
                    </p>
                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-primary/40 hover:text-primary"
                    >
                        <PlusIcon size={14} weight="bold" />
                        Ajouter la première
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {items.map((item) => {
                        const statusConfig = STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG] ?? FALLBACK_STATUS;
                        return (
                            <div
                                key={item.id}
                                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
                            >
                                {/* Image */}
                                <div className="relative aspect-square overflow-hidden bg-slate-100">
                                    {item.mediaUrl ? (
                                        <img
                                            src={item.mediaUrl}
                                            alt={item.altTextFr || item.titleFr || "Image de galerie"}
                                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                            <ImageIcon size={32} className="text-slate-300" weight="regular" />
                                        </div>
                                    )}

                                    {/* Overlay au survol */}
                                    <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-ink/80 via-ink/20 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                                        {/* Actions en haut */}
                                        <div className="flex items-start justify-end gap-1">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(item.id, item.status)}
                                                aria-label={item.status === "PUBLISHED" ? "Remettre en brouillon" : "Publier"}
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/90 text-ink backdrop-blur-sm transition-colors hover:bg-white"
                                            >
                                                {item.status === "PUBLISHED" ? (
                                                    <EyeSlashIcon size={14} weight="bold" />
                                                ) : (
                                                    <EyeIcon size={14} weight="bold" />
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openEditForm(item)}
                                                aria-label="Modifier"
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/90 text-ink backdrop-blur-sm transition-colors hover:bg-white"
                                            >
                                                <PencilSimpleIcon size={14} weight="bold" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeleteTarget(item)}
                                                aria-label="Supprimer"
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-red-500/90 text-white backdrop-blur-sm transition-colors hover:bg-red-500"
                                            >
                                                <TrashIcon size={14} weight="bold" />
                                            </button>
                                        </div>

                                        {/* Infos en bas */}
                                        <div className="text-white">
                                            <p className="truncate text-xs font-medium">
                                                {item.titleFr || "Sans titre"}
                                            </p>
                                            <p className="truncate text-[10px] opacity-80">
                                                {item.categoryName}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Badge statut permanent */}
                                    <span
                                        className={`absolute left-2 top-2 inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-none shadow-sm ${statusConfig.bgColor} ${statusConfig.color}`}
                                    >
                                        {statusConfig.label}
                                    </span>
                                </div>

                                {/* Footer */}
                                <div className="border-t border-slate-100 px-2 py-1.5">
                                    <p className="truncate text-xs font-medium text-ink">
                                        {item.titleFr || "Sans titre"}
                                    </p>
                                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                                        <ClockIcon size={10} weight="regular" />
                                        {formatDate(item.publishedAt)}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {formOpen && (
                <GalleryItemFormModal
                    item={editingItem}
                    categories={initialCategories}
                    onClose={closeForm}
                    onToast={toast}
                    currentUserId={currentUserId} // ✅ AJOUTÉ
                />
            )}

            {deleteTarget && (
                <DeleteModal
                    itemTitle={deleteTarget.titleFr || "cet élément"}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

type MediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
};

function GalleryItemFormModal({
    item,
    categories,
    onClose,
    onToast,
    currentUserId, // ✅ AJOUTÉ
}: {
    item: GalleryItemRow | null;
    categories: CategoryOption[];
    onClose: () => void;
    onToast: (params: { type: "success" | "error" | "info"; title: string; description?: string }) => void;
    currentUserId: string; // ✅ AJOUTÉ
}) {
    const [activeLocale, setActiveLocale] = useState<"fr" | "en">("fr");
    const [categoryId, setCategoryId] = useState<string | null>(item?.categoryId ?? null);
    const [status, setStatus] = useState<ContentStatus>(item?.status ?? "DRAFT");
    const [sortOrder, setSortOrder] = useState(item?.sortOrder ?? 0);

    const [publishedAt, setPublishedAt] = useState<string | null>(
        item?.publishedAt ? new Date(item.publishedAt).toISOString().split("T")[0] : null
    );

    const [titleFr, setTitleFr] = useState(item?.titleFr ?? "");
    const [altTextFr, setAltTextFr] = useState(item?.altTextFr ?? "");
    const [descriptionFr, setDescriptionFr] = useState(item?.descriptionFr ?? "");

    const [titleEn, setTitleEn] = useState(item?.titleEn ?? "");
    const [altTextEn, setAltTextEn] = useState(item?.altTextEn ?? "");
    const [descriptionEn, setDescriptionEn] = useState(item?.descriptionEn ?? "");

    const { startUpload, isUploading } = useUploadThing("galleryImage");
    const [mediaUrl, setMediaUrl] = useState<string | null>(item?.mediaUrl ?? null);
    const [media, setMedia] = useState<MediaData | null>(null);
    const [mediaModified, setMediaModified] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!mediaUrl) {
            setError("Une image est requise.");
            onToast({ type: "error", title: "Image requise", description: "Veuillez uploader une image." });
            return;
        }

        if (!media && !item) {
            setError("Une image est requise.");
            return;
        }

        setIsSubmitting(true);

        const translations = [
            { locale: "fr" as const, title: titleFr, altText: altTextFr, description: descriptionFr },
            { locale: "en" as const, title: titleEn, altText: altTextEn, description: descriptionEn },
        ];

        // Si on édite et qu'on n'a pas modifié l'image, on envoie les données existantes
        const mediaData: MediaData | null = mediaModified
            ? media
            : item?.mediaUrl
            ? {
                  url: item.mediaUrl,
                  fileName: "existing",
                  fileKey: "existing",
                  mimeType: "image/jpeg",
                  sizeBytes: 0,
              }
            : null;

        if (!mediaData) {
            setError("Une image est requise.");
            setIsSubmitting(false);
            return;
        }

        const data = {
            categoryId,
            status,
            sortOrder,
            publishedAt,
            media: mediaData,
            translations,
        };

        // ✅ AJOUT DE currentUserId
        const result = item
            ? await updateGalleryItem(item.id, data, currentUserId)
            : await createGalleryItem(data, currentUserId);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            onToast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        onToast({
            type: "success",
            title: item ? "Élément modifié" : "Élément créé",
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
                        {item ? "Modifier l'image" : "Nouvelle image"}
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

                    {/* UPLOAD IMAGE */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Image *
                        </label>

                        <div className="relative w-full">
                            {isUploading ? (
                                <div className="flex h-52 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                    <CircleNotchIcon size={32} className="animate-spin text-primary" />
                                    <p className="text-sm font-medium text-primary">Upload en cours...</p>
                                </div>
                            ) : mediaUrl ? (
                                <div className="relative h-52 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                    <img
                                        src={mediaUrl}
                                        alt="Aperçu"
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
                                                        const res = await startUpload([file], { galleryItemId: item?.id });
                                                        if (res && res[0]) {
                                                            const uploaded = res[0];
                                                            setMediaUrl(uploaded.url);
                                                            setMediaModified(true);
                                                            setMedia({
                                                                url: uploaded.url,
                                                                fileName: uploaded.name,
                                                                fileKey: uploaded.key,
                                                                mimeType: uploaded.type,
                                                                sizeBytes: uploaded.size,
                                                            });
                                                            onToast({
                                                                type: "success",
                                                                title: "Image remplacée",
                                                                description: "La nouvelle image a été ajoutée.",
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
                                            JPG, PNG ou WebP • Max 4MB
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
                                                const res = await startUpload([file], { galleryItemId: item?.id });
                                                if (res && res[0]) {
                                                    const uploaded = res[0];
                                                    setMediaUrl(uploaded.url);
                                                    setMediaModified(true);
                                                    setMedia({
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
                                    Titre (FR)
                                </label>
                                <input
                                    type="text"
                                    value={titleFr}
                                    onChange={(e) => setTitleFr(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Ex : Distribution de kits scolaires"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Texte alternatif (FR)
                                </label>
                                <input
                                    type="text"
                                    value={altTextFr}
                                    onChange={(e) => setAltTextFr(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Description pour l'accessibilité..."
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Description (FR)
                                </label>
                                <textarea
                                    value={descriptionFr}
                                    onChange={(e) => setDescriptionFr(e.target.value)}
                                    rows={3}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Contexte de la photo..."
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
                                    placeholder="Ex: School kits distribution"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Alt text (EN)
                                </label>
                                <input
                                    type="text"
                                    value={altTextEn}
                                    onChange={(e) => setAltTextEn(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Accessibility description..."
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Description (EN)
                                </label>
                                <textarea
                                    value={descriptionEn}
                                    onChange={(e) => setDescriptionEn(e.target.value)}
                                    rows={3}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Photo context..."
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
                        {item ? "Enregistrer" : "Créer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({
    itemTitle,
    onConfirm,
    onCancel,
}: {
    itemTitle: string;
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
                        Supprimer cette image ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Vous êtes sur le point de supprimer{" "}
                        <span className="font-semibold text-ink">« {itemTitle} »</span>.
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