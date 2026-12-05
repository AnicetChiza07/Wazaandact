import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listJobs, listJobCategories } from "./actions";
import { JobsClient } from "@/components/admin/jobs/JobsClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ filter?: string }>;
};

export default async function JobsPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const [jobs, categories] = await Promise.all([
        listJobs(filter),
        listJobCategories(),
    ]);

    return (
        <JobsClient
            initialJobs={jobs}
            initialCategories={categories}
            initialFilter={filter ?? "all"}
            currentUserId={session.user.id}
        />
    );
}