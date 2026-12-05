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
    HandshakeIcon,
    ImageIcon,
} from "@phosphor-icons/react";
import {
    STATUS_CONFIG,
    FILTER_OPTIONS,
    type FilterValue,
} from "@/lib/partner-helpers";
import type { ContentStatus } from "@/generated/prisma/client";
import {
    createPartner,
    updatePartner,
    deletePartner,
    togglePartnerStatus,
} from "@/app/(admin-panel)/admin/partners/actions";
import { useToast } from "@/components/admin/ToastProvider";
import { useUploadThing } from "@/app/api/uploadthing/client";

type PartnerRow = {
    id: string;
    nameFr: string;
    nameEn: string;
    descriptionFr: string;
    descriptionEn: string;
    status: ContentStatus;
    sortOrder: number;
    publishedAt: Date | null;
    createdAt: Date;
    categoryId: string | null;
    categoryName: string;
    logoUrl: string | null;
};

type CategoryOption = {
    id: string;
    name: string;
};

type Props = {
    initialPartners: PartnerRow[];
    initialCategories: CategoryOption[];
    initialFilter: string;
    currentUserId: string; // ✅ AJOUTÉ
};

const FALLBACK_STATUS = { label: "Inconnu", color: "text-slate-600", bgColor: "bg-slate-100" };

export function PartnersClient({ initialPartners, initialCategories, initialFilter, currentUserId }: Props) { // ✅ AJOUTÉ
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const [filter, setFilter] = useState<string>(initialFilter);
    const [partners, setPartners] = useState<PartnerRow[]>(initialPartners);

    const [formOpen, setFormOpen] = useState(false);
    const [editingPartner, setEditingPartner] = useState<PartnerRow | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<PartnerRow | null>(null);

    const handleFilterChange = (newFilter: FilterValue) => {
        setFilter(newFilter);
        const params = new URLSearchParams(searchParams.toString());
        if (newFilter === "all") {
            params.delete("filter");
        } else {
            params.set("filter", newFilter);
        }
        startTransition(() => {
            router.push(`/admin/partners?${params.toString()}`);
        });
    };

    if (filter !== initialFilter) {
        setFilter(initialFilter);
        setPartners(initialPartners);
    } else if (partners !== initialPartners) {
        setPartners(initialPartners);
    }

    const openCreateForm = () => {
        setEditingPartner(null);
        setFormOpen(true);
    };

    const openEditForm = (partner: PartnerRow) => {
        setEditingPartner(partner);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingPartner(null);
    };

    const handleToggleStatus = async (partnerId: string, currentStatus: ContentStatus) => {
        const newStatus: ContentStatus = currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
        // ✅ AJOUT DE currentUserId
        const result = await togglePartnerStatus(partnerId, newStatus, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: newStatus === "PUBLISHED" ? "Partenaire publié" : "Partenaire remis en brouillon",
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
        const result = await deletePartner(deleteTarget.id, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: "Partenaire supprimé",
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
                    <h1 className="text-2xl font-bold text-ink">Partenaires</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Gérez les partenaires et soutiens de l&apos;organisation.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                >
                    <PlusIcon size={16} weight="bold" />
                    Nouveau partenaire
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
                ) : partners.length === 0 ? (
                    <div className="py-16 text-center">
                        <HandshakeIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">
                            Aucun partenaire pour le moment.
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
                                    Logo
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Nom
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
                            {partners.map((partner) => {
                                const statusConfig = STATUS_CONFIG[partner.status as keyof typeof STATUS_CONFIG] ?? FALLBACK_STATUS;
                                return (
                                    <tr key={partner.id} className="transition-colors hover:bg-slate-50/50">
                                        <td className="px-3 py-2.5">
                                            <div className="h-12 w-20 overflow-hidden rounded border border-slate-200 bg-white flex items-center justify-center">
                                                {partner.logoUrl ? (
                                                    <img
                                                        src={partner.logoUrl}
                                                        alt={partner.nameFr}
                                                        className="h-full w-full object-contain p-1"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center">
                                                        <HandshakeIcon size={18} className="text-slate-300" weight="regular" />
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="max-w-xs">
                                                <p className="text-sm font-medium text-ink truncate" title={partner.nameFr}>
                                                    {partner.nameFr}
                                                </p>
                                                <p className="text-xs text-slate-500 truncate" title={partner.nameEn}>
                                                    {partner.nameEn}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <p className="text-sm text-slate-600 truncate max-w-[120px]">
                                                {partner.categoryName}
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
                                                {formatDate(partner.publishedAt)}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(partner.id, partner.status)}
                                                    aria-label={partner.status === "PUBLISHED" ? "Remettre en brouillon" : "Publier"}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
                                                >
                                                    {partner.status === "PUBLISHED" ? (
                                                        <EyeSlashIcon size={15} weight="regular" />
                                                    ) : (
                                                        <EyeIcon size={15} weight="regular" />
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(partner)}
                                                    aria-label="Modifier"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                                >
                                                    <PencilSimpleIcon size={15} weight="regular" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(partner)}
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
                <PartnerFormModal
                    partner={editingPartner}
                    categories={initialCategories}
                    onClose={closeForm}
                    onToast={toast}
                    currentUserId={currentUserId} // ✅ AJOUTÉ
                />
            )}

            {deleteTarget && (
                <DeleteModal
                    partnerName={deleteTarget.nameFr}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

type LogoMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

function PartnerFormModal({
    partner,
    categories,
    onClose,
    onToast,
    currentUserId, // ✅ AJOUTÉ
}: {
    partner: PartnerRow | null;
    categories: CategoryOption[];
    onClose: () => void;
    onToast: (params: { type: "success" | "error" | "info"; title: string; description?: string }) => void;
    currentUserId: string; // ✅ AJOUTÉ
}) {
    const [activeLocale, setActiveLocale] = useState<"fr" | "en">("fr");
    const [categoryId, setCategoryId] = useState<string | null>(partner?.categoryId ?? null);
    const [status, setStatus] = useState<ContentStatus>(partner?.status ?? "DRAFT");
    const [sortOrder, setSortOrder] = useState(partner?.sortOrder ?? 0);

    const [publishedAt, setPublishedAt] = useState<string | null>(
        partner?.publishedAt ? new Date(partner.publishedAt).toISOString().split("T")[0] : null
    );

    const [nameFr, setNameFr] = useState(partner?.nameFr ?? "");
    const [descriptionFr, setDescriptionFr] = useState(partner?.descriptionFr ?? "");

    const [nameEn, setNameEn] = useState(partner?.nameEn ?? "");
    const [descriptionEn, setDescriptionEn] = useState(partner?.descriptionEn ?? "");

    const { startUpload, isUploading } = useUploadThing("partnerLogo");
    const [logoUrl, setLogoUrl] = useState<string | null>(partner?.logoUrl ?? null);
    const [logoMedia, setLogoMedia] = useState<LogoMediaData>(null);
    const [logoModified, setLogoModified] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const translations = [
            { locale: "fr" as const, name: nameFr, description: descriptionFr },
            { locale: "en" as const, name: nameEn, description: descriptionEn },
        ].filter((t) => t.name.trim());

        const data = {
            categoryId,
            status,
            sortOrder,
            publishedAt,
            logoMedia: logoModified ? logoMedia : null,
            translations,
        };

        // ✅ AJOUT DE currentUserId
        const result = partner
            ? await updatePartner(partner.id, data, currentUserId)
            : await createPartner(data, currentUserId);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            onToast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        onToast({
            type: "success",
            title: partner ? "Partenaire modifié" : "Partenaire créé",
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
                        {partner ? "Modifier le partenaire" : "Nouveau partenaire"}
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

                    {/* UPLOAD LOGO */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Logo
                        </label>

                        <div className="relative w-full">
                            {isUploading ? (
                                <div className="flex h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                    <CircleNotchIcon size={32} className="animate-spin text-primary" />
                                    <p className="text-sm font-medium text-primary">Upload en cours...</p>
                                </div>
                            ) : logoUrl ? (
                                <div className="relative flex h-32 w-full items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="h-24 w-32 overflow-hidden rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                                        <img
                                            src={logoUrl}
                                            alt="Logo"
                                            className="h-full w-full object-contain p-2"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-ink">
                                            Logo uploadé
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Format recommandé : fond transparent, proportions 3:2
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
                                                        const res = await startUpload([file], { partnerId: partner?.id });
                                                        if (res && res[0]) {
                                                            const uploaded = res[0];
                                                            setLogoUrl(uploaded.url);
                                                            setLogoModified(true);
                                                            setLogoMedia({
                                                                url: uploaded.url,
                                                                fileName: uploaded.name,
                                                                fileKey: uploaded.key,
                                                                mimeType: uploaded.type,
                                                                sizeBytes: uploaded.size,
                                                            });
                                                            onToast({
                                                                type: "success",
                                                                title: "Logo remplacé",
                                                                description: "Le nouveau logo a été ajouté avec succès.",
                                                            });
                                                        }
                                                    } catch (err) {
                                                        console.error(err);
                                                        onToast({
                                                            type: "error",
                                                            title: "Erreur d'upload",
                                                            description: "Impossible d'uploader le logo.",
                                                        });
                                                    }
                                                }}
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setLogoUrl(null);
                                                setLogoMedia(null);
                                                setLogoModified(true);
                                                onToast({
                                                    type: "info",
                                                    title: "Logo supprimé",
                                                    description: "Le logo a été retiré.",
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
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <ImageIcon size={24} weight="regular" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-semibold text-ink">
                                            Cliquez pour ajouter un logo
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            PNG avec fond transparent recommandé • Max 4MB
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
                                                const res = await startUpload([file], { partnerId: partner?.id });
                                                if (res && res[0]) {
                                                    const uploaded = res[0];
                                                    setLogoUrl(uploaded.url);
                                                    setLogoModified(true);
                                                    setLogoMedia({
                                                        url: uploaded.url,
                                                        fileName: uploaded.name,
                                                        fileKey: uploaded.key,
                                                        mimeType: uploaded.type,
                                                        sizeBytes: uploaded.size,
                                                    });
                                                    onToast({
                                                        type: "success",
                                                        title: "Logo uploadé",
                                                        description: "Le logo a été ajouté avec succès.",
                                                    });
                                                }
                                            } catch (err) {
                                                console.error(err);
                                                onToast({
                                                    type: "error",
                                                    title: "Erreur d'upload",
                                                    description: "Impossible d'uploader le logo.",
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
                                    Nom (FR) *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={nameFr}
                                    onChange={(e) => setNameFr(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Ex : UNICEF"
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
                                    placeholder="Brève description du partenaire..."
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Name (EN)
                                </label>
                                <input
                                    type="text"
                                    value={nameEn}
                                    onChange={(e) => setNameEn(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Ex: UNICEF"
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
                                    placeholder="Brief description of the partner..."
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
                        {partner ? "Enregistrer" : "Créer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({
    partnerName,
    onConfirm,
    onCancel,
}: {
    partnerName: string;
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
                        Supprimer ce partenaire ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Vous êtes sur le point de supprimer le partenaire{" "}
                        <span className="font-semibold text-ink">« {partnerName} »</span>.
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