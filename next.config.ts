import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    reactCompiler: true,
    images: {
        remotePatterns: [
            { hostname: "uploadthing.com" },
            // UploadThing files are served from per-app subdomains like `xxxxxx.ufs.sh`
            { hostname: "**.ufs.sh" },
        ],
    },
};

export default nextConfig;
