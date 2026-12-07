import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

// Création de l'adaptateur avec l'URL de la base de données
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

// Injection de l'adaptateur dans PrismaClient
export const db = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = db;
}