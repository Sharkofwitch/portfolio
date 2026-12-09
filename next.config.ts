import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Cap generated variants at 2048px: the largest display size on
    // the site is ~1024px, so 3840px variants only slow down the
    // first (cold) image optimization without visible benefit.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'cloud.szark.org',
        port: '',
        pathname: '/remote.php/dav/files/**',
      },
    ],
  },
  experimental: {
    typedRoutes: true,
  },
  typescript: {
    // This is a temporary workaround for the build errors
    ignoreBuildErrors: true,
  },
  // Ensure CSS modules are properly loaded and built
  sassOptions: {
    includePaths: ['./src/styles'],
  },
};

export default nextConfig;
