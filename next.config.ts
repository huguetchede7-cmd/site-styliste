import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['three'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'mduqjpjdzdppcjsqveqg.supabase.co' }],
  },
};

export default nextConfig;