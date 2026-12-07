import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <>
            {/* Hero avec image de couverture */}
            <section className="relative flex min-h-[560px] h-[70vh] items-center overflow-hidden bg-ink">
                {/* Image de couverture (skeleton sombre) */}
                <Skeleton className="absolute inset-0 rounded-none bg-slate-700" />

                {/* Overlay sombre */}
                <div className="absolute inset-0 bg-linear-to-b from-black/65 via-black/50 to-ink/80" />

                {/* Contenu du hero */}
                <div className="container relative z-10 py-32 md:py-40 lg:py-48">
                    {/* Breadcrumb */}
                    <div className="mb-6 flex items-center gap-2">
                        <Skeleton className="h-4 w-16 bg-white/20" />
                        <Skeleton className="h-4 w-4 bg-white/20" />
                        <Skeleton className="h-4 w-20 bg-white/20" />
                    </div>

                    {/* Lien retour */}
                    <div className="mb-6 flex items-center gap-2">
                        <Skeleton className="h-4 w-4 rounded-full bg-white/20" />
                        <Skeleton className="h-4 w-40 bg-white/20" />
                    </div>

                    {/* Métadonnées (catégorie, date, temps de lecture) */}
                    <div className="mb-6 flex flex-wrap items-center gap-3">
                        <Skeleton className="h-9 w-32 rounded-full bg-white/15" />
                        <Skeleton className="h-9 w-28 rounded-full bg-white/15" />
                        <Skeleton className="h-9 w-36 rounded-full bg-white/15" />
                    </div>

                    {/* Titre de l'article */}
                    <Skeleton className="h-12 w-full max-w-[900px] bg-white/20" />
                    <Skeleton className="mt-3 h-12 w-3/4 max-w-[680px] bg-white/20" />
                </div>
            </section>

            {/* Contenu de l'article */}
            <section className="section bg-white">
                <div className="container">
                    <div className="mx-auto max-w-[820px]">
                        {/* Simulation du contenu TipTap */}
                        <div className="space-y-6">
                            {/* Intro / premier paragraphe */}
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />

                            {/* Titre de section */}
                            <div className="pt-6">
                                <Skeleton className="h-8 w-2/3" />
                            </div>

                            {/* Paragraphes */}
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-4/5" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />

                            {/* Image dans le contenu */}
                            <div className="py-4">
                                <Skeleton className="aspect-[16/9] w-full rounded-[20px]" />
                            </div>

                            {/* Plus de contenu */}
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />

                            {/* Liste à puces */}
                            <div className="space-y-3 pt-2">
                                <div className="flex gap-3">
                                    <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
                                    <Skeleton className="h-4 w-full" />
                                </div>
                                <div className="flex gap-3">
                                    <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
                                    <Skeleton className="h-4 w-5/6" />
                                </div>
                                <div className="flex gap-3">
                                    <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
                                    <Skeleton className="h-4 w-4/5" />
                                </div>
                                <div className="flex gap-3">
                                    <Skeleton className="h-2 w-2 shrink-0 rounded-full" />
                                    <Skeleton className="h-4 w-full" />
                                </div>
                            </div>

                            {/* Citation */}
                            <div className="my-7 rounded-r-[16px] border-l-4 border-slate-200 bg-slate-50 py-4 pl-5 pr-4">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="mt-2 h-4 w-5/6" />
                            </div>

                            {/* Conclusion */}
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>

                        {/* Section de partage */}
                        <div className="mt-12 border-t border-slate-200 pt-6">
                            <div className="flex items-center justify-between gap-4">
                                <Skeleton className="h-5 w-40" />
                                <div className="flex gap-2">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}