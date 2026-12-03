/**
 * Données de démonstration de la galerie.
 * Les catégories et les photos proviendront du backend une fois connecté.
 */

const EXTENSION = "jpg";

export type GalleryCategoryId =
    | "education"
    | "protection"
    | "health"
    | "climateGender"
    | "conflictResolution";

export type GalleryImage = {
    id: string;
    src: string;
    categoryId: GalleryCategoryId;
    aspectRatio: string;
};

export const galleryCategories: GalleryCategoryId[] = [
    "education",
    "protection",
    "health",
    "climateGender",
    "conflictResolution",
];

const demoImages: Array<{
    categoryId: GalleryCategoryId;
    aspectRatio: string;
}> = [
    { categoryId: "education", aspectRatio: "4 / 5" },
    { categoryId: "protection", aspectRatio: "3 / 2" },
    { categoryId: "health", aspectRatio: "1 / 1" },
    { categoryId: "climateGender", aspectRatio: "4 / 5" },
    { categoryId: "conflictResolution", aspectRatio: "3 / 2" },
    { categoryId: "education", aspectRatio: "3 / 2" },
    { categoryId: "protection", aspectRatio: "4 / 5" },
];

export const gallery: GalleryImage[] = demoImages.map((item, index) => ({
    id: `image-${index + 1}`,
    src: `/images/image-${index + 1}.${EXTENSION}`,
    categoryId: item.categoryId,
    aspectRatio: item.aspectRatio,
}));