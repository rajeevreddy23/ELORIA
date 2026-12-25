import type { NextConfig } from 'next';
const config: NextConfig = {
  serverExternalPackages: ['@electric-sql/pglite', 'pg'],
  images: { formats: ['image/webp'], qualities: [75, 85], remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL ? [new URL('/storage/v1/object/public/**', process.env.NEXT_PUBLIC_SUPABASE_URL)] : [] },
  outputFileTracingIncludes: { '/**': ['./supabase/**'] },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }, { source: '/mediapipe/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
};
export default config;
