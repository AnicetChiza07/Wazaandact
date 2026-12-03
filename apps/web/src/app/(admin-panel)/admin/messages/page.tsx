import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listMessages } from "./actions";
import { MessagesClient } from "@/components/admin/messages/MessagesClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ filter?: string }>;
};

export default async function MessagesPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const messages = await listMessages(filter);

    return <MessagesClient initialMessages={messages} initialFilter={filter ?? "all"} />;
}