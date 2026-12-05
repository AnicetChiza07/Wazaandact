import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listReports, listReportCategories } from "./actions";
import { ReportsClient } from "@/components/admin/reports/ReportsClient";

export const instant = false;
type PageProps = { searchParams: Promise<{ filter?: string }> };

export default async function ReportsPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const [reports, categories] = await Promise.all([ listReports(filter), listReportCategories() ]);

    return (
        <ReportsClient
            initialReports={reports}
            initialCategories={categories}
            initialFilter={filter ?? "all"}
            currentUserId={session.user.id}
        />
    );
}