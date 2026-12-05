export const USER_ROLES = ["super_admin", "admin", "editor"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_CONFIG: Record<UserRole, { label: string; color: string; bgColor: string; description: string }> = {
    super_admin: {
        label: "Super Admin",
        color: "text-purple-700",
        bgColor: "bg-purple-100",
        description: "Accès total, gestion des utilisateurs et des paramètres",
    },
    admin: {
        label: "Admin",
        color: "text-blue-700",
        bgColor: "bg-blue-100",
        description: "Gestion de tout le contenu éditorial",
    },
    editor: {
        label: "Éditeur",
        color: "text-slate-700",
        bgColor: "bg-slate-100",
        description: "Création et modification de contenu",
    },
};

export const FILTER_OPTIONS = [
    { value: "all", label: "Tous" },
    { value: "super_admin", label: "Super Admins" },
    { value: "admin", label: "Admins" },
    { value: "editor", label: "Éditeurs" },
    { value: "banned", label: "Bannis" },
] as const;

export type FilterValue = (typeof FILTER_OPTIONS)[number]["value"];

export function formatDateTime(date: Date | null): string {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export function getInitials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase() ?? "")
        .join("");
}