import type { NextConfig } from "next";

const isDev = process.env.DEV_BUILD === "1";

if (isDev) {
    console.log("Building with dev settings");
} else {
    console.log("Building with export settings");
}

const nextConfig: NextConfig = {
    /* config options here */
    allowedDevOrigins: ["127.0.0.1"],
    output: isDev ? undefined : "export",
    cacheComponents: isDev,
    partialPrefetching: isDev,
    assetPrefix: isDev ? undefined : ".",
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
};

export default nextConfig;
