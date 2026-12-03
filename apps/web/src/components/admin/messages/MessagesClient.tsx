"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    EnvelopeIcon,
    EyeIcon,
    ArchiveIcon,
    InfoIcon,
    TrashIcon,
    CircleNotchIcon,
    XIcon,
    WarningIcon,
    ClockIcon,
} from "@phosphor-icons/react";
import {
    STATUS_CONFIG,
    FILTER_OPTIONS,
    type FilterValue,
} from "@/lib/message-helpers";
import type { MessageStatus } from "@/generated/prisma/client";
import {
    updateMessageStatus,
    deleteMessage,
} from "@/app/(admin-panel)/admin/messages/actions";
import { useToast } from "@/components/admin/ToastProvider";

type MessageRow = {
    id: string;
    fullName: string;
    email: string;
    subject: string;
    message: string;
    status: MessageStatus;
    createdAt: Date;
};

type Props = {
    initialMessages: MessageRow[];
    initialFilter: string;
};

const FALLBACK_STATUS = { label: "Inconnu", color: "text-slate-600", bgColor: "bg-slate-100" };

export function MessagesClient({ initialMessages, initialFilter }: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const [filter, setFilter] = useState<string>(initialFilter);
    const [messages, setMessages] = useState<MessageRow[]>(initialMessages);

    const [selectedMessage, setSelectedMessage] = useState<MessageRow | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<MessageRow | null>(null);

    const handleFilterChange = (newFilter: FilterValue) => {
        setFilter(newFilter);
        const params = new URLSearchParams(searchParams.toString());
        if (newFilter === "all") {
            params.delete("filter");
        } else {
            params.set("filter", newFilter);
        }
        startTransition(() => {
            router.push(`/admin/messages?${params.toString()}`);
        });
    };

    if (filter !== initialFilter) {
        setFilter(initialFilter);
        setMessages(initialMessages);
    } else if (messages !== initialMessages) {
        setMessages(initialMessages);
    }

    const handleStatusChange = async (messageId: string, newStatus: MessageStatus) => {
        const result = await updateMessageStatus(messageId, newStatus);
        if (result.success) {
            toast({
                type: "success",
                title: "Statut mis à jour",
                description: result.message,
            });
        } else {
            toast({
                type: "error",
                title: "Erreur",
                description: result.error,
            });
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        const result = await deleteMessage(deleteTarget.id);
        if (result.success) {
            toast({
                type: "success",
                title: "Message supprimé",
                description: result.message,
            });
        } else {
            toast({
                type: "error",
                title: "Erreur",
                description: result.error,
            });
        }
        setDeleteTarget(null);
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold text-ink">Messages</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Gérez les messages reçus via le formulaire de contact.
                </p>
            </header>

            {/* Filtres */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200">
                {FILTER_OPTIONS.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => handleFilterChange(option.value)}
                        className={`relative cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors ${
                            filter === option.value
                                ? "text-primary"
                                : "text-slate-500 hover:text-ink"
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
                ) : messages.length === 0 ? (
                    <div className="py-16 text-center">
                        <EnvelopeIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">
                            Aucun message pour le moment.
                        </p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="border-b border-slate-200 bg-slate-50/60">
                            <tr>
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    De
                                </th>
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Sujet
                                </th>
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Date
                                </th>
                                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Statut
                                </th>
                                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {messages.map((msg) => {
                                const statusConfig = STATUS_CONFIG[msg.status as keyof typeof STATUS_CONFIG] ?? FALLBACK_STATUS;
                                return (
                                    <tr
                                        key={msg.id}
                                        className="cursor-pointer transition-colors hover:bg-slate-50/50"
                                        onClick={() => setSelectedMessage(msg)}
                                    >
                                        <td className="px-5 py-3.5">
                                            <div>
                                                <p className="text-sm font-medium text-ink">
                                                    {msg.fullName}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {msg.email}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <p className="text-sm text-ink truncate max-w-xs">
                                                {msg.subject}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <ClockIcon size={12} weight="regular" />
                                                {formatDate(msg.createdAt)}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}
                                            >
                                                {statusConfig.label}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-1">
                                                {msg.status === "NEW" && (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleStatusChange(msg.id, "READ");
                                                        }}
                                                        aria-label="Marquer comme lu"
                                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                                                    >
                                                        <EyeIcon size={15} weight="regular" />
                                                    </button>
                                                )}
                                                {msg.status === "ARCHIVED" && (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleStatusChange(msg.id, "READ");
                                                        }}
                                                        aria-label="Remettre dans les messages lus"
                                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
                                                    >
                                                        <InfoIcon size={15} weight="regular" />
                                                    </button>
                                                )}
                                                {msg.status !== "ARCHIVED" && (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleStatusChange(msg.id, "ARCHIVED");
                                                        }}
                                                        aria-label="Archiver"
                                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                                    >
                                                        <ArchiveIcon size={15} weight="regular" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteTarget(msg);
                                                    }}
                                                    aria-label="Supprimer"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <TrashIcon size={15} weight="regular" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal détail */}
            {selectedMessage && (
                <MessageDetailModal
                    message={selectedMessage}
                    onClose={() => setSelectedMessage(null)}
                    onStatusChange={handleStatusChange}
                />
            )}

            {/* Modal suppression */}
            {deleteTarget && (
                <DeleteModal
                    messageSubject={deleteTarget.subject}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

function MessageDetailModal({
    message,
    onClose,
    onStatusChange,
}: {
    message: MessageRow;
    onClose: () => void;
    onStatusChange: (messageId: string, status: MessageStatus) => void;
}) {
    const statusConfig = STATUS_CONFIG[message.status as keyof typeof STATUS_CONFIG] ?? FALLBACK_STATUS;

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div>
                        <h2 className="text-base font-semibold text-ink">
                            {message.subject}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Reçu le {formatDate(message.createdAt)}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                    >
                        <XIcon size={18} weight="regular" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <EnvelopeIcon size={18} weight="regular" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-ink">
                                {message.fullName}
                            </p>
                            <p className="text-xs text-slate-500">{message.email}</p>
                        </div>
                        <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}
                        >
                            {statusConfig.label}
                        </span>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                        <p className="text-sm text-ink whitespace-pre-wrap leading-relaxed">
                            {message.message}
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-3">
                    {message.status === "NEW" && (
                        <button
                            type="button"
                            onClick={() => {
                                onStatusChange(message.id, "READ");
                                onClose();
                            }}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                        >
                            <EyeIcon size={14} weight="regular" />
                            Marquer comme lu
                        </button>
                    )}
                    {message.status === "ARCHIVED" && (
                        <button
                            type="button"
                            onClick={() => {
                                onStatusChange(message.id, "READ");
                                onClose();
                            }}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                        >
                            <InfoIcon size={14} weight="regular" />
                            Remettre dans les messages lus
                        </button>
                    )}
                    {message.status !== "ARCHIVED" && (
                        <button
                            type="button"
                            onClick={() => {
                                onStatusChange(message.id, "ARCHIVED");
                                onClose();
                            }}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                        >
                            <ArchiveIcon size={14} weight="regular" />
                            Archiver
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary/85"
                    >
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    );
}

function DeleteModal({
    messageSubject,
    onConfirm,
    onCancel,
}: {
    messageSubject: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirm = async () => {
        setIsDeleting(true);
        await onConfirm();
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
                        Supprimer ce message ?
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        Vous êtes sur le point de supprimer le message{" "}
                        <span className="font-semibold text-ink">« {messageSubject} »</span>.
                    </p>
                    <p className="mt-2 text-center text-xs text-slate-500">
                        Cette action est irréversible.
                    </p>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={isDeleting}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isDeleting && <CircleNotchIcon size={14} className="animate-spin" />}
                        Supprimer
                    </button>
                </div>
            </div>
        </div>
    );
}