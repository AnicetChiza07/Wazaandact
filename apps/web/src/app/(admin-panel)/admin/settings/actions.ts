"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/audit";
import { Prisma } from "@/generated/prisma/client"; // ✅ Ajout pour Prisma.JsonNull
import type { SocialMediaLinks } from "@/lib/settings-helpers";

type ActionResult = { success: boolean; error?: string; message?: string };

type LogoMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

type SettingsFormData = {
    siteName: string;
    siteDescription?: string;
    contactEmail?: string;
    contactPhone?: string;
    address?: string;
    socialMedia?: SocialMediaLinks;
    logoMedia?: LogoMediaData;
    faviconMedia?: LogoMediaData;
};

async function getOrCreateMediaAsset(media: LogoMediaData, existingUrl?: string | null) {
    if (!media && !existingUrl) return null;

    if (!media && existingUrl) {
        const existing = await db.mediaAsset.findFirst({ where: { url: existingUrl } });
        return existing?.id ?? null;
    }

    if (!media) return null;

    const existing = await db.mediaAsset.findFirst({ where: { url: media.url } });
    if (existing) return existing.id;

    const newAsset = await db.mediaAsset.create({
        data: {
            url: media.url,
            kind: "IMAGE",
            provider: "UPLOADTHING",
            fileName: media.fileName,
            fileKey: media.fileKey,
            mimeType: media.mimeType,
            sizeBytes: media.sizeBytes,
        },
    });

    return newAsset.id;
}

export async function getSiteSettings() {
    const settings = await db.siteSetting.findFirst({
        include: {
            logo: true,      // ✅ Ajout pour récupérer l'URL du logo
            favicon: true,   // ✅ Ajout pour récupérer l'URL du favicon
        },
    });

    if (!settings) {
        const defaultSettings = await db.siteSetting.create({
            data: {
                siteName: "Waza and Act",
            },
        });
        return defaultSettings;
    }

    return settings;
}

export async function updateSiteSettings(data: SettingsFormData, actorId?: string | null): Promise<ActionResult> {
    if (!data.siteName.trim()) {
        return { success: false, error: "Le nom du site est requis." };
    }

    try {
        // ✅ Ajout de l'include pour pouvoir lire existing?.logo?.url
        const existing = await db.siteSetting.findFirst({
            include: {
                logo: true,
                favicon: true,
            },
        });

        const existingLogoUrl = existing?.logo?.url ?? null;
        const existingFaviconUrl = existing?.favicon?.url ?? null;

        const logoMediaId = await getOrCreateMediaAsset(data.logoMedia ?? null, existingLogoUrl);
        const faviconMediaId = await getOrCreateMediaAsset(data.faviconMedia ?? null, existingFaviconUrl);

        // ✅ Utilisation de Prisma.JsonNull au lieu de null pour le champ JSON
        const socialMediaPayload = data.socialMedia ? data.socialMedia : Prisma.JsonNull;

        if (existing) {
            await db.siteSetting.update({
                where: { id: existing.id },
                data: {
                    siteName: data.siteName.trim(),
                    siteDescription: data.siteDescription?.trim() || null,
                    contactEmail: data.contactEmail?.trim() || null,
                    contactPhone: data.contactPhone?.trim() || null,
                    address: data.address?.trim() || null,
                    socialMedia: socialMediaPayload,
                    logoMediaId,
                    faviconMediaId,
                },
            });
        } else {
            await db.siteSetting.create({
                data: {
                    siteName: data.siteName.trim(),
                    siteDescription: data.siteDescription?.trim() || null,
                    contactEmail: data.contactEmail?.trim() || null,
                    contactPhone: data.contactPhone?.trim() || null,
                    address: data.address?.trim() || null,
                    socialMedia: socialMediaPayload,
                    logoMediaId,
                    faviconMediaId,
                },
            });
        }

        await createAuditLog({
            actorId,
            action: "update",
            entityType: "SiteSetting",
            changes: { siteName: data.siteName },
        });
    } catch (error: unknown) {
        console.error("Erreur updateSiteSettings:", error);
        return { success: false, error: "Erreur lors de la mise à jour." };
    }

    revalidatePath("/admin/settings");
    return { success: true, message: "Paramètres mis à jour avec succès." };
}