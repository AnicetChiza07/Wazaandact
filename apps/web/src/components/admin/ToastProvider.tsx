"use client";

import {
    createContext,
    useCallback,
    useContext,
    useState,
    type ReactNode,
} from "react";
import {
    CheckCircleIcon,
    WarningCircleIcon,
    InfoIcon,
    XIcon,
} from "@phosphor-icons/react";

type ToastType = "success" | "error" | "info";

type Toast = {
    id: number;
    type: ToastType;
    title: string;
    description?: string;
};

type ToastContextValue = {
    toast: (params: { type: ToastType; title: string; description?: string }) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error("useToast doit être utilisé à l'intérieur de <ToastProvider>");
    }
    return ctx;
}

const ICONS: Record<ToastType, typeof CheckCircleIcon> = {
    success: CheckCircleIcon,
    error: WarningCircleIcon,
    info: InfoIcon,
};

const STYLES: Record<ToastType, { container: string; icon: string; accent: string }> = {
    success: {
        container: "border-emerald-200 bg-emerald-50",
        icon: "text-emerald-600",
        accent: "bg-emerald-600",
    },
    error: {
        container: "border-red-200 bg-red-50",
        icon: "text-red-600",
        accent: "bg-red-600",
    },
    info: {
        container: "border-blue-200 bg-blue-50",
        icon: "text-blue-600",
        accent: "bg-blue-600",
    },
};

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const dismiss = useCallback((id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = useCallback(
        ({ type, title, description }: { type: ToastType; title: string; description?: string }) => {
            const id = Date.now() + Math.random();
            setToasts((prev) => [...prev, { id, type, title, description }]);

            // Auto-dismiss après 4 secondes
            setTimeout(() => dismiss(id), 4000);
        },
        [dismiss],
    );

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}

            {/* Conteneur des toasts */}
            <div
                aria-live="polite"
                aria-atomic="true"
                className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2"
            >
                {toasts.map((t) => {
                    const Icon = ICONS[t.type];
                    const style = STYLES[t.type];
                    return (
                        <div
                            key={t.id}
                            role="status"
                            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm animate-[slideIn_0.25s_ease-out] ${style.container}`}
                        >
                            <div className={`relative flex-shrink-0 ${style.icon}`}>
                                <Icon size={20} weight="fill" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-ink">{t.title}</p>
                                {t.description && (
                                    <p className="mt-0.5 text-[13px] leading-relaxed text-slate-600">
                                        {t.description}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => dismiss(t.id)}
                                aria-label="Fermer la notification"
                                className="flex h-6 w-6 cursor-pointer flex-shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-black/5 hover:text-ink"
                            >
                                <XIcon size={14} weight="bold" />
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Animation CSS */}
            <style jsx global>{`
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
            `}</style>
        </ToastContext.Provider>
    );
}