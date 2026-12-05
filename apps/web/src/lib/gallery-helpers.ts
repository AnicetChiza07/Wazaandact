export const GALLERY_STATUSES = ["DRAFT", "PUBLISHED"] as const;

export type GalleryStatus = (typeof GALLERY_STATUSES)[number];

export const STATUS_CONFIG: Record<GalleryStatus, { label: string; color: string; bgColor: string }> = {
    DRAFT: { label: "Brouillon", color: "text-slate-600", bgColor: "bg-slate-100" },
    PUBLISHED: { label: "Publié", color: "text-emerald-600", bgColor: "bg-emerald-100" },
};

export const FILTER_OPTIONS = [
    { value: "all", label: "Tous" },
    { value: "PUBLISHED", label: "Publiés" },
    { value: "DRAFT", label: "Brouillons" },
] as const;

export type FilterValue = (typeof FILTER_OPTIONS)[number]["value"];