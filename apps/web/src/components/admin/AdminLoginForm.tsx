"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowRightIcon,
    CircleNotchIcon,
    EnvelopeSimpleIcon,
    EyeIcon,
    EyeSlashIcon,
    LockKeyIcon,
    WarningCircleIcon,
} from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";

export default function AdminLoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);
        setIsSubmitting(true);

        try {
            const result = await authClient.signIn.email({ email, password });

            if (result.error) {
                setErrorMessage(
                    "Adresse e-mail ou mot de passe incorrect. Vérifiez vos identifiants et réessayez.",
                );
                return;
            }

            router.replace("/admin");
            router.refresh();
        } catch {
            setErrorMessage(
                "La connexion n’a pas abouti. Vérifiez votre connexion internet et réessayez.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
                <label
                    htmlFor="admin-email"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-white/70"
                >
                    Adresse e-mail
                </label>
                <div className="relative">
                    <EnvelopeSimpleIcon
                        size={16}
                        weight="regular"
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35"
                    />
                    <input
                        id="admin-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        required
                        maxLength={254}
                        disabled={isSubmitting}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white outline-none transition placeholder:text-white/30 hover:border-white/20 focus:border-primary focus:bg-white/[0.06] focus:ring-2 focus:ring-primary/15 disabled:opacity-50"
                        placeholder="nom@wazaandact.org"
                    />
                </div>
            </div>

            <div className="space-y-1.5">
                <label
                    htmlFor="admin-password"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-white/70"
                >
                    Mot de passe
                </label>
                <div className="relative">
                    <LockKeyIcon
                        size={16}
                        weight="regular"
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35"
                    />
                    <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        minLength={12}
                        maxLength={128}
                        disabled={isSubmitting}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-white/30 hover:border-white/20 focus:border-primary focus:bg-white/[0.06] focus:ring-2 focus:ring-primary/15 disabled:opacity-50"
                        placeholder="Saisis ton mot de passe"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        aria-pressed={showPassword}
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                        {showPassword ? (
                            <EyeSlashIcon size={16} />
                        ) : (
                            <EyeIcon size={16} />
                        )}
                    </button>
                </div>
            </div>

            {errorMessage && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-red-200"
                >
                    <WarningCircleIcon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <p>{errorMessage}</p>
                </div>
            )}

            <button
                type="submit"
                disabled={isSubmitting}
                className="group mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-60"
            >
                {isSubmitting ? (
                    <>
                        <CircleNotchIcon size={16} className="animate-spin" aria-hidden="true" />
                        Connexion en cours…
                    </>
                ) : (
                    <>
                        Se connecter
                        <ArrowRightIcon
                            size={15}
                            weight="bold"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                    </>
                )}
            </button>
        </form>
    );
}