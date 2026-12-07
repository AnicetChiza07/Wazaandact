import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <section className="section bg-slate-50">
            <div className="container">
                {/* Filtres de catégories */}
                <div className="flex gap-2 overflow-hidden">
                    <Skeleton className="h-[52px] w-40 rounded-full" />
                    <Skeleton className="h-[52px] w-32 rounded-full" />
                    <Skeleton className="h-[52px] w-36 rounded-full" />
                    <Skeleton className="h-[52px] w-28 rounded-full" />
                </div>

                {/* Grille des offres (9 cartes) */}
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <div
                            key={i}
                            className="flex min-h-[300px] flex-col rounded-[24px] border border-slate-200 bg-white p-6"
                        >
                            {/* Icône + catégorie */}
                            <div className="flex flex-wrap items-center gap-3">
                                <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
                                <Skeleton className="h-7 w-24 rounded-full" />
                            </div>

                            {/* Titre */}
                            <Skeleton className="mt-5 h-6 w-full" />
                            <Skeleton className="mt-2 h-6 w-3/4" />

                            {/* Résumé */}
                            <Skeleton className="mt-3 h-4 w-full" />
                            <Skeleton className="mt-2 h-4 w-5/6" />

                            {/* Footer : deadline + bouton lire */}
                            <div className="mt-auto border-t border-slate-100 pt-5">
                                <Skeleton className="h-4 w-48" />
                                <div className="mt-3 flex items-center justify-between">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-8 w-8 rounded-full" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}