import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listAuditLogs } from "./actions";
import { AuditClient } from "@/components/admin/audit/AuditClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ entityType?: string; action?: string }>;
};

export default async function AuditPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { entityType, action } = await searchParams;
    const logs = await listAuditLogs(entityType, action);

    return (
        <AuditClient
            initialLogs={logs}
            initialEntityType={entityType ?? "all"}
            initialAction={action ?? "all"}
        />
    );
}