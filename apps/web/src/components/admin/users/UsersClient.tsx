"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    PlusIcon,
    PencilSimpleIcon,
    TrashIcon,
    CircleNotchIcon,
    XIcon,
    WarningIcon,
    UsersIcon,
    ShieldCheckIcon,
    ProhibitIcon,
    CheckCircleIcon,
    EnvelopeIcon,
    SignOutIcon,
    EyeIcon,
    EyeSlashIcon,
} from "@phosphor-icons/react";
import {
    ROLE_CONFIG,
    USER_ROLES,
    FILTER_OPTIONS,
    formatDateTime,
    getInitials,
    type UserRole,
    type FilterValue,
} from "@/lib/user-helpers";
import {
    createUser,
    updateUser,
    deleteUser,
    toggleUserBan,
    revokeUserSessions,
} from "@/app/(admin-panel)/admin/users/actions";
import { useToast } from "@/components/admin/ToastProvider";

type UserRow = {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    role: string;
    banned: boolean;
    banReason: string | null;
    banExpires: Date | null;
    createdAt: Date;
    sessionsCount: number;
    actionsCount: number;
};

type Props = {
    initialUsers: UserRow[];
    initialFilter: string;
    currentUserId: string;
    currentUserRole: string;
};

const FALLBACK_ROLE = { label: "Inconnu", color: "text-slate-600", bgColor: "bg-slate-100", description: "" };

export function UsersClient({ initialUsers, initialFilter, currentUserId, currentUserRole }: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const isSuperAdmin = currentUserRole === "super_admin";

    const [filter, setFilter] = useState<string>(initialFilter);
    const [users, setUsers] = useState<UserRow[]>(initialUsers);

    const [formOpen, setFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserRow | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
    const [banTarget, setBanTarget] = useState<UserRow | null>(null);

    const handleFilterChange = (newFilter: FilterValue) => {
        setFilter(newFilter);
        const params = new URLSearchParams(searchParams.toString());
        if (newFilter === "all") {
            params.delete("filter");
        } else {
            params.set("filter", newFilter);
        }
        startTransition(() => {
            router.push(`/admin/users?${params.toString()}`);
        });
    };

    if (filter !== initialFilter) {
        setFilter(initialFilter);
        setUsers(initialUsers);
    } else if (users !== initialUsers) {
        setUsers(initialUsers);
    }

    const openCreateForm = () => {
        setEditingUser(null);
        setFormOpen(true);
    };

    const openEditForm = (user: UserRow) => {
        setEditingUser(user);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingUser(null);
    };

    const handleToggleBan = async (reason?: string) => {
        if (!banTarget) return;
        const result = await toggleUserBan(banTarget.id, reason, currentUserId);
        if (result.success) {
            toast({
                type: "success",
                title: banTarget.banned ? "Utilisateur réactivé" : "Utilisateur banni",
                description: result.message,
            });
        } else {
            toast({ type: "error", title: "Erreur", description: result.error });
        }
        setBanTarget(null);
    };

    const handleRevokeSessions = async (user: UserRow) => {
        const result = await revokeUserSessions(user.id, currentUserId);
        if (result.success) {
            toast({ type: "success", title: "Sessions révoquées", description: result.message });
        } else {
            toast({ type: "error", title: "Erreur", description: result.error });
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        const result = await deleteUser(deleteTarget.id, currentUserId);
        if (result.success) {
            toast({ type: "success", title: "Utilisateur supprimé", description: result.message });
        } else {
            toast({ type: "error", title: "Erreur", description: result.error });
        }
        setDeleteTarget(null);
    };

    return (
        <div className="space-y-6">
            <header className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-ink">Utilisateurs</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Gérez les comptes d&apos;accès à l&apos;administration.
                    </p>
                </div>
                {isSuperAdmin && (
                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                    >
                        <PlusIcon size={16} weight="bold" />
                        Nouvel utilisateur
                    </button>
                )}
            </header>

            {!isSuperAdmin && (
                <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-[13px] text-blue-700">
                    <ShieldCheckIcon size={15} className="mt-0.5 shrink-0" weight="regular" />
                    <p>Vous consultez cette page en lecture seule. Seul un super administrateur peut gérer les comptes.</p>
                </div>
            )}

            {/* Filtres */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200">
                {FILTER_OPTIONS.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => handleFilterChange(option.value)}
                        className={`relative cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors ${
                            filter === option.value ? "text-primary" : "text-slate-500 hover:text-ink"
                        }`}
                    >
                        {option.label}
                        {filter === option.value && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                        )}
                    </button>
                ))}
            </div>

            {/* Liste */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {isPending ? (
                    <div className="flex items-center justify-center py-16 text-slate-400">
                        <CircleNotchIcon size={24} className="animate-spin" />
                    </div>
                ) : users.length === 0 ? (
                    <div className="py-16 text-center">
                        <UsersIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">Aucun utilisateur trouvé.</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="border-b border-slate-200 bg-slate-50/60">
                            <tr>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Utilisateur
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Rôle
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    État
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Sessions
                                </th>
                                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Créé le
                                </th>
                                <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map((user) => {
                                const roleConfig = ROLE_CONFIG[user.role as UserRole] ?? FALLBACK_ROLE;
                                const isSelf = user.id === currentUserId;

                                return (
                                    <tr key={user.id} className="transition-colors hover:bg-slate-50/50">
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-bold text-ink">
                                                    {user.image ? (
                                                        <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
                                                    ) : (
                                                        getInitials(user.name) || "?"
                                                    )}
                                                </div>
                                                <div className="min-w-0 max-w-xs">
                                                    <p className="flex items-center gap-1.5 text-sm font-medium text-ink truncate">
                                                        <span className="truncate">{user.name}</span>
                                                        {isSelf && (
                                                            <span className="shrink-0 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                                                                Vous
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="flex items-center gap-1 text-xs text-slate-500 truncate" title={user.email}>
                                                        <EnvelopeIcon size={11} weight="regular" />
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <span
                                                className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium leading-none ${roleConfig.bgColor} ${roleConfig.color}`}
                                                title={roleConfig.description}
                                            >
                                                {roleConfig.label}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            {user.banned ? (
                                                <span
                                                    className="inline-flex items-center justify-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium leading-none text-red-700"
                                                    title={user.banReason ?? ""}
                                                >
                                                    <ProhibitIcon size={11} weight="bold" />
                                                    Banni
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center justify-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium leading-none text-emerald-700">
                                                    <CheckCircleIcon size={11} weight="bold" />
                                                    Actif
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <span className="text-xs text-slate-600">
                                                {user.sessionsCount} active{user.sessionsCount > 1 ? "s" : ""}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <span className="text-xs text-slate-500 whitespace-nowrap">
                                                {formatDateTime(user.createdAt)}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center justify-end gap-1">
                                                {isSuperAdmin && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRevokeSessions(user)}
                                                            aria-label="Déconnecter toutes les sessions"
                                                            title="Déconnecter toutes les sessions"
                                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-amber-50 hover:text-amber-600"
                                                        >
                                                            <SignOutIcon size={15} weight="regular" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setBanTarget(user)}
                                                            disabled={isSelf}
                                                            aria-label={user.banned ? "Réactiver" : "Bannir"}
                                                            title={isSelf ? "Action impossible sur votre compte" : user.banned ? "Réactiver" : "Bannir"}
                                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                                        >
                                                            {user.banned ? (
                                                                <CheckCircleIcon size={15} weight="regular" />
                                                            ) : (
                                                                <ProhibitIcon size={15} weight="regular" />
                                                            )}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditForm(user)}
                                                            aria-label="Modifier"
                                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                                        >
                                                            <PencilSimpleIcon size={15} weight="regular" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(user)}
                                                            disabled={isSelf}
                                                            aria-label="Supprimer"
                                                            title={isSelf ? "Action impossible sur votre compte" : "Supprimer"}
                                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                                        >
                                                            <TrashIcon size={15} weight="regular" />
                                                        </button>
                                                    </>
                                                )}
                                                {!isSuperAdmin && (
                                                    <span className="text-xs text-slate-400">Lecture seule</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {formOpen && (
                <UserFormModal
                    user={editingUser}
                    currentUserId={currentUserId}
                    onClose={closeForm}
                    onToast={toast}
                />
            )}

            {deleteTarget && (
                <DeleteModal
                    userName={deleteTarget.name}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}

            {banTarget && (
                <BanModal
                    user={banTarget}
                    onConfirm={handleToggleBan}
                    onCancel={() => setBanTarget(null)}
                />
            )}
        </div>
    );
}

function UserFormModal({
    user,
    currentUserId,
    onClose,
    onToast,
}: {
    user: UserRow | null;
    currentUserId: string;
    onClose: () => void;
    onToast: (params: { type: "success" | "error" | "info"; title: string; description?: string }) => void;
}) {
    const [name, setName] = useState(user?.name ?? "");
    const [email, setEmail] = useState(user?.email ?? "");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState<UserRole>((user?.role as UserRole) ?? "editor");

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isSelf = user?.id === currentUserId;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const result = user
            ? await updateUser(user.id, { name, role }, currentUserId)
            : await createUser({ name, email, password, role }, currentUserId);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            onToast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        onToast({
            type: "success",
            title: user ? "Utilisateur modifié" : "Utilisateur créé",
            description: result.message,
        });

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-ink">
                        {user ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                    >
                        <XIcon size={18} weight="regular" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Nom complet *
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            placeholder="Ex : Anicet Chiza"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Email *
                        </label>
                        <input
                            type="email"
                            required
                            disabled={!!user}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
                            placeholder="utilisateur@wazaandact.org"
                        />
                        {user && (
                            <p className="text-xs text-slate-400">L&apos;email ne peut pas être modifié.</p>
                        )}
                    </div>

                    {!user && (
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Mot de passe *
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    minLength={8}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-10 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder="Au moins 8 caractères"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? "Masquer" : "Afficher"}
                                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-slate-400 hover:text-ink"
                                >
                                    {showPassword ? <EyeSlashIcon size={15} /> : <EyeIcon size={15} />}
                                </button>
                            </div>
                            <p className="text-xs text-slate-400">
                                Communiquez ce mot de passe à l&apos;utilisateur de façon sécurisée.
                            </p>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Rôle *
                        </label>
                        <div className="space-y-2">
                            {USER_ROLES.map((r) => {
                                const config = ROLE_CONFIG[r];
                                const disabled = isSelf && r !== user?.role;
                                return (
                                    <label
                                        key={r}
                                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                                            role === r ? "border-primary bg-primary/5" : "border-slate-200 hover:bg-slate-50"
                                        } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value={r}
                                            checked={role === r}
                                            disabled={disabled}
                                            onChange={() => setRole(r)}
                                            className="mt-0.5 h-4 w-4 border-slate-300 text-primary focus:ring-primary"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-ink">{config.label}</p>
                                            <p className="text-xs text-slate-500">{config.description}</p>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                        {isSelf && (
                            <p className="text-xs text-slate-400">Vous ne pouvez pas modifier votre propre rôle.</p>
                        )}
                    </div>

                    {error && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
                            <WarningIcon size={15} className="mt-0.5 shrink-0" weight="regular" />
                            <p>{error}</p>
                        </div>
                    )}
                </form>

                <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >
                        Annuler
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting && <CircleNotchIcon size={14} className="animate-spin" />}
                        {user ? "Enregistrer" : "Créer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function BanModal({
    user,
    onConfirm,
    onCancel,
}: {
    user: UserRow;
    onConfirm: (reason?: string) => Promise<void>;
    onCancel: () => void;
}) {
    const [reason, setReason] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    const handleConfirm = async () => {
        setIsProcessing(true);
        await onConfirm(reason);
        setIsProcessing(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="p-5">
                    <div
                        className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
                            user.banned ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
                        }`}
                    >
                        {user.banned ? (
                            <CheckCircleIcon size={24} weight="regular" />
                        ) : (
                            <ProhibitIcon size={24} weight="regular" />
                        )}
                    </div>
                    <h2 className="text-center text-base font-semibold text-ink">
                        {user.banned ? "Réactiver ce compte ?" : "Bannir ce compte ?"}
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        <span className="font-semibold text-ink">{user.name}</span>
                        {user.banned
                            ? " pourra de nouveau se connecter à l'administration."
                            : " ne pourra plus se connecter et ses sessions actives seront fermées."}
                    </p>

                    {!user.banned && (
                        <div className="mt-4 space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Motif (optionnel)
                            </label>
                            <input
                                type="text"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                placeholder="Ex : Fin de mission"
                            />
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isProcessing}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={isProcessing}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
                            user.banned ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"
                        }`}
                    >
                        {isProcessing && <CircleNotchIcon size={14} className="animate-spin" />}
                        {user.banned ? "Réactiver" : "Bannir"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({
    userName,
    onConfirm,
    onCancel,
}: {
    userName: string;
    onConfirm: () => Promise<void>;
    onCancel: () => void;
}) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirm = async () => {
        setIsDeleting(true);
        await onConfirm();
        setIsDeleting(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="p-5">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                        <WarningIcon size={24} weight="regular" />
                    </div>
                    <h2 className="text-center text-base font-semibold text-ink">
                        Supprimer cet utilisateur ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Le compte de <span className="font-semibold text-ink">« {userName} »</span> sera
                        définitivement supprimé.
                    </p>
                    <p className="mt-2 text-center text-xs text-slate-500">
                        Ses sessions et comptes liés seront supprimés. Cette action est irréversible.
                    </p>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={isDeleting}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                    >
                        {isDeleting && <CircleNotchIcon size={14} className="animate-spin" />}
                        Supprimer
                    </button>
                </div>
            </div>
        </div>
    );
}