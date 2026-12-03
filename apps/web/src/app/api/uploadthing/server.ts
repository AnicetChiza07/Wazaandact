import { createUploadthing, type FileRouter } from "uploadthing/next";
import { z } from "zod";

const f = createUploadthing();

export const ourFileRouter = {
    // Route pour les images de couverture (articles, réalisations)
    articleCover: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .input(z.object({ articleId: z.string().optional() }))
        .middleware(async ({ input }) => {
            return { articleId: input.articleId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Upload terminé pour l'article :", metadata.articleId);
            console.log("URL du fichier :", file.url);
        }),

    // ✅ NOUVELLE ROUTE pour les PDFs des rapports
    reportPdf: f({ blob: { maxFileSize: "4MB", maxFileCount: 1 } })
        .input(z.object({ reportId: z.string().optional() }))
        .middleware(async ({ input }) => {
            return { reportId: input.reportId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Upload terminé pour le rapport :", metadata.reportId);
            console.log("URL du fichier :", file.url);
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;