import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <section className="section bg-slate-50">
            <div className="container">
                {/* Recherche + filtres de catégories */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <Skeleton className="h-[52px] w-full rounded-full lg:max-w-[380px]" />

                    <div className="flex gap-2 overflow-hidden">
                        <Skeleton className="h-[46px] w-24 shrink-0 rounded-full" />
                        <Skeleton className="h-[46px] w-36 shrink-0 rounded-full" />
                        <Skeleton className="h-[46px] w-32 shrink-0 rounded-full" />
                        <Skeleton className="h-[46px] w-28 shrink-0 rounded-full" />
                    </div>
                </div>

                {/* Grille des documents (4 cartes sur 2 colonnes) */}
                <div className="mt-8 grid gap-5 md:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={i}
                            className="flex min-h-[260px] flex-col rounded-[24px] border border-slate-200 bg-white p-6 min-[481px]:p-7"
                        >
                            {/* Catégorie + date */}
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-4 w-28" />
                                <Skeleton className="h-1 w-1 rounded-full" />
                                <Skeleton className="h-4 w-24" />
                            </div>

                            {/* Titre */}
                            <Skeleton className="mt-4 h-7 w-full" />
                            <Skeleton className="mt-2 h-7 w-2/3" />

                            {/* Résumé (3 lignes) */}
                            <Skeleton className="mt-3 h-4 w-full" />
                            <Skeleton className="mt-2 h-4 w-full" />
                            <Skeleton className="mt-2 h-4 w-4/5" />

                            {/* Footer : badge PDF + lien lire */}
                            <div className="mt-auto flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                                <Skeleton className="h-7 w-20 rounded-full" />
                                <Skeleton className="h-4 w-28" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}