import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listArticles, listArticleCategories } from "./actions";
import { ArticlesClient } from "@/components/admin/articles/ArticlesClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ filter?: string }>;
};

export default async function ArticlesPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const [articles, categories] = await Promise.all([
        listArticles(filter),
        listArticleCategories(),
    ]);

    return (
        <ArticlesClient
            initialArticles={articles}
            initialCategories={categories}
            initialFilter={filter ?? "all"}
            currentUserId={session.user.id}
        />
    );
}