"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    ArchiveIcon,
    BriefcaseIcon,
    CaretDownIcon,
    ChatTextIcon,
    EnvelopeIcon,
    FileTextIcon,
    GearIcon,
    HouseIcon,
    ImagesIcon,
    ListIcon,
    NewspaperIcon,
    HandshakeIcon,
    TagIcon,
    TrophyIcon,
    UsersIcon,
    XIcon,
    type Icon,
} from "@phosphor-icons/react";
import AdminSignOutButton from "@/components/admin/AdminSignOutButton";

type AdminNavItem = { name: string; href: string; icon: Icon };
type AdminNavCategory = { label: string; items: AdminNavItem[] };

const NAV_CATEGORIES: AdminNavCategory[] = [
    {
        label: "Contenu",
        items: [
            { name: "Articles", href: "/admin/articles", icon: NewspaperIcon },
            { name: "Offres d'emploi", href: "/admin/jobs", icon: BriefcaseIcon },
            { name: "Rapports", href: "/admin/reports", icon: FileTextIcon },
            { name: "Réalisations", href: "/admin/achievements", icon: TrophyIcon },
        ],
    },
    {
        label: "Médias & Communauté",
        items: [
            { name: "Partenaires", href: "/admin/partners", icon: HandshakeIcon },
            { name: "Témoignages", href: "/admin/testimonials", icon: ChatTextIcon },
            { name: "Galerie", href: "/admin/gallery", icon: ImagesIcon },
        ],
    },
    {
        label: "Gestion",
        items: [
            { name: "Catégories", href: "/admin/categories", icon: TagIcon },
            { name: "Messages", href: "/admin/messages", icon: EnvelopeIcon },
        ],
    },
    {
        label: "Système",
        items: [
            { name: "Utilisateurs", href: "/admin/users", icon: UsersIcon },
            { name: "Paramètres", href: "/admin/settings", icon: GearIcon },
            { name: "Journal d'audit", href: "/admin/audit", icon: ArchiveIcon },
        ],
    },
];

function formatRole(role: string) {
    const value = role.toUpperCase();
    if (value === "SUPER_ADMIN") return "Super Admin";
    if (value === "ADMIN") return "Administrateur";
    if (value === "EDITOR") return "Éditeur";
    return role;
}

function SidebarContent({
    userName,
    userRole,
    onNavigate,
}: {
    userName: string;
    userRole: string;
    onNavigate?: () => void;
}) {
    const pathname = usePathname();

    const isActive = (href: string) =>
        href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

    const userInitial = userName.trim().charAt(0).toUpperCase() || "U";

    return (
        <div className="flex h-full flex-col">
            <div className="flex h-14 shrink-0 items-center border-b border-white/10 px-5">
                <Link
                    href="/admin"
                    onClick={onNavigate}
                    aria-label="Waza and Act — administration"
                    className="inline-flex items-center"
                >
                    <Image
                        src="/logo.png"
                        alt="Waza and Act"
                        width={120}
                        height={40}
                        priority
                        className="h-[32px] w-auto object-contain"
                    />
                </Link>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4">
                <Link
                    href="/admin"
                    onClick={onNavigate}
                    className={`mb-4 flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                        isActive("/admin")
                            ? "bg-primary text-ink"
                            : "text-white/70 hover:bg-white/5 hover:text-white"
                    }`}
                >
                    <HouseIcon size={18} weight="regular" aria-hidden="true" />
                    Tableau de bord
                </Link>

                {NAV_CATEGORIES.map((category) => (
                    <div key={category.label} className="mb-5">
                        <div className="mb-2 flex items-center gap-2 px-4 text-[10px] font-bold uppercase tracking-wider text-white/40">
                            <CaretDownIcon size={12} weight="regular" aria-hidden="true" />
                            {category.label}
                        </div>
                        <div className="space-y-0.5">
                            {category.items.map((item) => {
                                const ItemIcon = item.icon;
                                const active = isActive(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={onNavigate}
                                        aria-current={active ? "page" : undefined}
                                        className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                                            active
                                                ? "bg-primary text-ink"
                                                : "text-white/70 hover:bg-white/5 hover:text-white"
                                        }`}
                                    >
                                        <ItemIcon size={18} weight="regular" aria-hidden="true" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="shrink-0 border-t border-white/10 p-4">
                <div className="mb-3 flex items-center gap-3 px-1">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
                        {userInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{userName}</p>
                        <p className="truncate text-xs font-medium text-primary">
                            {formatRole(userRole)}
                        </p>
                    </div>
                </div>
                <AdminSignOutButton />
            </div>
        </div>
    );
}

export default function AdminShell({
    user,
    children,
}: {
    user: { name: string; email: string; role: string };
    children: ReactNode;
}) {
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        if (!menuOpen) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
        };

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    return (
        <div className="min-h-dvh bg-slate-50 text-ink">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink lg:block">
                <SidebarContent userName={user.name} userRole={user.role} />
            </aside>

            <div
                className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`}
                aria-hidden={!menuOpen}
            >
                <button
                    type="button"
                    aria-label="Fermer le menu"
                    onClick={() => setMenuOpen(false)}
                    className={`absolute inset-0 bg-ink/60 backdrop-blur-sm transition-opacity duration-300 ${
                        menuOpen ? "opacity-100" : "opacity-0"
                    }`}
                />
                <aside
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu administration"
                    className={`absolute inset-y-0 left-0 w-64 bg-ink shadow-2xl transition-transform duration-300 ${
                        menuOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => setMenuOpen(false)}
                        aria-label="Fermer le menu"
                        className="absolute right-3 top-3.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <XIcon size={20} weight="regular" />
                    </button>
                    <SidebarContent
                        userName={user.name}
                        userRole={user.role}
                        onNavigate={() => setMenuOpen(false)}
                    />
                </aside>
            </div>

            <div className="flex min-h-dvh flex-col lg:pl-64">
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
                    <div className="flex h-14 items-center justify-between gap-3 px-4 min-[481px]:px-6">
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Ouvrir le menu"
                            aria-expanded={menuOpen}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 lg:hidden"
                        >
                            <ListIcon size={20} weight="regular" />
                        </button>

                        <div className="min-w-0 flex-1 lg:flex-none">
                            <p className="truncate text-[13px] font-semibold text-ink">{user.name}</p>
                            <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                        </div>
                    </div>
                </header>

                <main className="flex-1 px-4 py-6 min-[481px]:px-6 min-[481px]:py-8">
                    <div className="mx-auto w-full max-w-[1120px]">{children}</div>
                </main>
            </div>
        </div>
    );
}