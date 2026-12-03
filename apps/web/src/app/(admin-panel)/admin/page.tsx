import { db } from "@/lib/db";
import Link from "next/link";
import {
    ArchiveIcon,
    BriefcaseIcon,
    ChatTextIcon,
    ClockCounterClockwiseIcon,
    ClockIcon,
    EnvelopeIcon,
    FileTextIcon,
    FolderOpenIcon,
    GearIcon,
    GlobeIcon,
    HandshakeIcon,
    NewspaperIcon,
    TagIcon,
    TrophyIcon,
    UsersIcon,
} from "@phosphor-icons/react/dist/ssr";

export const instant = false;

interface DbMessage {
    id: string;
    fullName: string;
    subject: string;
    createdAt: Date;
    status: string;
}

interface DbArticle {
    id: string;
    featured: boolean;
    createdAt: Date;
    category: { translations: { locale: string; name: string }[] } | null;
    translations: { locale: string; title: string }[];
}

interface DbReport {
    id: string;
    createdAt: Date;
    translations: { locale: string; title: string; summary: string | null }[];
    pdf: { url: string } | null;
}

const formatDate = (date: Date) => new Date(date).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
const formatDateTime = (date: Date) => new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const modulesToBuild = [
    { name: "Articles", icon: NewspaperIcon },
    { name: "Offres d'emploi", icon: BriefcaseIcon },
    { name: "Rapports", icon: FileTextIcon },
    { name: "Réalisations", icon: TrophyIcon },
    { name: "Témoignages", icon: ChatTextIcon },
    { name: "Partenaires", icon: HandshakeIcon },
    { name: "Secteurs", icon: GlobeIcon },
    { name: "Messages", icon: EnvelopeIcon },
    { name: "Médias", icon: FolderOpenIcon },
    { name: "Catégories", icon: TagIcon },
    { name: "Utilisateurs", icon: UsersIcon },
    { name: "Paramètres", icon: GearIcon },
    { name: "Journal d'audit", icon: ClockCounterClockwiseIcon },
];

export default async function DashboardPage() {
    const [articlesCount, jobsCount, reportsCount, achievementsCount, usersCount, partnersCount, testimonialsCount] =
        await Promise.all([
            db.article.count(),
            db.job.count(),
            db.report.count(),
            db.achievement.count(),
            db.user.count(),
            db.partner.count(),
            db.testimonial.count(),
        ]);

    const stats = [
        { label: "Articles", value: articlesCount, icon: NewspaperIcon, color: "bg-blue-500/10 text-blue-600" },
        { label: "Offres d'emploi", value: jobsCount, icon: BriefcaseIcon, color: "bg-primary/10 text-primary" },
        { label: "Rapports", value: reportsCount, icon: ArchiveIcon, color: "bg-purple-500/10 text-purple-600" },
        { label: "Réalisations", value: achievementsCount, icon: TrophyIcon, color: "bg-orange-500/10 text-orange-600" },
        { label: "Utilisateurs", value: usersCount, icon: UsersIcon, color: "bg-pink-500/10 text-pink-600" },
        { label: "Partenaires", value: partnersCount, icon: HandshakeIcon, color: "bg-indigo-500/10 text-indigo-600" },
        { label: "Témoignages", value: testimonialsCount, icon: ChatTextIcon, color: "bg-teal-500/10 text-teal-600" },
    ];

    const recentMessages = await db.contactMessage.findMany({ take: 4, orderBy: { createdAt: "desc" } }) as DbMessage[];
    const recentArticles = await db.article.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { category: { include: { translations: true } }, translations: true } }) as DbArticle[];
    const recentArchives = await db.report.findMany({ take: 3, orderBy: { createdAt: "desc" }, include: { translations: true, pdf: true } }) as DbReport[];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-ink mb-1">{`Vue d'ensemble`}</h1>
                <p className="text-sm text-slate-500">{`Voici ce qui se passe sur votre plateforme aujourd'hui.`}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-3 hover:shadow-md hover:border-primary/30 transition-all duration-300">
                            <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                                <Icon size={20} weight="regular" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 font-medium mb-0.5">{stat.label}</p>
                                <p className="text-xl font-bold text-ink">{stat.value}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                            <EnvelopeIcon size={20} className="text-primary" weight="regular" />
                            <h3 className="text-base font-bold text-ink">Derniers messages</h3>
                        </div>
                        <Link href="/admin/messages" className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">Voir tout</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {recentMessages.length === 0 ? (
                            <p className="text-sm text-slate-400 py-4 text-center">Aucun message pour le moment.</p>
                        ) : (
                            recentMessages.map((msg) => (
                                <div key={msg.id} className="py-3 flex items-start gap-3 first:pt-0 last:pb-0">
                                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                                        <EnvelopeIcon size={16} weight="regular" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-ink text-sm mb-0.5 truncate">{msg.fullName}</p>
                                        <p className="text-sm text-slate-500 mb-1 truncate">{msg.subject}</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-400">
                                            <ClockIcon size={12} weight="regular" />
                                            <span>{formatDate(msg.createdAt)}</span>
                                            {msg.status === "NEW" && <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-600 rounded-full text-[10px] font-semibold">Non lu</span>}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                            <FileTextIcon size={20} className="text-primary" weight="regular" />
                            <h3 className="text-base font-bold text-ink">Derniers articles</h3>
                        </div>
                        <Link href="/admin/articles" className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">Voir tout</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {recentArticles.length === 0 ? (
                            <p className="text-sm text-slate-400 py-4 text-center">Aucun article pour le moment.</p>
                        ) : (
                            recentArticles.map((article) => {
                                const frTitle = article.translations.find(t => t.locale === "fr")?.title || "Sans titre";
                                const frCategory = article.category?.translations.find(t => t.locale === "fr")?.name || "Non catégorisé";
                                return (
                                    <div key={article.id} className="py-3 flex items-start gap-3 first:pt-0 last:pb-0">
                                        <div className="w-9 h-9 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600 flex-shrink-0">
                                            <FileTextIcon size={16} weight="regular" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-ink text-sm mb-1 truncate">{frTitle}</p>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-xs text-slate-500">{frCategory}</span>
                                                <span className="text-xs text-slate-400">• {formatDate(article.createdAt)}</span>
                                                {article.featured && <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-semibold">À la une</span>}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                        <ArchiveIcon size={20} className="text-primary" weight="regular" />
                        <h3 className="text-base font-bold text-ink">Archives récentes (Rapports)</h3>
                    </div>
                    <Link href="/admin/rapports" className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">Voir tout</Link>
                </div>
                <div className="divide-y divide-slate-100">
                    {recentArchives.length === 0 ? (
                        <p className="text-sm text-slate-400 py-4 text-center">Aucune archive pour le moment.</p>
                    ) : (
                        recentArchives.map((archive) => {
                            const frTitle = archive.translations.find(t => t.locale === "fr")?.title || "Sans titre";
                            const frSummary = archive.translations.find(t => t.locale === "fr")?.summary || "Aucune description";
                            return (
                                <div key={archive.id} className="py-3 flex items-start gap-4 first:pt-0 last:pb-0">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0 overflow-hidden border border-slate-200">
                                        {archive.pdf?.url ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={archive.pdf.url} alt={frTitle} className="w-full h-full object-cover" />
                                        ) : (
                                            <ArchiveIcon size={20} weight="regular" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-ink text-sm mb-1">{frTitle}</p>
                                        <p className="text-sm text-slate-500 mb-1 line-clamp-1">{frSummary}</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-400">
                                            <ClockIcon size={12} weight="regular" />
                                            <span>{formatDateTime(archive.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}