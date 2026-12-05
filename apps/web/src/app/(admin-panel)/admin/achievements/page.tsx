import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listAchievements, listAchievementCategories } from "./actions";
import { AchievementsClient } from "@/components/admin/achievements/AchievementsClient";

export const instant = false;

type PageProps = { searchParams: Promise<{ filter?: string }> };

export default async function AchievementsPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const [achievements, categories] = await Promise.all([ listAchievements(filter), listAchievementCategories() ]);

    return (
        <AchievementsClient
            initialAchievements={achievements}
            initialCategories={categories}
            initialFilter={filter ?? "all"}
            currentUserId={session.user.id}
        />
    );
}