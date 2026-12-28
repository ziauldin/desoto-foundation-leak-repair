import type { NextConfig } from "next";
import { SITE_URL } from "./src/config/site";

// Only the production deployment on the real domain should be indexed. Preview deployments
// (VERCEL_ENV "preview"/"development", or a local build) send noindex on every response.
const isProductionDeploy = process.env.VERCEL_ENV === "production";
const NOINDEX = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

// The site URL is the constant SITE_URL in src/config/site.ts (www). This variable used to set it, and an
// old value (the bare domain) pointed every canonical at a redirect. It is no longer read; say so loudly.
const legacySiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
if (legacySiteUrl && legacySiteUrl.replace(/\/+$/, "") !== SITE_URL) {
  console.warn(
    `warning: NEXT_PUBLIC_SITE_URL is "${legacySiteUrl}" but is ignored. Canonicals use ${SITE_URL}. ` +
      "Delete the variable in Vercel or set it to the www address.",
  );
}

// Content-Security-Policy, built from what the pages actually load: everything is same-origin. Fonts are
// self-hosted by next/font, images are local or data: URIs, the lead form posts to /api/lead (the webhook
// is called server-side, so it needs no CSP entry), and there is no analytics, map embed or third-party
// script. Social profile links are plain <a> links, which CSP does not restrict.
//   - script-src 'unsafe-inline': Next.js inlines its hydration payload (self.__next_f.push) in every
//     statically generated page. A nonce would force every page to render dynamically, so pages stay
//     static and inline scripts are allowed instead. No 'unsafe-eval' outside `next dev`.
//   - style-src 'unsafe-inline': React style={{...}} attributes (animation delays) and next/font.
//   - Preview deployments also allow the Vercel toolbar (vercel.live); production does not.
const isDev = process.env.NODE_ENV === "development";
const isPreview = process.env.VERCEL_ENV === "preview";
const vercelLive = isPreview ? " https://vercel.live" : "";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${vercelLive}`,
  `style-src 'self' 'unsafe-inline'${vercelLive}`,
  `img-src 'self' data: blob:${isPreview ? " https://vercel.live https://vercel.com" : ""}`,
  `font-src 'self'${isPreview ? " https://vercel.live https://assets.vercel.com" : ""}`,
  `connect-src 'self'${isDev ? " ws: wss:" : ""}${isPreview ? " https://vercel.live wss://ws-us3.pusher.com" : ""}`,
  `frame-src ${isPreview ? "https://vercel.live" : "'none'"}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "manifest-src 'self'",
  // Upgrading requests on plain-http localhost would break `next dev` / `next start`, so only on Vercel.
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");

// Sent on every route. HSTS is added by Vercel for the custom domains and is left as it is.
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  // URLs in the topical map all end with a slash.
  trailingSlash: true,
  // Next streams metadata into <body> for user agents it doesn't recognise as "HTML-limited bots".
  // SEO tools, social scrapers and many crawlers then see <title> outside <head>. Every page here is
  // static, so blocking metadata costs nothing: treat every user agent as HTML-limited.
  // Docs: node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/htmlLimitedBots.md
  htmlLimitedBots: /.*/,

  async redirects() {
    // Common legacy/probe URLs. Permanent (308) to the home page.
    return [
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
    ];
  },

  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      // Preview and local builds: never indexable.
      ...(isProductionDeploy ? [] : [{ source: "/:path*", headers: NOINDEX }]),
      // The production deployment is also reachable at its *.vercel.app alias; keep that copy out of the
      // index too, so only www.desotofoundationleakrepair.com is indexed.
      { source: "/:path*", has: [{ type: "host" as const, value: ".*\\.vercel\\.app" }], headers: NOINDEX },
    ];
  },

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
