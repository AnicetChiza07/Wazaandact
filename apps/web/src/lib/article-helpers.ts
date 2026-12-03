export const ARTICLE_STATUSES = ["DRAFT", "PUBLISHED"] as const;

export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

export const STATUS_CONFIG: Record<ArticleStatus, { label: string; color: string; bgColor: string }> = {
    DRAFT: { label: "Brouillon", color: "text-slate-600", bgColor: "bg-slate-100" },
    PUBLISHED: { label: "Publié", color: "text-emerald-600", bgColor: "bg-emerald-100" },
};

export const FILTER_OPTIONS = [
    { value: "all", label: "Tous" },
    { value: "PUBLISHED", label: "Publiés" },
    { value: "DRAFT", label: "Brouillons" },
] as const;

export type FilterValue = (typeof FILTER_OPTIONS)[number]["value"];

export function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

type JsonNode = { text?: string; content?: JsonNode[] };

function extractText(node: JsonNode | null | undefined): string {
    if (!node) return "";
    if (typeof node.text === "string") return node.text;
    return (node.content ?? []).map(extractText).join(" ");
}

export function calculateReadMinutes(contentJson: unknown): number {
    const words = extractText(contentJson as JsonNode | null | undefined).split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
}