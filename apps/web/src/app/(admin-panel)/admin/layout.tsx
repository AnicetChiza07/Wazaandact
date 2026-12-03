import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { ToastProvider } from "@/components/admin/ToastProvider";
import { getAdminSession } from "@/lib/auth/guards";

export const instant = false;

export default async function ProtectedAdminLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    const session = await getAdminSession(await headers());

    if (!session) {
        redirect("/admin/login");
    }

    return (
        <ToastProvider>
            <AdminShell
                user={{
                    name: session.user.name || "Utilisateur",
                    email: session.user.email || "",
                    role: String(session.user.role ?? "editor"),
                }}
            >
                {children}
            </AdminShell>
        </ToastProvider>
    );
}