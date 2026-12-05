export const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export const STATUS_CONFIG: Record<JobStatus, { label: string; color: string; bgColor: string }> = {
    DRAFT: { label: "Brouillon", color: "text-slate-600", bgColor: "bg-slate-100" },
    PUBLISHED: { label: "Publiée", color: "text-emerald-600", bgColor: "bg-emerald-100" },
    CLOSED: { label: "Clôturée", color: "text-red-600", bgColor: "bg-red-100" },
};

export const FILTER_OPTIONS = [
    { value: "all", label: "Toutes" },
    { value: "PUBLISHED", label: "Publiées" },
    { value: "DRAFT", label: "Brouillons" },
    { value: "CLOSED", label: "Clôturées" },
] as const;

export type FilterValue = (typeof FILTER_OPTIONS)[number]["value"];

export function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

export const CONTRACT_TYPES = [
    { value: "CDI", label: "CDI" },
    { value: "CDD", label: "CDD" },
    { value: "Stage", label: "Stage" },
    { value: "Freelance", label: "Freelance" },
    { value: "Temporaire", label: "Temporaire" },
] as const;

export function formatFileSize(bytes: number | null): string {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}