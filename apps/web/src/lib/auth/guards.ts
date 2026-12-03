import "server-only";

import { ADMIN_ROLES, type AdminRole } from "@/lib/auth/roles";
import { auth } from "@/lib/auth";

export function isAdminRole(role: unknown): role is AdminRole {
    return (
        typeof role === "string" &&
        (ADMIN_ROLES as readonly string[]).includes(role)
    );
}

export async function getAdminSession(requestHeaders: Headers) {
    const session = await auth.api.getSession({ headers: requestHeaders });

    if (!session || !isAdminRole(session.user.role)) {
        return null;
    }

    return session;
}
