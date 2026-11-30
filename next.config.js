/** @type {import('next').NextConfig} */

// Coordinated privacy release gate: the consent banner, contact-form consent and the Privacy Policy / Terms of Use
// ship together, only after the owner approves the texts in privacy-release.json. Preview builds are allowed.
const privacyRelease = require('./privacy-release.json');
if (process.env.VERCEL_ENV === 'production' && privacyRelease.approved !== true) {
  throw new Error(
    'Privacy release not approved (privacy-release.json). Consent banner, contact-form consent, Privacy Policy and ' +
      'Terms of Use must not be deployed to production before owner approval. Preview deployments are allowed.'
  );
}

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // Other sites (incl. WhatsApp, Google, Meta) receive only our origin as referrer, never a treatment page URL.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Only disables powerful features the site never uses; video/YouTube features are left untouched.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
];

const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    // SVG is not served through next/image anywhere on the site; keeping it off removes the attack surface of the
    // Image Optimizer SVG advisories.
    dangerouslyAllowSVG: false,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  compiler: {
    // Strip debug logging in production but keep error/warn/info so server-side contact-form diagnostics
    // (no personal data is logged) reach the Vercel logs.
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn', 'info'] } : false,
  },
  experimental: {
    optimizePackageImports: ['react-icons'],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
}

module.exports = nextConfig
