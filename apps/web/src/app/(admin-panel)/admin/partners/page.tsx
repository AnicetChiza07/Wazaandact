import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listPartners, listPartnerCategories } from "./actions";
import { PartnersClient } from "@/components/admin/partners/PartnersClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ filter?: string }>;
};

export default async function PartnersPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const [partners, categories] = await Promise.all([
        listPartners(filter),
        listPartnerCategories(),
    ]);

    return (
        <PartnersClient
            initialPartners={partners}
            initialCategories={categories}
            initialFilter={filter ?? "all"}
            currentUserId={session.user.id}
        />
    );
}