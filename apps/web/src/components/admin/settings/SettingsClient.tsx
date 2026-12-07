"use client";

import { useState, type FormEvent } from "react";
import {
    GearIcon,
    CircleNotchIcon,
    WarningIcon,
    ImageIcon,
    PencilSimpleIcon,
} from "@phosphor-icons/react";
import { SOCIAL_MEDIA_PLATFORMS, type SocialMediaLinks } from "@/lib/settings-helpers";
import { updateSiteSettings } from "@/app/(admin-panel)/admin/settings/actions";
import { useToast } from "@/components/admin/ToastProvider";
import { useUploadThing } from "@/app/api/uploadthing/client";

type SettingsData = {
    id: string;
    siteName: string;
    siteDescription: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    address: string | null;
    socialMedia: SocialMediaLinks | null;
    logoMediaId: string | null;
    faviconMediaId: string | null;
    logo?: { url: string } | null;
    favicon?: { url: string } | null;
};

type Props = {
    initialSettings: SettingsData;
    currentUserId: string;
};

type LogoMediaData = {
    url: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    sizeBytes: number;
} | null;

export function SettingsClient({ initialSettings, currentUserId }: Props) {
    const { toast } = useToast();

    const [siteName, setSiteName] = useState(initialSettings.siteName);
    const [siteDescription, setSiteDescription] = useState(initialSettings.siteDescription ?? "");
    const [contactEmail, setContactEmail] = useState(initialSettings.contactEmail ?? "");
    const [contactPhone, setContactPhone] = useState(initialSettings.contactPhone ?? "");
    const [address, setAddress] = useState(initialSettings.address ?? "");

    const [socialMedia, setSocialMedia] = useState<SocialMediaLinks>(
        (initialSettings.socialMedia as SocialMediaLinks) ?? {}
    );

    const { startUpload: startLogoUpload, isUploading: isLogoUploading } = useUploadThing("siteLogo");
    const [logoUrl, setLogoUrl] = useState<string | null>(initialSettings.logo?.url ?? null);
    const [logoMedia, setLogoMedia] = useState<LogoMediaData>(null);
    const [logoModified, setLogoModified] = useState(false);

    const { startUpload: startFaviconUpload, isUploading: isFaviconUploading } = useUploadThing("siteLogo");
    const [faviconUrl, setFaviconUrl] = useState<string | null>(initialSettings.favicon?.url ?? null);
    const [faviconMedia, setFaviconMedia] = useState<LogoMediaData>(null);
    const [faviconModified, setFaviconModified] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const data = {
            siteName,
            siteDescription: siteDescription || undefined,
            contactEmail: contactEmail || undefined,
            contactPhone: contactPhone || undefined,
            address: address || undefined,
            socialMedia,
            logoMedia: logoModified ? logoMedia : null,
            faviconMedia: faviconModified ? faviconMedia : null,
        };

        const result = await updateSiteSettings(data, currentUserId);

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error ?? "Une erreur est survenue.");
            toast({ type: "error", title: "Erreur", description: result.error });
            return;
        }

        toast({
            type: "success",
            title: "Paramètres mis à jour",
            description: result.message,
        });
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold text-ink">Paramètres</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Configurez les informations générales du site.
                </p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Informations générales */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-4 text-base font-semibold text-ink">Informations générales</h2>
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Nom du site *
                            </label>
                            <input
                                type="text"
                                required
                                value={siteName}
                                onChange={(e) => setSiteName(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                placeholder="Ex : Waza and Act"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Description du site
                            </label>
                            <textarea
                                value={siteDescription}
                                onChange={(e) => setSiteDescription(e.target.value)}
                                rows={3}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                placeholder="Brève description de l'organisation..."
                            />
                        </div>
                    </div>
                </div>

                {/* Contact */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-4 text-base font-semibold text-ink">Contact</h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Email de contact
                            </label>
                            <input
                                type="email"
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                placeholder="contact@wazaandact.org"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Téléphone
                            </label>
                            <input
                                type="tel"
                                value={contactPhone}
                                onChange={(e) => setContactPhone(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                placeholder="+243 ..."
                            />
                        </div>
                    </div>

                    <div className="mt-4 space-y-1.5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Adresse
                        </label>
                        <textarea
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            rows={2}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                            placeholder="Adresse complète..."
                        />
                    </div>
                </div>

                {/* Réseaux sociaux */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-4 text-base font-semibold text-ink">Réseaux sociaux</h2>
                    <div className="space-y-4">
                        {SOCIAL_MEDIA_PLATFORMS.map((platform) => (
                            <div key={platform.key} className="space-y-1.5">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    {platform.label}
                                </label>
                                <input
                                    type="url"
                                    value={socialMedia[platform.key as keyof SocialMediaLinks] ?? ""}
                                    onChange={(e) =>
                                        setSocialMedia((prev) => ({
                                            ...prev,
                                            [platform.key]: e.target.value,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    placeholder={platform.placeholder}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Logos */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-4 text-base font-semibold text-ink">Logos</h2>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* Logo principal */}
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Logo du site
                            </label>
                            <div className="relative">
                                {isLogoUploading ? (
                                    <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                        <CircleNotchIcon size={24} className="animate-spin text-primary" />
                                        <p className="text-xs font-medium text-primary">Upload en cours...</p>
                                    </div>
                                ) : logoUrl ? (
                                    <div className="relative flex h-32 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <img src={logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                                        <label className="absolute bottom-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-semibold text-ink shadow-sm ring-1 ring-slate-200 hover:bg-slate-50">
                                            <PencilSimpleIcon size={10} weight="bold" />
                                            Changer
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0];
                                                    if (!file) return;
                                                    const res = await startLogoUpload([file], { settingId: "logo" });
                                                    if (res?.[0]) {
                                                        setLogoUrl(res[0].url);
                                                        setLogoModified(true);
                                                        setLogoMedia({
                                                            url: res[0].url,
                                                            fileName: res[0].name,
                                                            fileKey: res[0].key,
                                                            mimeType: res[0].type,
                                                            sizeBytes: res[0].size,
                                                        });
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>
                                ) : (
                                    <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 hover:border-primary hover:bg-primary/5">
                                        <ImageIcon size={24} className="text-slate-400" />
                                        <p className="text-xs text-slate-500">Ajouter un logo</p>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                // ✅ CORRECTION : Utiliser startLogoUpload au lieu de startFaviconUpload
                                                const res = await startLogoUpload([file], { settingId: "logo" });
                                                if (res?.[0]) {
                                                    setLogoUrl(res[0].url);
                                                    setLogoModified(true);
                                                    setLogoMedia({
                                                        url: res[0].url,
                                                        fileName: res[0].name,
                                                        fileKey: res[0].key,
                                                        mimeType: res[0].type,
                                                        sizeBytes: res[0].size,
                                                    });
                                                }
                                            }}
                                        />
                                    </label>
                                )}
                            </div>
                        </div>

                        {/* Favicon */}
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Favicon
                            </label>
                            <div className="relative">
                                {isFaviconUploading ? (
                                    <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                        <CircleNotchIcon size={24} className="animate-spin text-primary" />
                                        <p className="text-xs font-medium text-primary">Upload en cours...</p>
                                    </div>
                                ) : faviconUrl ? (
                                    <div className="relative flex h-32 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <img src={faviconUrl} alt="Favicon" className="max-h-16 max-w-16 object-contain" />
                                        <label className="absolute bottom-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-semibold text-ink shadow-sm ring-1 ring-slate-200 hover:bg-slate-50">
                                            <PencilSimpleIcon size={10} weight="bold" />
                                            Changer
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0];
                                                    if (!file) return;
                                                    // ✅ CORRECTION : Ajout du 2ème argument {} pour satisfaire TypeScript
                                                    const res = await startFaviconUpload([file], {});
                                                    if (res?.[0]) {
                                                        setFaviconUrl(res[0].url);
                                                        setFaviconModified(true);
                                                        setFaviconMedia({
                                                            url: res[0].url,
                                                            fileName: res[0].name,
                                                            fileKey: res[0].key,
                                                            mimeType: res[0].type,
                                                            sizeBytes: res[0].size,
                                                        });
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>
                                ) : (
                                    <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 hover:border-primary hover:bg-primary/5">
                                        <ImageIcon size={24} className="text-slate-400" />
                                        <p className="text-xs text-slate-500">Ajouter un favicon</p>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                // ✅ CORRECTION : Ajout du 2ème argument {} pour satisfaire TypeScript
                                                const res = await startFaviconUpload([file], {});
                                                if (res?.[0]) {
                                                    setFaviconUrl(res[0].url);
                                                    setFaviconModified(true);
                                                    setFaviconMedia({
                                                        url: res[0].url,
                                                        fileName: res[0].name,
                                                        fileKey: res[0].key,
                                                        mimeType: res[0].type,
                                                        sizeBytes: res[0].size,
                                                    });
                                                }
                                            }}
                                        />
                                    </label>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
                        <WarningIcon size={15} className="mt-0.5 shrink-0" weight="regular" />
                        <p>{error}</p>
                    </div>
                )}

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting && <CircleNotchIcon size={16} className="animate-spin" />}
                        <GearIcon size={16} weight="bold" />
                        Enregistrer les paramètres
                    </button>
                </div>
            </form>
        </div>
    );
}