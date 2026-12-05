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
    ChatCircleTextIcon,
    UserCircleIcon,
    ImageIcon,
} from "@phosphor-icons/react";
import {
    STATUS_CONFIG,
    FILTER_OPTIONS,
    type FilterValue,
} from "@/lib/testimonial-helpers";
import type { ContentStatus } from "@/generated/prisma/client";
import {
    createTestimonial,
    updateTestimonial,
    deleteTestimonial,
    toggleTestimonialStatus,
} from "@/app/(admin-panel)/admin/testimonials/actions";
import { useToast } from "@/components/admin/ToastProvider";
import { useUploadThing } from "@/app/api/uploadthing/client";

type TestimonialRow = {
    id: string;
    quoteFr: string;
    quoteEn: string;
    nameFr: string;
    nameEn: string;
    roleFr: string;
    roleEn: string;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: Date | null;
    createdAt: Date;
    categoryId: string | null;
    categoryName: string;
    portraitUrl: string | null;
};

type CategoryOption = {
    id: string;
    name: string;
};

type Props = {
    initialTestimonials: TestimonialRow[];
    initialCategories: CategoryOption[];
    initialFilter: string;
    currentUserId: string; // ✅ AJOUTÉ
};

const FALLBACK_STATUS = { label: "Inconnu", color: "text-slate-600", bgColor: "bg-slate-100" };

export function TestimonialsClient({ initialTestimonials, initialCategories, initialFilter, currentUserId }: Props) { // ✅ AJOUTÉ
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const [filter, setFilter] = useState<string>(initialFilter);
    const [testimonials, setTestimonials] = useState<TestimonialRow[]>(initialTestimonials);

    const [formOpen, setFormOpen] = useState(false);
    const [editingTestimonial, setEditingTestimonial] = useState<TestimonialRow | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TestimonialRow | null>(null);

    const handleFilterChange = (newFilter: FilterValue) => {
        setFilter(newFilter);
        const params = new URLSearchParams(searchParams.toString());
        if (newFilter === "all") {
            params.delete("filter");
        } else {
            params.set("filter", newFilter);
        }
        startTransition(() => {
            router.push(`/admin/testimonials?${params.toString()}`);
        });
    };

    if (filter !== initialFilter) {
        setFilter(initialFilter);
        setTestimonials(initialTestimonials);
    } else if (testimonials !== initialTestimonials) {
        setTestimonials(initialTestimonials);
    }

    const openCreateForm = () => {
        setEditingTestimonial(null);
        setFormOpen(true);
    };

    const openEditForm = (testimonial: TestimonialRow) => {
        setEditingTestimonial(testimonial);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingTestimonial(null);
    };

    const handleToggleStatus = async (testimonialId: string, currentStatus: ContentStatus) => {
        const newStatus: ContentStatus = currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
        // ✅ AJOUT DE currentUserId
        const result = await toggleTestimonialStatus(testimonialId, newStatus, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: newStatus === "PUBLISHED" ? "Témoignage publié" : "Témoignage remis en brouillon",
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
        const result = await deleteTestimonial(deleteTarget.id, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: "Témoignage supprimé",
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

    const truncateQuote = (quote: string, maxLength: number = 80) => {
        if (quote.length <= maxLength) return quote;
        return quote.substring(0, maxLength) + "...";
    };

    return (
        <div className="space-y-6">
            <header className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-ink">Témoignages</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Gérez les témoignages et retours d&apos;expérience.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                >
                    <PlusIcon size={16} weight="bold" />
                    Nouveau témoignage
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
                ) : testimonials.length === 0 ? (
                    <div className="py-16 text-center">
                        <ChatCircleTextIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">
                            Aucun témoignage pour le moment.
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
                                    Portrait
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Citation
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
                            {testimonials.map((testimonial) => {
                                const statusConfig = STATUS_CONFIG[testimonial.status as keyof typeof STATUS_CONFIG] ?? FALLBACK_STATUS;
                                return (
                                    <tr key={testimonial.id} className="transition-colors hover:bg-slate-50/50">
                                        <td className="px-3 py-2.5">
                                            <div className="h-10 w-10 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                                                {testimonial.portraitUrl ? (
                                                    <img
                                                        src={testimonial.portraitUrl}
                                                        alt={testimonial.nameFr}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center">
                                                        <UserCircleIcon size={18} className="text-slate-300" weight="regular" />
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="max-w-md">
                                                <p className="text-sm text-italic text-slate-700 truncate" title={testimonial.quoteFr}>
                                                    &quot;{truncateQuote(testimonial.quoteFr)}&quot;
                                                </p>
                                                <p className="mt-1 text-xs font-medium text-ink">
                                                    {testimonial.nameFr}
                                                    {testimonial.roleFr && <span className="text-slate-500"> — {testimonial.roleFr}</span>}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <p className="text-sm text-slate-600 truncate max-w-[120px]">
                                                {testimonial.categoryName}
                                            </p>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <span
                                                className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium leading-none ${statusConfig.bgColor} ${statusConfig.color}`}
                                            >
                                                {statusConfig.label}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
                                                <ClockIcon size={12} weight="regular" />
                                                {formatDate(testimonial.publishedAt)}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(testimonial.id, testimonial.status)}
                                                    aria-label={testimonial.status === "PUBLISHED" ? "Remettre en brouillon" : "Publier"}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
                                                >
                                                    {testimonial.status === "PUBLISHED" ? (
                                                        <EyeSlashIcon size={15} weight="regular" />
                                                    ) : (
                                                        <EyeIcon size={15} weight="regular" />
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(testimonial)}
                                                    aria-label="Modifier"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                                >
                                                    <PencilSimpleIcon size={15} weight="regular" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(testimonial)}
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
                <TestimonialFormModal
                    testimonial={editingTestimonial}
                    categories={initialCategories}
                    onClose={closeForm}
                    onToast={toast}
                    currentUserId={currentUserId} // ✅ AJOUTÉ
                />
            )}

            {deleteTarget && (
                <DeleteModal
                    testimonialName={deleteTarget.nameFr}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

type PortraitMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

function TestimonialFormModal({
    testimonial,
    categories,
    onClose,
    onToast,
    currentUserId, // ✅ AJOUTÉ
}: {
    testimonial: TestimonialRow | null;
    categories: CategoryOption[];
    onClose: () => void;
    onToast: (params: { type: "success" | "error" | "info"; title: string; description?: string }) => void;
    currentUserId: string; // ✅ AJOUTÉ
}) {
    const [activeLocale, setActiveLocale] = useState<"fr" | "en">("fr");
    const [categoryId, setCategoryId] = useState<string | null>(testimonial?.categoryId ?? null);
    const [status, setStatus] = useState<ContentStatus>(testimonial?.status ?? "DRAFT");
    const [sortOrder, setSortOrder] = useState(testimonial?.sortOrder ?? 0);

    const [publishedAt, setPublishedAt] = useState<string | null>(
        testimonial?.publishedAt ? new Date(testimonial.publishedAt).toISOString().split("T")[0] : null
    );

    const [quoteFr, setQuoteFr] = useState(testimonial?.quoteFr ?? "");
    const [nameFr, setNameFr] = useState(testimonial?.nameFr ?? "");
    const [roleFr, setRoleFr] = useState(testimonial?.roleFr ?? "");

    const [quoteEn, setQuoteEn] = useState(testimonial?.quoteEn ?? "");
    const [nameEn, setNameEn] = useState(testimonial?.nameEn ?? "");
    const [roleEn, setRoleEn] = useState(testimonial?.roleEn ?? "");

    const { startUpload, isUploading } = useUploadThing("testimonialPortrait");
    const [portraitUrl, setPortraitUrl] = useState<string | null>(testimonial?.portraitUrl ?? null);
    const [portraitMedia, setPortraitMedia] = useState<PortraitMediaData>(null);
    const [portraitModified, setPortraitModified] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const translations = [
            { locale: "fr" as const, quote: quoteFr, name: nameFr, role: roleFr },
            { locale: "en" as const, quote: quoteEn, name: nameEn, role: roleEn },
        ].filter((t) => t.quote.trim() && t.name.trim());

        const data = {
            categoryId,
            status,
            sortOrder,
            publishedAt,
            portraitMedia: portraitModified ? portraitMedia : null,
            translations,
        };

        // ✅ AJOUT DE currentUserId
        const result = testimonial
            ? await updateTestimonial(testimonial.id, data, currentUserId)
            : await createTestimonial(data, currentUserId);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            onToast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        onToast({
            type: "success",
            title: testimonial ? "Témoignage modifié" : "Témoignage créé",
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
                        {testimonial ? "Modifier le témoignage" : "Nouveau témoignage"}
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

                    {/* UPLOAD PORTRAIT */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Portrait
                        </label>

                        <div className="relative w-full">
                            {isUploading ? (
                                <div className="flex h-40 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                    <CircleNotchIcon size={32} className="animate-spin text-primary" />
                                    <p className="text-sm font-medium text-primary">Upload en cours...</p>
                                </div>
                            ) : portraitUrl ? (
                                <div className="relative flex h-40 w-full items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-white shadow-lg">
                                        <img
                                            src={portraitUrl}
                                            alt="Portrait"
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-ink">
                                            Portrait uploadé
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Format carré recommandé (ex: 400x400px)
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-slate-50">
                                            <PencilSimpleIcon size={12} weight="bold" />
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
                                                        const res = await startUpload([file], { testimonialId: testimonial?.id });
                                                        if (res && res[0]) {
                                                            const uploaded = res[0];
                                                            setPortraitUrl(uploaded.url);
                                                            setPortraitModified(true);
                                                            setPortraitMedia({
                                                                url: uploaded.url,
                                                                fileName: uploaded.name,
                                                                fileKey: uploaded.key,
                                                                mimeType: uploaded.type,
                                                                sizeBytes: uploaded.size,
                                                            });
                                                            onToast({
                                                                type: "success",
                                                                title: "Portrait remplacé",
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
                                                setPortraitUrl(null);
                                                setPortraitMedia(null);
                                                setPortraitModified(true);
                                                onToast({
                                                    type: "info",
                                                    title: "Portrait supprimé",
                                                    description: "L'image a été retirée.",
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
                                <label className="flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 transition hover:border-primary hover:bg-primary/5">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <ImageIcon size={24} weight="regular" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-semibold text-ink">
                                            Cliquez pour ajouter un portrait
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Format carré recommandé • Max 4MB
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
                                                const res = await startUpload([file], { testimonialId: testimonial?.id });
                                                if (res && res[0]) {
                                                    const uploaded = res[0];
                                                    setPortraitUrl(uploaded.url);
                                                    setPortraitModified(true);
                                                    setPortraitMedia({
                                                        url: uploaded.url,
                                                        fileName: uploaded.name,
                                                        fileKey: uploaded.key,
                                                        mimeType: uploaded.type,
                                                        sizeBytes: uploaded.size,
                                                    });
                                                    onToast({
                                                        type: "success",
                                                        title: "Portrait uploadé",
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
                                    Citation (FR) *
                                </label>
                                <textarea
                                    required
                                    value={quoteFr}
                                    onChange={(e) => setQuoteFr(e.target.value)}
                                    rows={4}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Ex : Grâce à Waza and Act, notre communauté a pu accéder à l'eau potable..."
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        Nom (FR) *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={nameFr}
                                        onChange={(e) => setNameFr(e.target.value)}
                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                        placeholder="Ex : Marie Kabila"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        Rôle / Fonction (FR)
                                    </label>
                                    <input
                                        type="text"
                                        value={roleFr}
                                        onChange={(e) => setRoleFr(e.target.value)}
                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                        placeholder="Ex : Chef de village"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Quote (EN)
                                </label>
                                <textarea
                                    value={quoteEn}
                                    onChange={(e) => setQuoteEn(e.target.value)}
                                    rows={4}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Ex: Thanks to Waza and Act, our community gained access to clean water..."
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        Name (EN)
                                    </label>
                                    <input
                                        type="text"
                                        value={nameEn}
                                        onChange={(e) => setNameEn(e.target.value)}
                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                        placeholder="Ex: Marie Kabila"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        Role / Position (EN)
                                    </label>
                                    <input
                                        type="text"
                                        value={roleEn}
                                        onChange={(e) => setRoleEn(e.target.value)}
                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                        placeholder="Ex: Village Chief"
                                    />
                                </div>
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
                        {testimonial ? "Enregistrer" : "Créer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({
    testimonialName,
    onConfirm,
    onCancel,
}: {
    testimonialName: string;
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
                        Supprimer ce témoignage ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Vous êtes sur le point de supprimer le témoignage de{" "}
                        <span className="font-semibold text-ink">« {testimonialName} »</span>.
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