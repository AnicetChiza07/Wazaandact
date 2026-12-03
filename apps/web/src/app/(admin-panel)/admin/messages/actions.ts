"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import type { MessageStatus as PrismaMessageStatus } from "@/generated/prisma/client";

type ActionResult = { success: boolean; error?: string; message?: string };

export async function listMessages(filter: string = "all") {
    const where = filter === "all" 
        ? {} 
        : { status: filter as PrismaMessageStatus };

    const messages = await db.contactMessage.findMany({
        where,
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });

    return messages.map((msg) => ({
        id: msg.id,
        fullName: msg.fullName,
        email: msg.email,
        subject: msg.subject,
        message: msg.message,
        status: msg.status,
        createdAt: msg.createdAt,
    }));
}

export async function updateMessageStatus(
    messageId: string,
    status: PrismaMessageStatus,
): Promise<ActionResult> {
    try {
        await db.contactMessage.update({
            where: { id: messageId },
            data: { status },
        });
    } catch {
        return { success: false, error: "Erreur lors de la mise à jour du statut." };
    }

    revalidatePath("/admin/messages");
    return { success: true, message: "Statut mis à jour avec succès." };
}

export async function deleteMessage(messageId: string): Promise<ActionResult> {
    try {
        await db.contactMessage.delete({ where: { id: messageId } });
    } catch {
        return { success: false, error: "Erreur lors de la suppression." };
    }

    revalidatePath("/admin/messages");
    return { success: true, message: "Message supprimé avec succès." };
}