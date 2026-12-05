"use server";

import { db } from "@/lib/db";

type AuditLogRow = {
    id: string;
    actorId: string | null;
    action: string;
    entityType: string;
    entityId: string | null;
    changes: Record<string, unknown> | null;
    createdAt: Date;
    actorName: string | null;
    actorEmail: string | null;
};

export async function listAuditLogs(
    entityType?: string,
    action?: string,
    limit: number = 100
): Promise<AuditLogRow[]> {
    const where: Record<string, unknown> = {};

    if (entityType && entityType !== "all") {
        where.entityType = entityType;
    }

    if (action && action !== "all") {
        where.action = action;
    }

    const logs = await db.auditLog.findMany({
        where,
        orderBy: [{ createdAt: "desc" }],
        take: limit,
        include: {
            actor: {
                select: {
                    name: true,
                    email: true,
                },
            },
        },
    });

    return logs.map((log) => ({
        id: log.id,
        actorId: log.actorId,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        changes: log.changes as Record<string, unknown> | null,
        createdAt: log.createdAt,
        actorName: log.actor?.name ?? null,
        actorEmail: log.actor?.email ?? null,
    }));
}