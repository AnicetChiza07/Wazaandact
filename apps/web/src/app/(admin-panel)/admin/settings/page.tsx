import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { getSiteSettings } from "./actions";
import { SettingsClient } from "@/components/admin/settings/SettingsClient";

export const instant = false;

export default async function SettingsPage() {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const settings = await getSiteSettings();

    return (
        <SettingsClient
            initialSettings={settings}
            currentUserId={session.user.id}
        />
    );
}