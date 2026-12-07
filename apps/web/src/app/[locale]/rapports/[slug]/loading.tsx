import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <>
            {/* Hero */}
            <section className="relative flex h-[70vh] min-h-[560px] items-center overflow-hidden bg-ink">
                <Skeleton className="absolute inset-0 rounded-none bg-slate-700" />
                <div className="absolute inset-0 bg-linear-to-b from-black/65 via-black/50 to-ink/80" />

                <div className="container relative z-10 py-32 md:py-40 lg:py-48">
                    {/* Breadcrumb */}
                    <div className="mb-6 flex items-center gap-2">
                        <Skeleton className="h-4 w-16 bg-white/20" />
                        <Skeleton className="h-4 w-3 bg-white/20" />
                        <Skeleton className="h-4 w-20 bg-white/20" />
                    </div>

                    {/* Lien retour */}
                    <div className="mb-6 flex items-center gap-2">
                        <Skeleton className="h-4 w-4 rounded-full bg-white/20" />
                        <Skeleton className="h-4 w-40 bg-white/20" />
                    </div>

                    {/* Badge catégorie + date */}
                    <div className="mb-6 flex flex-wrap items-center gap-3">
                        <Skeleton className="h-10 w-72 rounded-full bg-white/15" />
                    </div>

                    {/* Titre */}
                    <Skeleton className="h-12 w-full max-w-[900px] bg-white/20" />
                    <Skeleton className="mt-3 h-12 w-2/3 max-w-[600px] bg-white/20" />
                </div>
            </section>

            {/* Contenu */}
            <section className="section bg-white">
                <div className="container">
                    <div className="mx-auto max-w-[1000px]">
                        {/* Résumé + bouton de téléchargement */}
                        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                            <div>
                                <Skeleton className="h-3 w-40" />
                                <Skeleton className="mt-3 h-9 w-full max-w-[420px]" />
                                <Skeleton className="mt-4 h-4 w-full max-w-[640px]" />
                                <Skeleton className="mt-2 h-4 w-full max-w-[640px]" />
                                <Skeleton className="mt-2 h-4 w-3/4 max-w-[520px]" />
                            </div>

                            <Skeleton className="h-[52px] w-full rounded-full lg:w-[240px]" />
                        </div>

                        {/* Contenu détaillé (TipTap) */}
                        <div className="mt-12 space-y-5">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />

                            <div className="pt-4">
                                <Skeleton className="h-8 w-1/2" />
                            </div>

                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>

                        {/* Aperçu du PDF */}
                        <div className="mt-10 overflow-hidden rounded-[24px] border border-slate-200 bg-slate-50">
                            {/* Barre d'en-tête du lecteur */}
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 min-[481px]:px-7">
                                <div className="flex items-center gap-3">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <div>
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="mt-1.5 h-3 w-10" />
                                    </div>
                                </div>
                                <Skeleton className="h-4 w-36" />
                            </div>

                            {/* Zone du document */}
                            <Skeleton className="h-[70vh] min-h-[520px] w-full rounded-none bg-slate-200" />
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}