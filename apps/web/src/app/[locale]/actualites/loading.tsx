import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <section className="section bg-white">
            <div className="container">
                {/* Squelette de l'article à la une */}
                <div className="mb-12 grid overflow-hidden rounded-[24px] border border-slate-200 bg-white md:grid-cols-2">
                    <div className="relative min-h-[260px] bg-slate-100 sm:min-h-[340px]">
                        <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
                    </div>
                    <div className="flex flex-col justify-center p-6 min-[481px]:p-8 lg:p-10">
                        <Skeleton className="mb-4 h-6 w-32" />
                        <Skeleton className="mb-3 h-4 w-48" />
                        <Skeleton className="mb-6 h-8 w-full max-w-md" />
                        <Skeleton className="mb-2 h-4 w-full" />
                        <Skeleton className="mb-2 h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                </div>

                {/* Squelette des filtres */}
                <div className="mb-8 flex gap-3 overflow-hidden">
                    <Skeleton className="h-10 w-24 rounded-full" />
                    <Skeleton className="h-10 w-32 rounded-full" />
                    <Skeleton className="h-10 w-28 rounded-full" />
                </div>

                {/* Squelette de la grille d'articles (6 cartes) */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="flex flex-col overflow-hidden rounded-[20px] border border-slate-200 bg-white">
                            <Skeleton className="aspect-[16/10] w-full rounded-none" />
                            <div className="flex flex-1 flex-col p-5">
                                <Skeleton className="mb-3 h-4 w-24" />
                                <Skeleton className="mb-3 h-6 w-full" />
                                <Skeleton className="mb-2 h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}