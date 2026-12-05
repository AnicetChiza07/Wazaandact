import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { admin } from "better-auth/plugins";
import { ADMIN_ROLE } from "@/lib/auth/roles";
import { accessControl, authRoles } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

const baseURL = process.env.BETTER_AUTH_URL;
const secret = process.env.BETTER_AUTH_SECRET;

if (!baseURL) {
    throw new Error("BETTER_AUTH_URL is not configured.");
}

if (!secret || secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters.");
}

export const auth = betterAuth({
    appName: "Waza and Act Admin",
    baseURL,
    secret,
    trustedOrigins: [baseURL],
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    emailAndPassword: {
        enabled: true,
        disableSignUp: false,
        minPasswordLength: 8,
        maxPasswordLength: 128,
    },
    rateLimit: {
        enabled: true,
        storage: "database",
        window: 60,
        max: 100,
        customRules: {
            "/sign-in/email": { window: 60, max: 5 },
        },
    },
    plugins: [
        admin({
            ac: accessControl,
            roles: authRoles,
            defaultRole: ADMIN_ROLE.EDITOR,
            // Generic Better Auth user administration is Super Admin only.
            // Admins will use restricted server routes for editor accounts.
            adminRoles: [ADMIN_ROLE.SUPER_ADMIN],
        }),
    ],
});
