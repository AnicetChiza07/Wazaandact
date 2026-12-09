"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
    ArrowRightIcon,
    GraduationCapIcon,
    HandHeartIcon,
    UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr";

// Image de fond : à remplacer par une photo dédiée si besoin (public/images/)
const BACKGROUND = "/images/about.jpg";

const impacts = [
    { key: "education", icon: GraduationCapIcon },
    { key: "training", icon: UsersThreeIcon },
    { key: "autonomy", icon: HandHeartIcon },
] as const;

export default function DonationCta({ locale }: { locale: string }) {
    const t = useTranslations("DonationCta");

    return (
        <section className="relative isolate overflow-hidden bg-ink py-20 lg:py-28">
            {/* 1. Image de fond avec opacité réduite pour se fondre dans le thème sombre */}
            <Image
                src={BACKGROUND}
                alt=""
                fill
                sizes="100vw"
                quality={90}
                className="-z-20 object-cover opacity-50 lg:opacity-60"
            />

            {/* 2. Dégradé sophistiqué qui préserve la lisibilité tout en gardant l'image visible */}
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/90 to-ink/40"
            />

            {/* 3. Lueur d'ambiance (Glow) derrière les cartes pour un effet profond (visible uniquement sur desktop) */}
            <div
                aria-hidden="true"
                className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none hidden lg:block"
            />

            <div className="container relative z-10">
                <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
                    
                    {/* Colonne Gauche : Texte et Actions */}
                    <div className="flex flex-col items-start">
                        {/* Badge discret pour structurer le titre */}
                        <span className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary backdrop-blur-sm mb-6">
                            {t("badge") || "Soutenez notre mission"}
                        </span>

                        <h2 className="max-w-[600px] text-[clamp(32px,5vw,56px)] font-display font-bold leading-[1.1] text-white">
                            {t("title")}{" "}
                            <span className="bg-linear-to-r from-primary to-white bg-clip-text text-transparent">
                                {t("accent")}
                            </span>
                        </h2>

                        <p className="mt-6 max-w-[500px] text-[16px] leading-relaxed text-white/70">
                            {t("description")}
                        </p>

                        {/* Boutons : 100% de largeur sur mobile, taille auto sur tablette+ */}
                        <div className="mt-10 flex w-full flex-col gap-4 sm:flex-row sm:items-center">
                            <Link
                                href={`/${locale}/don`}
                                className="group inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-primary px-8 py-[14px] text-[15px] font-bold text-ink transition-all duration-300 hover:bg-white hover:shadow-lg hover:shadow-primary/20 focus-visible:outline-white"
                            >
                                {t("donate")}
                                <ArrowRightIcon 
                                    size={18} 
                                    weight="bold" 
                                    className="ml-2 transition-transform duration-300 group-hover:translate-x-1" 
                                />
                            </Link>
                            
                            <Link
                                href={`/${locale}/contact`}
                                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-[14px] text-[15px] font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-primary/50 hover:bg-white/10 hover:text-primary focus-visible:outline-white"
                            >
                                {t("contact")}
                                <ArrowRightIcon
                                    size={16}
                                    weight="regular"
                                    className="transition-transform duration-300 group-hover:translate-x-1"
                                />
                            </Link>
                        </div>
                    </div>

                    {/* Colonne Droite : Cartes d'impact interactives (CACHÉES sur mobile, visibles sur lg+) */}
                    <ul className="hidden flex-col gap-4 lg:flex">
                        {impacts.map((item, index) => (
                            <li
                                key={item.key}
                                className="group relative flex items-start gap-5 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md transition-all duration-500 ease-out hover:-translate-y-1 hover:border-primary/50 hover:bg-white/10"
                                style={{ transitionDelay: `${index * 50}ms` }}
                            >
                                {/* Icône avec transition élégante */}
                                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-ink">
                                    <item.icon size={26} weight="regular" />
                                </span>
                                
                                <div className="flex-1 pt-1">
                                    <h3 className="font-display text-[18px] font-semibold leading-tight text-white transition-colors duration-300 group-hover:text-primary">
                                        {t(`impacts.${item.key}.title`)}
                                    </h3>
                                    <p className="mt-2 text-[15px] leading-snug text-white/60 transition-colors duration-300 group-hover:text-white/90">
                                        {t(`impacts.${item.key}.text`)}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}