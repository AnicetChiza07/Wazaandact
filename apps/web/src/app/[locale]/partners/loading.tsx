import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <section className="section bg-white">
            <div className="container">
                {/* En-tête */}
                <div className="mx-auto max-w-[720px] text-center">
                    <Skeleton className="mx-auto mb-5 h-8 w-48 rounded-full" />
                    <Skeleton className="mx-auto mb-5 h-12 w-full" />
                    <Skeleton className="mx-auto h-12 w-2/3" />
                    <Skeleton className="mx-auto mt-5 h-4 w-full" />
                    <Skeleton className="mx-auto mt-2 h-4 w-5/6" />
                </div>

                {/* Grille des logos (5 colonnes sur grand écran) */}
                <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <div
                            key={i}
                            className="flex h-[140px] items-center justify-center rounded-[20px] border border-slate-200 bg-white p-6"
                        >
                            <Skeleton className="h-16 w-40 rounded-md" />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}