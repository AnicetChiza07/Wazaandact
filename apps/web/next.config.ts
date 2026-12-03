import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
    cacheComponents: true,
    partialPrefetching: true,
    experimental: {
        globalNotFound: true,
    },
     // ✅ Autoriser les images UploadThing
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "utfs.io",
            },
            {
                protocol: "https",
                hostname: "uploadthing.com",
            },
        ],
    },
};

export default withNextIntl(nextConfig);