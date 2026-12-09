"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeftIcon, ArrowRightIcon, MapPinLineIcon } from "@phosphor-icons/react";

type AchievementData = {
    id: string;
    imageUrl: string;
    title: string;
    location: string;
    description: string;
};

type Props = {
    items: AchievementData[];
};

const GAP = 24;

export default function AchievementsCarousel({ items }: Props) {
    const trackRef = useRef<HTMLUListElement>(null);
    const [canPrev, setCanPrev] = useState(false);
    const [canNext, setCanNext] = useState(true);

    const update = useCallback(() => {
        const el = trackRef.current;
        if (!el) return;
        const max = el.scrollWidth - el.clientWidth;
        setCanPrev(el.scrollLeft > 4);
        setCanNext(el.scrollLeft < max - 4);
    }, []);

    useEffect(() => {
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, [update]);

    const scrollByCard = (direction: 1 | -1) => {
        const el = trackRef.current;
        if (!el) return;
        const card = el.querySelector("li");
        const step = (card?.getBoundingClientRect().width ?? el.clientWidth) + GAP;
        el.scrollBy({ left: step * direction, behavior: "smooth" });
    };

    const arrowClass = (visible: boolean) =>
        `flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-ink transition-colors duration-300 hover:border-primary hover:text-primary md:h-[52px] md:w-[52px] ${
            visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`;

    return (
        <div className="mt-10 min-[481px]:mt-14">
            <ul
                ref={trackRef}
                onScroll={update}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-6 md:px-0"
            >
                {items.map((item, index) => (
                    <li
                        key={item.id}
                        className="group relative h-[420px] shrink-0 basis-full snap-start overflow-hidden rounded-[24px] bg-ink shadow-xl shadow-black/10 min-[481px]:h-[460px] md:basis-[calc((100%-24px)/2)] lg:basis-[calc((100%-48px)/3)]"
                    >
                        <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                            priority={index < 3}
                            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                        />

                        {/* ✅ DÉGRADÉ QUI MONTE DU BAS VERS LE HAUT (comme sur ton image hero) */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                        {/* Numéro élégant */}
                        <span className="absolute right-5 top-5 flex h-[36px] w-[36px] items-center justify-center rounded-full bg-primary text-[13px] font-bold text-ink shadow-lg min-[481px]:h-[44px] min-[481px]:w-[44px] min-[481px]:text-[15px]">
                            {String(index + 1).padStart(2, "0")}
                        </span>

                        {/* Zone de texte avec le dégradé en fond */}
                        <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                            <span className="inline-flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-wider text-primary min-[481px]:text-[13px]">
                                <MapPinLineIcon size={15} weight="regular" className="shrink-0" />
                                <span className="truncate">{item.location}</span>
                            </span>

                            <h3 className="mt-2 font-display text-[clamp(18px,1.6vw,22px)] font-semibold leading-[1.2] text-white">
                                {item.title}
                            </h3>

                            {/* Description */}
                            <div className="grid grid-rows-[1fr] lg:grid-rows-[0fr] transition-[grid-template-rows,opacity] duration-500 lg:opacity-0 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100">
                                <p className="overflow-hidden text-[13px] leading-relaxed text-white/80 min-[481px]:text-[14px]">
                                    <span className="block pt-3 line-clamp-3">
                                        {item.description}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {/* Boutons de navigation centrés en bas */}
            <div className="mt-6 flex items-center justify-center gap-4">
                <button
                    type="button"
                    onClick={() => scrollByCard(-1)}
                    aria-label="Précédent"
                    tabIndex={canPrev ? 0 : -1}
                    className={arrowClass(canPrev)}
                >
                    <ArrowLeftIcon size={20} weight="regular" className="md:size-[22]" />
                </button>
                <button
                    type="button"
                    onClick={() => scrollByCard(1)}
                    aria-label="Suivant"
                    tabIndex={canNext ? 0 : -1}
                    className={arrowClass(canNext)}
                >
                    <ArrowRightIcon size={20} weight="regular" className="md:size-[22]" />
                </button>
            </div>
        </div>
    );
}