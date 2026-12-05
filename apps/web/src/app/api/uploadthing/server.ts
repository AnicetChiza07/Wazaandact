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

    // ✅ NOUVELLE ROUTE pour les PDFs des offres d'emploi
    jobPdf: f({ blob: { maxFileSize: "4MB", maxFileCount: 1 } })
        .input(z.object({ jobId: z.string().optional() }))
        .middleware(async ({ input }) => {
            return { jobId: input.jobId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Upload terminé pour l'offre :", metadata.jobId);
            console.log("URL du fichier :", file.url);
        }), 
        
    // ✅ NOUVELLE ROUTE pour les portraits des témoignages
    testimonialPortrait: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .input(z.object({ testimonialId: z.string().optional() }))
        .middleware(async ({ input }) => {
            return { testimonialId: input.testimonialId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Upload terminé pour le témoignage :", metadata.testimonialId);
            console.log("URL du fichier :", file.url);
        }),

    // ✅ NOUVELLE ROUTE pour les logos des partenaires
    partnerLogo: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .input(z.object({ partnerId: z.string().optional() }))
        .middleware(async ({ input }) => {
            return { partnerId: input.partnerId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Upload terminé pour le partenaire :", metadata.partnerId);
            console.log("URL du fichier :", file.url);
        }),

    // ✅ NOUVELLE ROUTE pour les images de la galerie
    galleryImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .input(z.object({ galleryItemId: z.string().optional() }))
        .middleware(async ({ input }) => {
            return { galleryItemId: input.galleryItemId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Upload terminé pour la galerie :", metadata.galleryItemId);
            console.log("URL du fichier :", file.url);
        }),
    // ✅ ROUTE CORRIGÉE pour les logos du site
    siteLogo: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .input(z.object({ settingId: z.string().optional() })) // <-- Pas de .optional() ici à la fin
        .middleware(async ({ input }) => {
            return { settingId: input.settingId };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Upload terminé pour le logo du site :", metadata.settingId);
            console.log("URL du fichier :", file.url);
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;