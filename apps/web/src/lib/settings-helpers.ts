export type SocialMediaLinks = {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;
    youtube?: string;
};

export const SOCIAL_MEDIA_PLATFORMS = [
    { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/..." },
    { key: "twitter", label: "Twitter / X", placeholder: "https://twitter.com/..." },
    { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/..." },
    { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/..." },
    { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/..." },
] as const;