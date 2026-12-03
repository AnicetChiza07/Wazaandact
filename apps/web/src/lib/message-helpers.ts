import type { MessageStatus } from "@/generated/prisma/client";

// On garde seulement les 3 statuts pour les filtres de l'interface
export const FILTER_OPTIONS = [
    { value: "all", label: "Tous" },
    { value: "NEW", label: "Nouveaux" },
    { value: "READ", label: "Lus" },
    { value: "ARCHIVED", label: "Archivés" },
] as const;

export type FilterValue = (typeof FILTER_OPTIONS)[number]["value"];

// On définit la config pour TOUS les statuts possibles dans Prisma pour éviter les erreurs TS
export const STATUS_CONFIG: Record<MessageStatus, { label: string; color: string; bgColor: string }> = {
    NEW: { 
        label: "Nouveau", 
        color: "text-emerald-600", 
        bgColor: "bg-emerald-100" },
    READ: { 
        label: "Lu", 
        color: "text-blue-600", 
        bgColor: "bg-blue-100" },
    IN_PROGRESS: { 
        label: "En cours", 
        color: "text-yellow-600", 
        bgColor: "bg-yellow-100" },
    RESOLVED: { 
        label: "Résolu", 
        color: "text-emerald-600", 
        bgColor: "bg-emerald-100" },
    ARCHIVED: { 
        label: "Archivé", 
        color: "text-slate-600", 
        bgColor: "bg-slate-100" },
} as Record<MessageStatus, { label: string; color: string; bgColor: string }>;