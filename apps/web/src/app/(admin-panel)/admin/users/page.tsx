import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listUsers } from "./actions";
import { UsersClient } from "@/components/admin/users/UsersClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ filter?: string }>;
};

export default async function UsersPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const users = await listUsers(filter);

    return (
        <UsersClient
            initialUsers={users}
            initialFilter={filter ?? "all"}
            currentUserId={session.user.id}
            currentUserRole={session.user.role ?? "editor"}
        />
    );
}