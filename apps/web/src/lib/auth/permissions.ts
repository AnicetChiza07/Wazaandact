import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";
import { ADMIN_ROLE } from "@/lib/auth/roles";

const contentActions = ["read", "create", "update", "publish", "delete"] as const;
const categoryActions = ["read", "create", "update", "delete"] as const;
const messageActions = ["read", "update", "archive", "delete"] as const;
const mediaActions = ["read", "upload", "delete"] as const;

export const statement = {
    ...defaultStatements,
    article: contentActions,
    job: contentActions,
    report: contentActions,
    partner: contentActions,
    achievement: contentActions,
    testimonial: contentActions,
    gallery: contentActions,
    category: categoryActions,
    message: messageActions,
    media: mediaActions,
    staff: ["read", "create-editor", "update-editor", "disable-editor"],
    settings: ["read", "update"],
} as const;

export const accessControl = createAccessControl(statement);

const allContentPermissions = {
    article: [...contentActions],
    job: [...contentActions],
    report: [...contentActions],
    partner: [...contentActions],
    achievement: [...contentActions],
    testimonial: [...contentActions],
    gallery: [...contentActions],
} as const;

export const superAdminRole = accessControl.newRole({
    ...adminAc.statements,
    user: ["create", "list", "set-role", "ban", "delete", "set-password", "set-email", "get", "update"],
    ...allContentPermissions,
    category: [...categoryActions],
    message: [...messageActions],
    media: [...mediaActions],
    staff: ["read", "create-editor", "update-editor", "disable-editor"],
    settings: ["read", "update"],
});

export const adminRole = accessControl.newRole({
    ...allContentPermissions,
    category: [...categoryActions],
    message: ["read", "update", "archive"],
    media: [...mediaActions],
    staff: ["read", "create-editor", "update-editor"],
    settings: ["read"],
});

export const editorRole = accessControl.newRole({
    article: ["read", "create", "update"],
    job: ["read", "create", "update"],
    report: ["read", "create", "update"],
    partner: ["read", "create", "update"],
    achievement: ["read", "create", "update"],
    testimonial: ["read", "create", "update"],
    gallery: ["read", "create", "update"],
    category: ["read"],
    media: ["read", "upload"],
});

export const authRoles = {
    [ADMIN_ROLE.SUPER_ADMIN]: superAdminRole,
    [ADMIN_ROLE.ADMIN]: adminRole,
    [ADMIN_ROLE.EDITOR]: editorRole,
};
