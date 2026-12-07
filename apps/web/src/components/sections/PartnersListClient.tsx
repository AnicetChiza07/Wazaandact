"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { HandshakeIcon } from "@phosphor-icons/react";

// Types
type Partner = {
    id: string;
    name: string;
    logoUrl: string | null;
    websiteUrl: string | null;
    categoryId: string | null;
};

type Category = {
    id: string;
    name: string;
};

type Props = {
    partners: Partner[];
    categories: Category[];
    locale: string;
    emptyMessage: string;
};

export function PartnersListClient({ partners, categories, locale, emptyMessage }: Props) {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    // ✅ Filtrer les partenaires par catégorie
    const filteredPartners = useMemo(() => {
        if (!selectedCategory) return partners;
        return partners.filter((p) => p.categoryId === selectedCategory);
    }, [partners, selectedCategory]);

    return (
        <section className="py-16 md:py-24">
            <div className="container mx-auto px-4">
                {/* ✅ Filtres par catégorie (uniquement s'il y en a plusieurs) */}
                {categories.length > 1 && (
                    <div className="mb-12 flex flex-wrap justify-center gap-2">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                                !selectedCategory
                                    ? "bg-primary text-white"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            {locale === "fr" ? "Tous" : "All"}
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                                    selectedCategory === cat.id
                                        ? "bg-primary text-white"
                                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                )}

                {/* ✅ Message si aucun partenaire */}
                {filteredPartners.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <HandshakeIcon size={48} className="mb-4 text-slate-300" />
                        <p className="text-base text-slate-500">{emptyMessage}</p>
                    </div>
                ) : (
                    // ✅ Grille simple de logos
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                        {filteredPartners.map((partner) => (
                            <PartnerCard key={partner.id} partner={partner} />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

// ✅ Carte partenaire ultra-simple : juste le logo
function PartnerCard({ partner }: { partner: Partner }) {
    const content = (
        <div className="flex h-[140px] items-center justify-center bg-white p-6">
            {partner.logoUrl ? (
                <Image
                    src={partner.logoUrl}
                    alt={partner.name}
                    width={180}
                    height={90}
                    sizes="(max-width: 640px) 40vw, (max-width: 1024px) 28vw, 18vw"
                    className="max-h-[64px] max-w-[150px] object-contain"
                />
            ) : (
                <HandshakeIcon size={36} className="text-slate-300" weight="regular" />
            )}
        </div>
    );

    // Si le partenaire a un site web, on fait un lien
    if (partner.websiteUrl) {
        return (
            <a
                href={partner.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-[20px] border border-slate-200 bg-white transition-colors duration-300 hover:border-primary/60"
            >
                {content}
            </a>
        );
    }

    // Sinon, juste une carte
    return (
        <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-white">
            {content}
        </div>
    );
}