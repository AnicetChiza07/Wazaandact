"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SignOutIcon, CircleNotchIcon } from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";

export default function AdminSignOutButton() {
    const router = useRouter();
    const [isSigningOut, setIsSigningOut] = useState(false);

    const handleSignOut = async () => {
        setIsSigningOut(true);
        try {
            await authClient.signOut();
            router.replace("/admin/login");
            router.refresh();
        } catch (error) {
            console.error("Erreur lors de la déconnexion", error);
            setIsSigningOut(false);
        }
    };

    return (
        <button
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
            {isSigningOut ? (
                <>
                    <CircleNotchIcon size={16} className="animate-spin" aria-hidden="true" />
                    Déconnexion...
                </>
            ) : (
                <>
                    <SignOutIcon size={16} weight="regular" aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5" />
                    Se déconnecter
                </>
            )}
        </button>
    );
}