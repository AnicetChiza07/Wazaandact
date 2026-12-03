export type Locale = "fr" | "en";

export type JobCategoryId =
    | "education"
    | "protection"
    | "health"
    | "climate_gender"
    | "operations";

export type JobSection = {
    heading: Record<Locale, string>;
    paragraphs?: Record<Locale, string[]>;
    bullets?: Record<Locale, string[]>;
};

export type Job = {
    slug: Record<Locale, string>;
    title: Record<Locale, string>;
    category: JobCategoryId;
    publishedAt: string;
    deadline: string;
    status: "open" | "closed";
    location?: Record<Locale, string>;
    contractType?: Record<Locale, string>;
    summary: Record<Locale, string>;
    sections: JobSection[];
    pdfUrl?: string;
    pdfSizeBytes?: number;
};

export const jobCategories: JobCategoryId[] = [
    "education",
    "protection",
    "health",
    "climate_gender",
    "operations",
];

// Contenu temporaire pour visualiser la page.
// À remplacer par les offres et documents fournis par le backend.
const demoSections: JobSection[] = [
    {
        heading: {
            fr: "Contexte",
            en: "Context",
        },
        paragraphs: {
            fr: [
                "Cette offre est un exemple de présentation destiné à prévisualiser la page. Le contexte détaillé sera fourni par l’équipe dans la version finale.",
            ],
            en: [
                "This is a sample listing used to preview the page. The team will provide the full context for the final version.",
            ],
        },
    },
    {
        heading: {
            fr: "Missions",
            en: "Responsibilities",
        },
        bullets: {
            fr: [
                "Contribuer à la mise en œuvre des activités liées au poste.",
                "Collaborer avec les communautés et les partenaires concernés.",
                "Participer au suivi des activités et à la rédaction des comptes rendus.",
            ],
            en: [
                "Contribute to the implementation of activities related to the role.",
                "Work with the communities and partners involved.",
                "Support activity monitoring and reporting.",
            ],
        },
    },
    {
        heading: {
            fr: "Profil recherché",
            en: "Candidate profile",
        },
        bullets: {
            fr: [
                "Expérience pertinente dans le domaine concerné.",
                "Bonnes capacités de communication et de travail en équipe.",
                "Engagement envers les principes humanitaires et le respect des communautés.",
            ],
            en: [
                "Relevant experience in the field.",
                "Good communication and teamwork skills.",
                "Commitment to humanitarian principles and respect for communities.",
            ],
        },
    },
];

export const jobs: Job[] = [
    {
        slug: {
            fr: "charge-e-de-programme-education",
            en: "education-program-officer",
        },
        title: {
            fr: "Chargé·e de programme éducation",
            en: "Education Program Officer",
        },
        category: "education",
        publishedAt: "2026-11-20",
        deadline: "2026-12-20",
        status: "open",
        location: {
            fr: "Goma, Nord-Kivu",
            en: "Goma, North Kivu",
        },
        contractType: {
            fr: "Temps plein",
            en: "Full time",
        },
        summary: {
            fr: "Contribuer à la coordination et au suivi d’activités éducatives auprès des communautés.",
            en: "Support the coordination and monitoring of education activities with communities.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "animateur-rice-communautaire-education",
            en: "community-education-facilitator",
        },
        title: {
            fr: "Animateur·rice communautaire en éducation",
            en: "Community Education Facilitator",
        },
        category: "education",
        publishedAt: "2026-11-19",
        deadline: "2026-12-18",
        status: "open",
        location: {
            fr: "Kalehe, Sud-Kivu",
            en: "Kalehe, South Kivu",
        },
        contractType: {
            fr: "Contrat à durée déterminée",
            en: "Fixed-term contract",
        },
        summary: {
            fr: "Accompagner les activités de sensibilisation et de mobilisation autour de l’éducation.",
            en: "Support awareness and community engagement activities related to education.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "assistant-e-protection",
            en: "protection-assistant",
        },
        title: {
            fr: "Assistant·e de protection",
            en: "Protection Assistant",
        },
        category: "protection",
        publishedAt: "2026-11-18",
        deadline: "2026-12-17",
        status: "open",
        location: {
            fr: "Rutshuru, Nord-Kivu",
            en: "Rutshuru, North Kivu",
        },
        summary: {
            fr: "Participer aux activités de protection et à l’orientation des personnes vers les services adaptés.",
            en: "Support protection activities and referrals to appropriate services.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "charge-e-de-mobilisation-communautaire",
            en: "community-engagement-officer",
        },
        title: {
            fr: "Chargé·e de mobilisation communautaire",
            en: "Community Engagement Officer",
        },
        category: "protection",
        publishedAt: "2026-11-17",
        deadline: "2026-12-16",
        status: "open",
        location: {
            fr: "Minova, Sud-Kivu",
            en: "Minova, South Kivu",
        },
        contractType: {
            fr: "Temps plein",
            en: "Full time",
        },
        summary: {
            fr: "Renforcer le dialogue avec les communautés et faciliter leur participation aux activités.",
            en: "Strengthen community dialogue and facilitate participation in project activities.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "infirmier-ere-communautaire",
            en: "community-health-worker",
        },
        title: {
            fr: "Infirmier·ère communautaire",
            en: "Community Health Worker",
        },
        category: "health",
        publishedAt: "2026-11-16",
        deadline: "2026-12-15",
        status: "open",
        location: {
            fr: "Goma, Nord-Kivu",
            en: "Goma, North Kivu",
        },
        summary: {
            fr: "Participer aux activités communautaires de sensibilisation et d’accompagnement en santé.",
            en: "Support community health awareness and outreach activities.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "assistant-e-suivi-evaluation",
            en: "monitoring-evaluation-assistant",
        },
        title: {
            fr: "Assistant·e suivi et évaluation",
            en: "Monitoring and Evaluation Assistant",
        },
        category: "operations",
        publishedAt: "2026-11-15",
        deadline: "2026-12-14",
        status: "open",
        location: {
            fr: "Goma, Nord-Kivu",
            en: "Goma, North Kivu",
        },
        summary: {
            fr: "Contribuer à la collecte, à l’organisation et à l’analyse des données des activités.",
            en: "Support the collection, organization and analysis of project activity data.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "charge-e-climat-et-genre",
            en: "climate-and-gender-officer",
        },
        title: {
            fr: "Chargé·e climat et genre",
            en: "Climate and Gender Officer",
        },
        category: "climate_gender",
        publishedAt: "2026-11-14",
        deadline: "2026-12-13",
        status: "open",
        location: {
            fr: "Kalehe, Sud-Kivu",
            en: "Kalehe, South Kivu",
        },
        summary: {
            fr: "Appuyer l’intégration du climat et du genre dans les activités communautaires.",
            en: "Support the integration of climate and gender considerations into community activities.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "assistant-e-logistique",
            en: "logistics-assistant",
        },
        title: {
            fr: "Assistant·e logistique",
            en: "Logistics Assistant",
        },
        category: "operations",
        publishedAt: "2026-11-13",
        deadline: "2026-12-12",
        status: "open",
        location: {
            fr: "Goma, Nord-Kivu",
            en: "Goma, North Kivu",
        },
        contractType: {
            fr: "Temps plein",
            en: "Full time",
        },
        summary: {
            fr: "Appuyer l’organisation logistique des activités et la gestion des équipements.",
            en: "Support activity logistics and equipment management.",
        },
        sections: demoSections,
    },
    {
        slug: {
            fr: "assistant-e-administratif-ve",
            en: "administrative-assistant",
        },
        title: {
            fr: "Assistant·e administratif·ve",
            en: "Administrative Assistant",
        },
        category: "operations",
        publishedAt: "2026-10-20",
        deadline: "2026-11-10",
        status: "closed",
        location: {
            fr: "Goma, Nord-Kivu",
            en: "Goma, North Kivu",
        },
        summary: {
            fr: "Exemple d’offre clôturée pour prévisualiser son affichage sur la page de détail.",
            en: "Sample closed listing to preview how a closed job appears on its detail page.",
        },
        sections: demoSections,
    },
];

export function getJobs() {
    return jobs;
}

export function getJobBySlug(slug: string, locale: "fr" | "en") {
    return jobs.find((job) => job.slug[locale] === slug);
}