export const ADMIN_ROLE = {
    SUPER_ADMIN: "super_admin",
    ADMIN: "admin",
    EDITOR: "editor",
} as const;

export type AdminRole = (typeof ADMIN_ROLE)[keyof typeof ADMIN_ROLE];

export const ADMIN_ROLES = Object.values(ADMIN_ROLE) as [AdminRole, ...AdminRole[]];
