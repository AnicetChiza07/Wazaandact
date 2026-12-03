"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    XIcon,
} from "@phosphor-icons/react";
import {
    gallery,
    galleryCategories,
    type GalleryCategoryId,
    type GalleryImage,
} from "@/data/gallery";

export default function GalleryListing() {
    const t = useTranslations("GalleryPage");
    const captions = useTranslations("Gallery");
    const [activeCategory, setActiveCategory] = useState<
        GalleryCategoryId | "all"
    >("all");
    const [activeImageIndex, setActiveImageIndex] = useState<number | null>(
        null,
    );

    const filteredImages =
        activeCategory === "all"
            ? gallery
            : gallery.filter((image) => image.categoryId === activeCategory);

    const activeImage =
        activeImageIndex === null
            ? null
            : filteredImages[activeImageIndex] ?? null;

    function categoryCount(category: GalleryCategoryId | "all") {
        return category === "all"
            ? gallery.length
            : gallery.filter((image) => image.categoryId === category).length;
    }

    function showPreviousImage() {
        setActiveImageIndex((index) => {
            if (index === null || filteredImages.length === 0) {
                return index;
            }

            return (index - 1 + filteredImages.length) % filteredImages.length;
        });
    }

    function showNextImage() {
        setActiveImageIndex((index) => {
            if (index === null || filteredImages.length === 0) {
                return index;
            }

            return (index + 1) % filteredImages.length;
        });
    }

    useEffect(() => {
        if (activeImageIndex === null) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setActiveImageIndex(null);
            }

            if (event.key === "ArrowLeft") {
                showPreviousImage();
            }

            if (event.key === "ArrowRight") {
                showNextImage();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [activeImageIndex, filteredImages.length]);

    function imageAlt(image: GalleryImage, index: number) {
        const titleKey = `items.${image.id}.title`;

        return captions.has(titleKey)
            ? captions(titleKey)
            : t("imageAlt", { number: index + 1 });
    }

    return (
        <section className="section bg-slate-50">
            <div className="container">
                {/* Filtres de catégories */}
                <div
                    aria-label={t("categoriesLabel")}
                    className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    <button
                        type="button"
                        aria-pressed={activeCategory === "all"}
                        onClick={() => {
                            setActiveCategory("all");
                            setActiveImageIndex(null);
                        }}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-3 text-[13px] font-semibold transition-colors ${
                            activeCategory === "all"
                                ? "border-ink bg-ink text-white"
                                : "border-slate-200 bg-white text-ink hover:border-primary"
                        }`}
                    >
                        {t("all")}
                        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white/15 px-1.5 text-[11px]">
                            {categoryCount("all")}
                        </span>
                    </button>

                    {galleryCategories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            aria-pressed={activeCategory === category}
                            onClick={() => {
                                setActiveCategory(category);
                                setActiveImageIndex(null);
                            }}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-3 text-[13px] font-semibold transition-colors ${
                                activeCategory === category
                                    ? "border-ink bg-ink text-white"
                                    : "border-slate-200 bg-white text-ink hover:border-primary"
                            }`}
                        >
                            {t(`categories.${category}`)}
                            <span
                                className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] ${
                                    activeCategory === category
                                        ? "bg-white/15 text-white"
                                        : "bg-slate-100 text-slate-600"
                                }`}
                            >
                                {categoryCount(category)}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Grille Masonry */}
                {filteredImages.length > 0 ? (
                    <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
                        {filteredImages.map((image, index) => (
                            <button
                                key={image.id}
                                type="button"
                                onClick={() => setActiveImageIndex(index)}
                                aria-label={t("openImage", {
                                    number: index + 1,
                                })}
                                className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-[24px] border border-slate-200 bg-white text-left"
                            >
                                <span
                                    className="relative block w-full overflow-hidden bg-slate-200"
                                    style={{ aspectRatio: image.aspectRatio }}
                                >
                                    <Image
                                        src={image.src}
                                        alt={imageAlt(image, index)}
                                        fill
                                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                                    />

                                    <span className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />

                                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                                        <span>
                                            <span className="block text-[12px] font-medium text-white/75">
                                                {t(
                                                    `categories.${image.categoryId}`,
                                                )}
                                            </span>

                                            {captions.has(
                                                `items.${image.id}.title`,
                                            ) && (
                                                <span className="mt-1 block font-display text-[17px] font-semibold text-white">
                                                    {captions(
                                                        `items.${image.id}.title`,
                                                    )}
                                                </span>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p className="mt-8 rounded-[24px] border border-slate-200 bg-white p-6 text-[15px] text-slate-600">
                        {t("empty")}
                    </p>
                )}
            </div>

            {/* Visionneuse */}
            {activeImage && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={t("viewerLabel")}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
                    onClick={() => setActiveImageIndex(null)}
                >
                    <button
                        type="button"
                        onClick={() => setActiveImageIndex(null)}
                        aria-label={t("close")}
                        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-primary hover:bg-primary hover:text-ink"
                    >
                        <XIcon size={20} />
                    </button>

                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            showPreviousImage();
                        }}
                        aria-label={t("previous")}
                        className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-primary hover:bg-primary hover:text-ink min-[481px]:left-6"
                    >
                        <ArrowLeftIcon size={19} />
                    </button>

                    <div
                        className="relative h-[72vh] max-h-[850px] w-full max-w-[1100px]"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <Image
                            src={activeImage.src}
                            alt={imageAlt(
                                activeImage,
                                activeImageIndex ?? 0,
                            )}
                            fill
                            sizes="100vw"
                            className="object-contain"
                        />

                        {captions.has(
                            `items.${activeImage.id}.title`,
                        ) && (
                            <div className="absolute inset-x-0 -bottom-12 text-center text-[14px] text-white/80">
                                {captions(
                                    `items.${activeImage.id}.title`,
                                )}
                                {captions.has(
                                    `items.${activeImage.id}.place`,
                                ) && (
                                    <span>
                                        {" "}
                                        ·{" "}
                                        {captions(
                                            `items.${activeImage.id}.place`,
                                        )}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            showNextImage();
                        }}
                        aria-label={t("next")}
                        className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-primary hover:bg-primary hover:text-ink min-[481px]:right-6"
                    >
                        <ArrowRightIcon size={19} />
                    </button>
                </div>
            )}
        </section>
    );
}