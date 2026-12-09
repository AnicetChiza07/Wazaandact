"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Icon } from "@phosphor-icons/react";
import {
    CalendarCheckIcon,
    GraduationCapIcon,
    HammerIcon,
    HandHeartIcon,
    MapPinAreaIcon,
    UsersThreeIcon,
} from "@phosphor-icons/react";
import { stats } from "@/data/stats";

/** Icône de chaque statistique, selon son identifiant. */
const icons: Record<string, Icon> = {
    youth: GraduationCapIcon,
    trained: HammerIcon,
    neighborhoods: MapPinAreaIcon,
    projects: HandHeartIcon,
    years: CalendarCheckIcon,
};

const DURATION_MS = 2000;

/** Compte de 0 à `target` une fois que l’élément devient visible. */
function useCountUp(target: number) {
    const ref = useRef<HTMLSpanElement>(null);
    const [value, setValue] = useState(0);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const duration = reducedMotion ? 1 : DURATION_MS;
        let frame = 0;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                setIsVisible(true);

                const start = performance.now();
                const tick = (now: number) => {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 4);
                    setValue(Math.round(target * eased));

                    if (progress < 1) {
                        frame = requestAnimationFrame(tick);
                    }
                };
                frame = requestAnimationFrame(tick);
            },
            { threshold: 0.2 }
        );

        observer.observe(element);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [target]);

    return { ref, value, isVisible };
}

function StatItem({
    id,
    target,
    suffix,
    label,
    locale,
    highlight,
}: {
    id: string;
    target: number;
    suffix?: string;
    label: string;
    locale: string;
    highlight?: boolean;
}) {
    const { ref, value, isVisible } = useCountUp(target);
    const IconComponent = icons[id] ?? UsersThreeIcon;

    return (
        <li
            className={`group relative flex w-full items-center gap-4 rounded-2xl border p-5 transition-all duration-500 ease-out
                ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}
                ${
                    highlight
                        ? "border-primary bg-primary shadow-lg shadow-primary/20"
                        : "border-white/10 bg-white/5 hover:border-primary/50 hover:bg-white/10 hover:-translate-y-1"
                }`}
        >
            {/* Icône en contour (regular) */}
            <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300
                    ${highlight ? "bg-ink text-primary" : "bg-primary/20 text-primary group-hover:bg-primary group-hover:text-ink"}`}
            >
                <IconComponent size={24} weight="regular" />
            </span>

            {/* Texte */}
            <span className="min-w-0 flex-1">
                {/* CHIFFRE EN font-sans (police des paragraphes) */}
                <span
                    ref={ref}
                    aria-label={`${new Intl.NumberFormat(locale).format(target)}${suffix ?? ""}`}
                    className={`block font-sans text-3xl sm:text-4xl font-bold leading-none tracking-tight tabular-nums transition-colors duration-300
                        ${highlight ? "text-ink" : "bg-linear-to-r from-white to-white/70 bg-clip-text text-transparent group-hover:from-primary group-hover:to-white"}`}
                >
                    {new Intl.NumberFormat(locale).format(value)}
                    {suffix && <span className="text-2xl sm:text-3xl text-primary font-semibold">{suffix}</span>}
                </span>

                <span
                    className={`mt-2 block text-sm sm:text-[15px] font-medium leading-snug transition-colors duration-300
                        ${highlight ? "text-ink/80" : "text-white/60 group-hover:text-white/90"}`}
                >
                    {label}
                </span>
            </span>
        </li>
    );
}

export default function Stats() {
    const t = useTranslations("Stats");
    
    // ✅ CORRECTION ICI : On appelle le Hook au niveau supérieur du composant
    const locale = useLocale();

    // Layout en pyramide inversée : 3 en haut, 2 centrés en bas
    const topRow = stats.slice(0, 3);
    const bottomRow = stats.slice(3);

    return (
        <section className="relative overflow-hidden bg-ink py-20 lg:py-28">
            {/* Effet de lueur d'arrière-plan subtil */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="container relative z-10">
                {/* En-tête */}
                <div className="flex flex-col items-center text-center mb-12 lg:mb-16">
                    <span className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary backdrop-blur-sm">
                        {t("badge")}
                    </span>

                    <h2 className="mt-5 max-w-2xl text-[clamp(28px,4vw,48px)] font-display font-bold leading-[1.15] text-white">
                        {t("title")}{" "}
                        <span className="bg-linear-to-r from-primary to-white bg-clip-text text-transparent">
                            {t("accent")}
                        </span>
                    </h2>
                </div>

                {/* Grille des statistiques */}
                <div className="flex flex-col gap-4 sm:gap-6">
                    {/* Rangée du haut : 3 cartes */}
                    {topRow.length > 0 && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            {topRow.map((stat) => (
                                <StatItem
                                    key={stat.id}
                                    id={stat.id}
                                    target={stat.value}
                                    suffix={stat.suffix}
                                    label={t(`items.${stat.id}`)}
                                    locale={locale}
                                    highlight={stat.highlight}
                                />
                            ))}
                        </ul>
                    )}

                    {/* Rangée du bas : 2 cartes centrées */}
                    {bottomRow.length > 0 && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto w-full">
                            {bottomRow.map((stat) => (
                                <StatItem
                                    key={stat.id}
                                    id={stat.id}
                                    target={stat.value}
                                    suffix={stat.suffix}
                                    label={t(`items.${stat.id}`)}
                                    locale={locale}
                                    highlight={stat.highlight}
                                />
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}