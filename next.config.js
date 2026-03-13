/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  compiler: {
    styledComponents: true,
  },
  eslint: {
    // Disable ESLint validation during production builds
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Disable type-checking during production builds (no TS setup)
    ignoreBuildErrors: true,
  },
  transpilePackages: ['@sanity/ui', '@sanity/vision', 'sanity'],
};

module.exports = nextConfig;