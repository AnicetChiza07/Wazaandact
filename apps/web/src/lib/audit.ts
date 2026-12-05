import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";

type AuditAction = "create" | "update" | "delete" | "login" | "logout";

type AuditLogData = {
    actorId?: string | null;
    action: AuditAction;
    entityType: string;
    entityId?: string | null;
    changes?: Record<string, unknown> | null;
};

export async function createAuditLog(data: AuditLogData): Promise<void> {
    try {
        await db.auditLog.create({
            data: {
                actorId: data.actorId ?? null,
                action: data.action,
                entityType: data.entityType,
                entityId: data.entityId ?? null,
                // ✅ Utilisation de Prisma.JsonNull pour les valeurs null
                changes: data.changes ? (data.changes as Prisma.InputJsonValue) : Prisma.JsonNull,
            },
        });
    } catch (error) {
        console.error("Erreur lors de la création du log d'audit:", error);
        // On ne bloque pas l'action principale si le log échoue
    }
}