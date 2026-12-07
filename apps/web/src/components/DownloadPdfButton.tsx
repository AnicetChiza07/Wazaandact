"use client";

import { useState } from "react";
import {
    CircleNotchIcon,
    DownloadSimpleIcon,
} from "@phosphor-icons/react";

type Props = {
    href: string;
    fileName: string;
    fileSizeBytes?: number | null;
    downloadLabel: string;
    pdfLabel: string;
    className?: string;
};

function formatFileSize(bytes: number, locale: string) {
    const size = bytes / 1024;
    const number = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
        maximumFractionDigits: 0,
    }).format(size);
    return `${number} Ko`;
}

export default function DownloadPdfButton({
    href,
    fileName,
    fileSizeBytes,
    downloadLabel,
    pdfLabel,
    className,
}: Props) {
    const [isDownloading, setIsDownloading] = useState(false);

    async function handleDownload() {
        setIsDownloading(true);
        try {
            const response = await fetch(href);
            if (!response.ok) throw new Error("Erreur de téléchargement");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            // ✅ Création d'un lien temporaire pour forcer le téléchargement
            const link = document.createElement("a");
            link.href = url;
            link.download = fileName.endsWith(".pdf")
                ? fileName
                : `${fileName}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // ✅ Nettoyage après 10 secondes
            setTimeout(() => window.URL.revokeObjectURL(url), 10000);
        } catch (error) {
            console.error("Erreur de téléchargement:", error);
            // Fallback : ouvrir dans un nouvel onglet
            window.open(href, "_blank");
        } finally {
            setIsDownloading(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className={
                className ??
                "group inline-flex w-full items-center justify-between gap-3 rounded-full bg-primary py-3 pl-5 pr-3 text-[14px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            }
        >
            <span className="inline-flex items-center gap-2">
                {isDownloading ? (
                    <CircleNotchIcon size={18} className="animate-spin" />
                ) : (
                    <DownloadSimpleIcon size={18} />
                )}
                {isDownloading ? "Téléchargement..." : downloadLabel}
            </span>
            <span className="rounded-full bg-ink/10 px-3 py-1 text-[11px]">
                {pdfLabel}
                {fileSizeBytes ? ` · ${formatFileSize(fileSizeBytes, "fr")}` : ""}
            </span>
        </button>
    );
}