import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero générique */}
            <section className="relative flex min-h-[400px] items-center overflow-hidden bg-ink">
                <Skeleton className="absolute inset-0 rounded-none bg-slate-700" />
                <div className="absolute inset-0 bg-linear-to-b from-black/65 via-black/50 to-ink/80" />
                
                <div className="container relative z-10 py-32 text-center">
                    <Skeleton className="mx-auto mb-6 h-4 w-48 bg-white/20" />
                    <Skeleton className="mx-auto h-12 w-3/4 max-w-[600px] bg-white/20" />
                    <Skeleton className="mx-auto mt-3 h-12 w-1/2 max-w-[400px] bg-white/20" />
                </div>
            </section>

            {/* Contenu générique */}
            <section className="section bg-white">
                <div className="container">
                    <div className="mx-auto max-w-[800px] space-y-6">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <div className="pt-4">
                            <Skeleton className="h-8 w-1/3" />
                        </div>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                    </div>
                </div>
            </section>
        </div>
    );
}