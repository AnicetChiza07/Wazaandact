"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import type { UserRole } from "@/lib/user-helpers";

type ActionResult = { success: boolean; error?: string; message?: string };

type UserFormData = {
    name: string;
    email: string;
    password: string;
    role: UserRole;
};

/** Vérifie que l'acteur est bien un super_admin actif */
async function assertSuperAdmin(actorId?: string | null): Promise<string | null> {
    if (!actorId) return "Session invalide.";

    const actor = await db.user.findUnique({
        where: { id: actorId },
        select: { role: true, banned: true },
    });

    if (!actor || actor.banned) return "Accès refusé.";
    if (actor.role !== "super_admin") return "Seul un super administrateur peut effectuer cette action.";

    return null;
}

export async function listUsers(filter: string = "all") {
    let where: Record<string, unknown> = {};

    if (filter === "banned") {
        where = { banned: true };
    } else if (filter !== "all") {
        where = { role: filter };
    }

    const users = await db.user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }],
        select: {
            id: true,
            name: true,
            email: true,
            emailVerified: true,
            image: true,
            role: true,
            banned: true,
            banReason: true,
            banExpires: true,
            createdAt: true,
            _count: { select: { sessions: true, auditLogs: true } },
        },
    });

    return users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        image: user.image,
        role: user.role,
        banned: user.banned,
        banReason: user.banReason,
        banExpires: user.banExpires,
        createdAt: user.createdAt,
        sessionsCount: user._count.sessions,
        actionsCount: user._count.auditLogs,
    }));
}

export async function createUser(data: UserFormData, actorId?: string | null): Promise<ActionResult> {
    const denied = await assertSuperAdmin(actorId);
    if (denied) return { success: false, error: denied };

    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();
    const password = data.password;

    if (!name) return { success: false, error: "Le nom est requis." };
    if (!email || !email.includes("@")) return { success: false, error: "Email invalide." };
    if (password.length < 8) return { success: false, error: "Le mot de passe doit contenir au moins 8 caractères." };

    const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) return { success: false, error: "Un utilisateur avec cet email existe déjà." };

    try {
        // Création via Better Auth (mot de passe hashé correctement)
        const result = await auth.api.signUpEmail({
            body: { name, email, password },
        });

        const newUserId = result?.user?.id;
        if (!newUserId) {
            return { success: false, error: "Impossible de créer le compte." };
        }

        // On applique le rôle choisi et on valide l'email (compte créé par un admin)
        await db.user.update({
            where: { id: newUserId },
            data: { role: data.role, emailVerified: true },
        });

        // On invalide les sessions éventuelles ouvertes par signUpEmail
        await db.session.deleteMany({ where: { userId: newUserId } });

        await createAuditLog({
            actorId,
            action: "create",
            entityType: "User",
            entityId: newUserId,
            changes: { name, email, role: data.role },
        });
    } catch (error: unknown) {
        console.error("Erreur createUser:", error);
        return { success: false, error: "Erreur lors de la création du compte." };
    }

    revalidatePath("/admin/users");
    return { success: true, message: "Utilisateur créé avec succès." };
}

export async function updateUser(
    userId: string,
    data: { name: string; role: UserRole },
    actorId?: string | null
): Promise<ActionResult> {
    const denied = await assertSuperAdmin(actorId);
    if (denied) return { success: false, error: denied };

    const name = data.name.trim();
    if (!name) return { success: false, error: "Le nom est requis." };

    const target = await db.user.findUnique({
        where: { id: userId },
        select: { role: true },
    });
    if (!target) return { success: false, error: "Utilisateur introuvable." };

    // Garde-fou : ne pas rétrograder le dernier super_admin
    if (target.role === "super_admin" && data.role !== "super_admin") {
        const superAdminCount = await db.user.count({ where: { role: "super_admin" } });
        if (superAdminCount <= 1) {
            return { success: false, error: "Impossible : c'est le dernier super administrateur." };
        }
    }

    // Garde-fou : ne pas modifier son propre rôle
    if (userId === actorId && data.role !== target.role) {
        return { success: false, error: "Vous ne pouvez pas modifier votre propre rôle." };
    }

    try {
        await db.user.update({
            where: { id: userId },
            data: { name, role: data.role },
        });

        await createAuditLog({
            actorId,
            action: "update",
            entityType: "User",
            entityId: userId,
            changes: { name, role: data.role },
        });
    } catch {
        return { success: false, error: "Erreur lors de la modification." };
    }

    revalidatePath("/admin/users");
    return { success: true, message: "Utilisateur modifié avec succès." };
}

export async function toggleUserBan(
    userId: string,
    reason?: string,
    actorId?: string | null
): Promise<ActionResult> {
    const denied = await assertSuperAdmin(actorId);
    if (denied) return { success: false, error: denied };

    if (userId === actorId) {
        return { success: false, error: "Vous ne pouvez pas vous bannir vous-même." };
    }

    const target = await db.user.findUnique({
        where: { id: userId },
        select: { banned: true, role: true },
    });
    if (!target) return { success: false, error: "Utilisateur introuvable." };

    if (!target.banned && target.role === "super_admin") {
        const superAdminCount = await db.user.count({ where: { role: "super_admin" } });
        if (superAdminCount <= 1) {
            return { success: false, error: "Impossible : c'est le dernier super administrateur." };
        }
    }

    const newBanned = !target.banned;

    try {
        await db.user.update({
            where: { id: userId },
            data: {
                banned: newBanned,
                banReason: newBanned ? reason?.trim() || "Suspendu par un administrateur" : null,
                banExpires: null,
            },
        });

        // Si on bannit, on coupe toutes les sessions actives
        if (newBanned) {
            await db.session.deleteMany({ where: { userId } });
        }

        await createAuditLog({
            actorId,
            action: "update",
            entityType: "User",
            entityId: userId,
            changes: { banned: newBanned, reason: newBanned ? reason ?? null : null },
        });
    } catch {
        return { success: false, error: "Erreur lors de l'opération." };
    }

    revalidatePath("/admin/users");
    return {
        success: true,
        message: newBanned ? "Utilisateur banni." : "Utilisateur réactivé.",
    };
}

export async function deleteUser(userId: string, actorId?: string | null): Promise<ActionResult> {
    const denied = await assertSuperAdmin(actorId);
    if (denied) return { success: false, error: denied };

    if (userId === actorId) {
        return { success: false, error: "Vous ne pouvez pas supprimer votre propre compte." };
    }

    const target = await db.user.findUnique({
        where: { id: userId },
        select: { role: true, name: true, email: true },
    });
    if (!target) return { success: false, error: "Utilisateur introuvable." };

    if (target.role === "super_admin") {
        const superAdminCount = await db.user.count({ where: { role: "super_admin" } });
        if (superAdminCount <= 1) {
            return { success: false, error: "Impossible : c'est le dernier super administrateur." };
        }
    }

    try {
        await db.user.delete({ where: { id: userId } });

        await createAuditLog({
            actorId,
            action: "delete",
            entityType: "User",
            entityId: userId,
            changes: { name: target.name, email: target.email },
        });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/users");
    return { success: true, message: "Utilisateur supprimé avec succès." };
}

export async function revokeUserSessions(userId: string, actorId?: string | null): Promise<ActionResult> {
    const denied = await assertSuperAdmin(actorId);
    if (denied) return { success: false, error: denied };

    try {
        const { count } = await db.session.deleteMany({ where: { userId } });

        await createAuditLog({
            actorId,
            action: "update",
            entityType: "User",
            entityId: userId,
            changes: { sessionsRevoked: count },
        });
    } catch {
        return { success: false, error: "Erreur lors de la déconnexion." };
    }

    revalidatePath("/admin/users");
    return { success: true, message: `${userId === actorId ? "Vos sessions" : "Sessions"} révoquée(s).` };
}