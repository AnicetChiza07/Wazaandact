import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listGalleryItems, listGalleryCategories } from "./actions";
import { GalleryClient } from "@/components/admin/gallery/GalleryClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ filter?: string; category?: string }>;
};

export default async function GalleryPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter, category } = await searchParams;
    const [items, categories] = await Promise.all([
        listGalleryItems(filter, category),
        listGalleryCategories(),
    ]);

    return (
        <GalleryClient
            initialItems={items}
            initialCategories={categories}
            initialFilter={filter ?? "all"}
            initialCategory={category ?? "all"}
            currentUserId={session.user.id}
        />
    );
}