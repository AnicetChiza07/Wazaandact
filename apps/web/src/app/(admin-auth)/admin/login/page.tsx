import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth/guards";

export const metadata: Metadata = {
    title: "Waza and Act",
    description: "Espace d’administration de Waza and Act.",
};

export default async function AdminLoginPage() {
    const session = await getAdminSession(await headers());

    if (session) {
        redirect("/admin");
    }

    return (
        <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#061a14] px-4 py-10 text-white min-[481px]:px-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(42, 175, 124, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(42, 175, 124, 0.045) 1px, transparent 1px)",
                    backgroundSize: "56px 56px",
                }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 -top-44 h-[520px] w-[520px] rounded-full bg-primary/15 blur-[140px]"
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-48 -left-40 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[140px]"
            />

            <div className="relative z-10 w-full max-w-[440px]">
                <section className="rounded-[28px] border border-white/10 bg-white/[0.045] p-7 shadow-2xl shadow-black/20 backdrop-blur-xl min-[481px]:p-10">
                    <div className="flex justify-center">
                        <Link
                            href="/fr"
                            aria-label="Waza and Act — accueil"
                            className="inline-flex rounded-lg transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                        >
                            <Image
                                src="/logo.png"
                                alt="Waza and Act"
                                width={144}
                                height={50}
                                priority
                                className="h-[80px] w-auto object-contain"
                            />
                        </Link>
                    </div>

                    <div className="mb-7 mt-6 text-center">
                        <h1 className="font-display text-[clamp(23px,5vw,28px)] font-semibold leading-tight text-white">
                            Espace administrateur
                        </h1>
                        <p className="mx-auto mt-2 max-w-[300px] text-[14px] leading-relaxed text-white/55">
                            Connectez-vous pour gérer la plateforme
                        </p>
                    </div>

                    <AdminLoginForm />

                    <div className="mt-7 border-t border-white/10 pt-5 text-center">
                        <p className="text-[12px] leading-relaxed text-white/40">
                            Connexion réservée aux membres autorisés.
                        </p>
                    </div>
                </section>

                <p className="mt-6 text-center text-[13px] text-white/40">
                    <Link
                        href="/fr"
                        className="transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                        Retour au site public
                    </Link>
                </p>
            </div>
        </main>
    );
}