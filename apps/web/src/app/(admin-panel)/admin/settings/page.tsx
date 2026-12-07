import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { getSiteSettings } from "./actions";
import { SettingsClient } from "@/components/admin/settings/SettingsClient";
import type { SocialMediaLinks } from "@/lib/settings-helpers"; // ✅ Ajout de l'import du type

export const instant = false;

export default async function SettingsPage() {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const settings = await getSiteSettings();

    // ✅ Cast explicite pour convertir le JsonValue de Prisma en ton type strict
    const typedSettings = {
        ...settings,
        socialMedia: (settings.socialMedia as SocialMediaLinks | null) ?? null,
    };

    return (
        <SettingsClient
            initialSettings={typedSettings}
            currentUserId={session.user.id}
        />
    );
}