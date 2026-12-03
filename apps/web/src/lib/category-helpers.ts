export const CATEGORY_TYPES = [
    "articles",
    "jobs",
    "reports",
    "achievements",
    "testimonials",
    "gallery",
] as const;

export type CategoryType = (typeof CATEGORY_TYPES)[number];

export const CATEGORY_CONFIG: Record<
    CategoryType,
    { label: string }
> = {
    articles: { label: "Articles" },
    jobs: { label: "Offres d'emploi" },
    reports: { label: "Rapports" },
    achievements: { label: "Réalisations" },
    testimonials: { label: "Témoignages" },
    gallery: { label: "Galerie" },
};

export function isValidCategoryType(value: string): value is CategoryType {
    return (CATEGORY_TYPES as readonly string[]).includes(value);
}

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