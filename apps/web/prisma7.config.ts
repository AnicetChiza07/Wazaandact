import { defineConfig } from 'prisma/config';
import dotenv from 'dotenv';

// Charge explicitement le fichier .env
dotenv.config();

export default defineConfig({
    schema: 'prisma/schema.prisma',
    datasource: {
        url: process.env.DATABASE_URL!,
    },
});