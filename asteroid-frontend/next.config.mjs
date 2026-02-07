/** @type {import('next').NextConfig} */
const nextConfig = {
    webpack: (config, { isServer }) => {
        if (!isServer) {
            config.resolve.fallback = {
                ...config.resolve.fallback,
                buffer: 'buffer',
            };
        }
        return config;
    },
};

export default nextConfig;
