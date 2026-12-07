import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <>
            {/* Hero */}
            <section className="relative flex min-h-[560px] h-[70vh] items-center overflow-hidden bg-ink">
                <Skeleton className="absolute inset-0 rounded-none bg-slate-700" />
                <div className="absolute inset-0 bg-linear-to-b from-black/65 via-black/50 to-ink/80" />

                <div className="container relative z-10 py-32 md:py-40 lg:py-48">
                    {/* Lien retour */}
                    <div className="mb-6 flex items-center gap-2">
                        <Skeleton className="h-4 w-4 rounded-full bg-white/20" />
                        <Skeleton className="h-4 w-32 bg-white/20" />
                    </div>

                    {/* Titre */}
                    <Skeleton className="h-12 w-full max-w-[900px] bg-white/20" />
                    <Skeleton className="mt-3 h-12 w-3/4 max-w-[680px] bg-white/20" />
                </div>
            </section>

            {/* Contenu : 2 colonnes */}
            <section className="section bg-white">
                <div className="container">
                    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
                        {/* Colonne de gauche : description */}
                        <article className="order-2 min-w-0 lg:order-1">
                            <div className="space-y-9">
                                {/* Section 1 */}
                                <Skeleton className="h-8 w-2/3" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />

                                {/* Section 2 */}
                                <Skeleton className="h-8 w-1/2" />
                                <div className="space-y-3">
                                    <div className="flex gap-3">
                                        <Skeleton className="mt-[10px] h-2 w-2 shrink-0 rounded-full" />
                                        <Skeleton className="h-4 w-full" />
                                    </div>
                                    <div className="flex gap-3">
                                        <Skeleton className="mt-[10px] h-2 w-2 shrink-0 rounded-full" />
                                        <Skeleton className="h-4 w-5/6" />
                                    </div>
                                    <div className="flex gap-3">
                                        <Skeleton className="mt-[10px] h-2 w-2 shrink-0 rounded-full" />
                                        <Skeleton className="h-4 w-4/5" />
                                    </div>
                                    <div className="flex gap-3">
                                        <Skeleton className="mt-[10px] h-2 w-2 shrink-0 rounded-full" />
                                        <Skeleton className="h-4 w-full" />
                                    </div>
                                </div>

                                {/* Section 3 */}
                                <Skeleton className="h-8 w-2/3" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                            </div>
                        </article>

                        {/* Colonne de droite : panneau d'informations */}
                        <aside className="order-1 lg:order-2">
                            <div className="relative overflow-hidden rounded-[24px] bg-ink p-6 text-white min-[481px]:p-7">
                                {/* Badge catégorie */}
                                <Skeleton className="h-9 w-32 rounded-full bg-white/10" />

                                {/* Métadonnées */}
                                <div className="mt-6 space-y-5">
                                    <div>
                                        <Skeleton className="h-3 w-24 bg-white/20" />
                                        <Skeleton className="mt-2 h-4 w-32 bg-white/20" />
                                    </div>
                                    <div>
                                        <Skeleton className="h-3 w-20 bg-white/20" />
                                        <Skeleton className="mt-2 h-4 w-28 bg-white/20" />
                                    </div>
                                    <div>
                                        <Skeleton className="h-3 w-24 bg-white/20" />
                                        <Skeleton className="mt-2 h-4 w-36 bg-white/20" />
                                    </div>
                                    <div>
                                        <Skeleton className="h-3 w-28 bg-white/20" />
                                        <Skeleton className="mt-2 h-4 w-32 bg-white/20" />
                                    </div>
                                </div>

                                {/* Bouton de téléchargement PDF */}
                                <div className="mt-7 border-t border-white/15 pt-6">
                                    <Skeleton className="h-[48px] w-full rounded-full bg-white/10" />
                                    <Skeleton className="mt-3 h-3 w-full bg-white/10" />
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* Offres similaires */}
                    <div className="mt-16 border-t border-slate-200 pt-10">
                        <Skeleton className="h-9 w-64" />
                        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="rounded-[20px] border border-slate-200 p-5"
                                >
                                    <Skeleton className="h-3 w-24" />
                                    <Skeleton className="mt-2 h-6 w-full" />
                                    <Skeleton className="mt-2 h-4 w-full" />
                                    <Skeleton className="mt-1 h-4 w-3/4" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}