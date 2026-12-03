import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { isValidCategoryType, type CategoryType } from "@/lib/category-helpers";
import { listCategories } from "./actions";
import { CategoriesClient } from "@/components/admin/categories/CategoriesClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ tab?: string }>;
};

export default async function CategoriesPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { tab } = await searchParams;
    const type: CategoryType = isValidCategoryType(tab ?? "") ? (tab as CategoryType) : "articles";

    const categories = await listCategories(type);

    return <CategoriesClient initialType={type} initialCategories={categories} />;
}