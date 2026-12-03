"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    PlusIcon,
    PencilSimpleIcon,
    TrashIcon,
    WarningIcon,
    CircleNotchIcon,
    XIcon,
    TagIcon,
} from "@phosphor-icons/react";
import {
    type CategoryType,
    CATEGORY_CONFIG,
    CATEGORY_TYPES,
} from "@/lib/category-helpers";
import {
    createCategory,
    updateCategory,
    deleteCategory,
    countRelatedItems,
} from "@/app/(admin-panel)/admin/categories/actions";
import { useToast } from "@/components/admin/ToastProvider";

type CategoryRow = {
    id: string;
    sortOrder: number;
    nameFr: string;
    nameEn: string;
};

type Props = {
    initialType: CategoryType;
    initialCategories: CategoryRow[];
};

export function CategoriesClient({ initialType, initialCategories }: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const [type, setType] = useState<CategoryType>(initialType);
    const [categories, setCategories] = useState<CategoryRow[]>(initialCategories);

    const [formOpen, setFormOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(null);

    const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
    const [relatedCount, setRelatedCount] = useState(0);
    const [isCounting, setIsCounting] = useState(false);

    const handleTabChange = (newType: CategoryType) => {
        setType(newType);
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", newType);
        startTransition(() => {
            router.push(`/admin/categories?${params.toString()}`);
        });
    };

    if (type !== initialType) {
        setType(initialType);
        setCategories(initialCategories);
    } else if (categories !== initialCategories) {
        setCategories(initialCategories);
    }

    const openCreateForm = () => {
        setEditingCategory(null);
        setFormOpen(true);
    };

    const openEditForm = (cat: CategoryRow) => {
        setEditingCategory(cat);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingCategory(null);
    };

    const openDeleteModal = async (cat: CategoryRow) => {
        setDeleteTarget(cat);
        setIsCounting(true);
        const count = await countRelatedItems(type, cat.id);
        setRelatedCount(count);
        setIsCounting(false);
    };

    const closeDeleteModal = () => {
        setDeleteTarget(null);
        setRelatedCount(0);
    };

    const relationLabel = {
        articles: "articles",
        jobs: "offres d'emploi",
        reports: "rapports",
        achievements: "réalisations",
        testimonials: "témoignages",
        gallery: "éléments de galerie",
    }[type];

    return (
        <div className="space-y-6">
            <header className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-ink">Catégories</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Gérez les catégories de contenus du site public.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                >
                    <PlusIcon size={16} weight="bold" />
                    Nouvelle catégorie
                </button>
            </header>

            <div className="flex flex-wrap gap-1.5 border-b border-slate-200">
                {CATEGORY_TYPES.map((t) => (
                    <button
                        key={t}
                        type="button"
                        onClick={() => handleTabChange(t)}
                        className={`relative cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors ${
                            type === t
                                ? "text-primary"
                                : "text-slate-500 hover:text-ink"
                        }`}
                    >
                        {CATEGORY_CONFIG[t].label}
                        {type === t && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                        )}
                    </button>
                ))}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {isPending ? (
                    <div className="flex items-center justify-center py-16 text-slate-400">
                        <CircleNotchIcon size={24} className="animate-spin" />
                    </div>
                ) : categories.length === 0 ? (
                    <div className="py-16 text-center">
                        <TagIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">
                            Aucune catégorie pour {CATEGORY_CONFIG[type].label.toLowerCase()}.
                        </p>
                        <button
                            type="button"
                            onClick={openCreateForm}
                            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-primary/40 hover:text-primary"
                        >
                            <PlusIcon size={14} weight="bold" />
                            Créer la première
                        </button>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="border-b border-slate-200 bg-slate-50/60">
                            <tr>
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Nom (FR)
                                </th>
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Nom (EN)
                                </th>
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Ordre
                                </th>
                                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {categories.map((cat) => (
                                <tr key={cat.id} className="transition-colors hover:bg-slate-50/50">
                                    <td className="px-5 py-3.5 text-sm font-medium text-ink">
                                        {cat.nameFr}
                                    </td>
                                    <td className="px-5 py-3.5 text-sm text-slate-600">
                                        {cat.nameEn}
                                    </td>
                                    <td className="px-5 py-3.5 text-sm text-slate-500">
                                        {cat.sortOrder}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                type="button"
                                                onClick={() => openEditForm(cat)}
                                                aria-label="Modifier"
                                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                            >
                                                <PencilSimpleIcon size={15} weight="regular" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openDeleteModal(cat)}
                                                aria-label="Supprimer"
                                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                            >
                                                <TrashIcon size={15} weight="regular" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {formOpen && (
                <CategoryFormModal
                    type={type}
                    category={editingCategory}
                    onClose={closeForm}
                    onToast={toast}
                />
            )}

            {deleteTarget && (
                <DeleteModal
                    categoryName={deleteTarget.nameFr}
                    relationLabel={relationLabel}
                    relatedCount={relatedCount}
                    isCounting={isCounting}
                    onConfirm={async () => {
                        const result = await deleteCategory(type, deleteTarget.id);
                        if (result.success) {
                            toast({
                                type: "success",
                                title: "Catégorie supprimée",
                                description: result.message,
                            });
                        } else {
                            toast({
                                type: "error",
                                title: "Erreur",
                                description: result.error,
                            });
                        }
                        closeDeleteModal();
                    }}
                    onCancel={closeDeleteModal}
                />
            )}
        </div>
    );
}

function CategoryFormModal({
    type,
    category,
    onClose,
    onToast,
}: {
    type: CategoryType;
    category: CategoryRow | null;
    onClose: () => void;
    onToast: (params: { type: "success" | "error" | "info"; title: string; description?: string }) => void;
}) {
    const [nameFr, setNameFr] = useState(category?.nameFr ?? "");
    const [nameEn, setNameEn] = useState(category?.nameEn ?? "");
    const [sortOrder, setSortOrder] = useState(category?.sortOrder ?? 0);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const data = { nameFr, nameEn, sortOrder };
        const result = category
            ? await updateCategory(type, category.id, data)
            : await createCategory(type, data);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            onToast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        onToast({
            type: "success",
            title: category ? "Catégorie modifiée" : "Catégorie créée",
            description: result.message,
        });

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
                onClick={onClose}
            />
            <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-ink">
                        {category ? "Modifier la catégorie" : "Nouvelle catégorie"}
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

                <form onSubmit={handleSubmit} className="space-y-4 p-5">
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Nom en français
                        </label>
                        <input
                            type="text"
                            required
                            value={nameFr}
                            onChange={(e) => setNameFr(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            placeholder="Ex : Éducation"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Nom en anglais
                        </label>
                        <input
                            type="text"
                            required
                            value={nameEn}
                            onChange={(e) => setNameEn(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            placeholder="Ex : Education"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Ordre d&apos;affichage
                        </label>
                        <input
                            type="number"
                            value={sortOrder}
                            onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                        <p className="text-[11px] text-slate-400">
                            Les catégories sont triées par ordre croissant.
                        </p>
                    </div>

                    {error && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
                            <WarningIcon size={15} className="mt-0.5 shrink-0" weight="regular" />
                            <p>{error}</p>
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting && <CircleNotchIcon size={14} className="animate-spin" />}
                            {category ? "Enregistrer" : "Créer"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function DeleteModal({
    categoryName,
    relationLabel,
    relatedCount,
    isCounting,
    onConfirm,
    onCancel,
}: {
    categoryName: string;
    relationLabel: string;
    relatedCount: number;
    isCounting: boolean;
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
            <div
                className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
                onClick={onCancel}
            />
            <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="p-5">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                        <WarningIcon size={24} weight="regular" />
                    </div>
                    <h2 className="text-center text-base font-semibold text-ink">
                        Supprimer cette catégorie ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Vous êtes sur le point de supprimer{" "}
                        <span className="font-semibold text-ink">« {categoryName} »</span>.
                    </p>

                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] text-red-800">
                        {isCounting ? (
                            <div className="flex items-center gap-2">
                                <CircleNotchIcon size={14} className="animate-spin" />
                                <span>Comptage des éléments liés…</span>
                            </div>
                        ) : relatedCount > 0 ? (
                            <p>
                                ⚠️ Cette catégorie contient{" "}
                                <strong>
                                    {relatedCount} {relationLabel}
                                </strong>
                                . <strong>Tous seront supprimés définitivement.</strong>
                            </p>
                        ) : (
                            <p>Aucun élément n&apos;est lié à cette catégorie.</p>
                        )}
                    </div>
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