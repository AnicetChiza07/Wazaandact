export const ENTITY_TYPES = [
    { value: "all", label: "Toutes les entités" },
    { value: "Article", label: "Articles" },
    { value: "Achievement", label: "Réalisations" },
    { value: "Report", label: "Rapports" },
    { value: "Job", label: "Offres d'emploi" },
    { value: "Testimonial", label: "Témoignages" },
    { value: "Partner", label: "Partenaires" },
    { value: "GalleryItem", label: "Galerie" },
    { value: "User", label: "Utilisateurs" },
] as const;

export const ACTION_TYPES = [
    { value: "all", label: "Toutes les actions" },
    { value: "create", label: "Création" },
    { value: "update", label: "Modification" },
    { value: "delete", label: "Suppression" },
    { value: "login", label: "Connexion" },
    { value: "logout", label: "Déconnexion" },
] as const;

export const ACTION_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
    create: { label: "Création", color: "text-emerald-700", bgColor: "bg-emerald-100" },
    update: { label: "Modification", color: "text-blue-700", bgColor: "bg-blue-100" },
    delete: { label: "Suppression", color: "text-red-700", bgColor: "bg-red-100" },
    login: { label: "Connexion", color: "text-purple-700", bgColor: "bg-purple-100" },
    logout: { label: "Déconnexion", color: "text-slate-700", bgColor: "bg-slate-100" },
};

export function formatDateTime(date: Date): string {
    return new Date(date).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatEntityName(entityType: string): string {
    const names: Record<string, string> = {
        Article: "Article",
        Achievement: "Réalisation",
        Report: "Rapport",
        Job: "Offre d'emploi",
        Testimonial: "Témoignage",
        Partner: "Partenaire",
        GalleryItem: "Élément de galerie",
        User: "Utilisateur",
    };
    return names[entityType] || entityType;
}