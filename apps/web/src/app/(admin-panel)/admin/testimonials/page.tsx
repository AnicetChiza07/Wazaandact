import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth/guards";
import { listTestimonials, listTestimonialCategories } from "./actions";
import { TestimonialsClient } from "@/components/admin/testimonials/TestimonialsClient";

export const instant = false;

type PageProps = {
    searchParams: Promise<{ filter?: string }>;
};

export default async function TestimonialsPage({ searchParams }: PageProps) {
    const session = await getAdminSession(await headers());
    if (!session) redirect("/admin/login");

    const { filter } = await searchParams;
    const [testimonials, categories] = await Promise.all([
        listTestimonials(filter),
        listTestimonialCategories(),
    ]);

    return (
        <TestimonialsClient
            initialTestimonials={testimonials}
            initialCategories={categories}
            initialFilter={filter ?? "all"}
            currentUserId={session.user.id}
        />
    );
}