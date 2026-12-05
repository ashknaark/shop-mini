import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    transpilePackages: ['msw'],
    webpack: (config, { isServer }) => {
        if (isServer) {
            config.resolve.alias = {
                ...config.resolve.alias,
                'msw/browser': false,
            };
        } else {
            config.resolve.alias = {
                ...config.resolve.alias,
                'msw/node': false,
            };
        }
        return config;
    },
};

export default nextConfig;