"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    ClockIcon,
    UserIcon,
    FileTextIcon,
    PencilSimpleIcon,
    TrashIcon,
    ArrowSquareOutIcon,
    ArrowSquareInIcon,
    MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import {
    ENTITY_TYPES,
    ACTION_TYPES,
    ACTION_CONFIG,
    formatDateTime,
    formatEntityName,
} from "@/lib/audit-helpers";

type AuditLogRow = {
    id: string;
    actorId: string | null;
    action: string;
    entityType: string;
    entityId: string | null;
    changes: Record<string, unknown> | null;
    createdAt: Date;
    actorName: string | null;
    actorEmail: string | null;
};

type Props = {
    initialLogs: AuditLogRow[];
    initialEntityType: string;
    initialAction: string;
};

export function AuditClient({ initialLogs, initialEntityType, initialAction }: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const [entityType, setEntityType] = useState(initialEntityType);
    const [action, setAction] = useState(initialAction);
    const [logs, setLogs] = useState<AuditLogRow[]>(initialLogs);

    const updateFilters = (newEntityType: string, newAction: string) => {
        const params = new URLSearchParams(searchParams.toString());
        
        if (newEntityType === "all") {
            params.delete("entityType");
        } else {
            params.set("entityType", newEntityType);
        }

        if (newAction === "all") {
            params.delete("action");
        } else {
            params.set("action", newAction);
        }

        startTransition(() => {
            router.push(`/admin/audit?${params.toString()}`);
        });
    };

    const handleEntityTypeChange = (value: string) => {
        setEntityType(value);
        updateFilters(value, action);
    };

    const handleActionChange = (value: string) => {
        setAction(value);
        updateFilters(entityType, value);
    };

    if (entityType !== initialEntityType || action !== initialAction) {
        setEntityType(initialEntityType);
        setAction(initialAction);
        setLogs(initialLogs);
    } else if (logs !== initialLogs) {
        setLogs(initialLogs);
    }

    const getActionIcon = (action: string) => {
        switch (action) {
            case "create":
                return <FileTextIcon size={14} weight="bold" />;
            case "update":
                return <PencilSimpleIcon size={14} weight="bold" />;
            case "delete":
                return <TrashIcon size={14} weight="bold" />;
            case "login":
                return <ArrowSquareInIcon size={14} weight="bold" />;
            case "logout":
                return <ArrowSquareOutIcon size={14} weight="bold" />;
            default:
                return <MagnifyingGlassIcon size={14} weight="bold" />;
        }
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold text-ink">{`Journal d'audit`}</h1>
                <p className="mt-1 text-sm text-slate-500">
                    {`Historique de toutes les actions effectuées dans l'administration.`}
                </p>
            </header>

            {/* Filtres */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-slate-700">Entité :</label>
                    <select
                        value={entityType}
                        onChange={(e) => handleEntityTypeChange(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                    >
                        {ENTITY_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-slate-700">Action :</label>
                    <select
                        value={action}
                        onChange={(e) => handleActionChange(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                    >
                        {ACTION_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </div>

                {isPending && (
                    <div className="ml-auto flex items-center gap-2 text-sm text-slate-500">
                        <ClockIcon size={14} className="animate-spin" />
                        Chargement...
                    </div>
                )}
            </div>

            {/* Liste */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {logs.length === 0 ? (
                    <div className="py-16 text-center">
                        <ClockIcon size={32} className="mx-auto text-slate-300" weight="regular" />
                        <p className="mt-3 text-sm text-slate-500">
                            Aucune entrée dans le journal.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {logs.map((log) => {
                            const actionConfig = ACTION_CONFIG[log.action] || {
                                label: log.action,
                                color: "text-slate-700",
                                bgColor: "bg-slate-100",
                            };

                            return (
                                <div
                                    key={log.id}
                                    className="flex items-start gap-4 p-4 transition-colors hover:bg-slate-50"
                                >
                                    {/* Icône action */}
                                    <div
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${actionConfig.bgColor} ${actionConfig.color}`}
                                    >
                                        {getActionIcon(log.action)}
                                    </div>

                                    {/* Contenu */}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-ink">
                                                    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${actionConfig.bgColor} ${actionConfig.color}`}>
                                                        {actionConfig.label}
                                                    </span>
                                                    <span className="ml-2 text-slate-600">
                                                        {formatEntityName(log.entityType)}
                                                    </span>
                                                </p>
                                                {log.actorName && (
                                                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                                        <UserIcon size={12} weight="regular" />
                                                        {log.actorName}
                                                        {log.actorEmail && (
                                                            <span className="text-slate-400">({log.actorEmail})</span>
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-xs text-slate-500">
                                                    {formatDateTime(log.createdAt)}
                                                </p>
                                                {log.entityId && (
                                                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                                                        ID: {log.entityId.substring(0, 8)}...
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Changements */}
                                        {log.changes && Object.keys(log.changes).length > 0 && (
                                            <div className="mt-2 rounded-lg bg-slate-50 p-2">
                                                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    Changements
                                                </p>
                                                <div className="space-y-0.5">
                                                    {Object.entries(log.changes).map(([key, value]) => (
                                                        <div key={key} className="flex gap-2 text-xs">
                                                            <span className="font-medium text-slate-600">
                                                                {key}:
                                                            </span>
                                                            <span className="text-slate-500">
                                                                {typeof value === "object"
                                                                    ? JSON.stringify(value)
                                                                    : String(value)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}