import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <section className="section bg-slate-50">
            <div className="container">
                {/* Filtres de catégories */}
                <div className="flex gap-2 overflow-hidden pb-2">
                    <Skeleton className="h-[52px] w-24 shrink-0 rounded-full" />
                    <Skeleton className="h-[52px] w-36 shrink-0 rounded-full" />
                    <Skeleton className="h-[52px] w-32 shrink-0 rounded-full" />
                    <Skeleton className="h-[52px] w-28 shrink-0 rounded-full" />
                </div>

                {/* Grille Masonry simulée (hauteurs variées pour l'effet) */}
                <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
                    {Array.from({ length: 9 }).map((_, i) => {
                        // Simulation de hauteurs variées pour l'effet masonry
                        const heights = ["aspect-[4/3]", "aspect-[3/4]", "aspect-square", "aspect-[16/9]", "aspect-[2/3]"];
                        const heightClass = heights[i % heights.length];

                        return (
                            <div
                                key={i}
                                className={`mb-4 break-inside-avoid overflow-hidden rounded-[24px] border border-slate-200 bg-white ${heightClass}`}
                            >
                                <Skeleton className="h-full w-full rounded-none" />
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}