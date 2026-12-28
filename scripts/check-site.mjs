// HTTP crawl of a running site: every URL in its sitemap.xml, plus every internal link found on those pages.
//   npm run check-site                                   (local `npm start`, http://localhost:3000)
//   npm run check-site -- https://www.desotofoundationleakrepair.com
// Checks per page: 200 status, security headers, one self-referencing www canonical, og:url and hreflang
// equal to it, one H1, unique title and description, valid JSON-LD, and no bare-domain URL. Exits 1 on errors.
const SITE_URL = "https://www.desotofoundationleakrepair.com";
const BARE_DOMAIN = /(?<![\w.-])desotofoundationleakrepair\.com/;
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const HEADERS = {
  "content-security-policy": (v) => /default-src 'self'/.test(v) && /object-src 'none'/.test(v) && /frame-ancestors 'self'/.test(v) && !/unsafe-eval/.test(v),
  "x-content-type-options": (v) => v === "nosniff",
  "x-frame-options": (v) => v === "SAMEORIGIN",
  "referrer-policy": (v) => v === "strict-origin-when-cross-origin",
};
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const errors = [];
const toLocal = (url) => base + new URL(url).pathname;
const get = (url) => fetch(url, { redirect: "manual", headers: { "user-agent": UA } });

const sitemapRes = await get(`${base}/sitemap.xml`);
if (sitemapRes.status !== 200) {
  console.error(`error: ${base}/sitemap.xml returned ${sitemapRes.status}`);
  process.exit(1);
}
const sitemap = await sitemapRes.text();
if (BARE_DOMAIN.test(sitemap)) errors.push("sitemap.xml contains the bare domain");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const u of urls) if (!u.startsWith(`${SITE_URL}/`)) errors.push(`sitemap.xml: ${u} is not on ${SITE_URL}`);

const robots = await (await get(`${base}/robots.txt`)).text();
if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) errors.push(`robots.txt: Sitemap line is not ${SITE_URL}/sitemap.xml`);
const feed = await (await get(`${base}/feed.xml`)).text();
if (BARE_DOMAIN.test(feed)) errors.push("feed.xml contains the bare domain");

const titles = new Map();
const descs = new Map();
const links = new Set();
const attr = (html, re) => html.match(re)?.[1];

await Promise.all(
  urls.map(async (url) => {
    const path = new URL(url).pathname;
    const res = await get(toLocal(url));
    if (res.status !== 200) return errors.push(`${path}: status ${res.status}`);
    for (const [name, ok] of Object.entries(HEADERS)) {
      const v = res.headers.get(name);
      if (!v || !ok(v)) errors.push(`${path}: header ${name} is ${v === null ? "missing" : `"${v}"`}`);
    }
    const html = await res.text();
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
    if (canonicals.length !== 1 || canonicals[0] !== url) errors.push(`${path}: canonical ${JSON.stringify(canonicals)} should be ["${url}"]`);
    const ogUrl = attr(html, /<meta property="og:url" content="([^"]+)"/);
    if (ogUrl !== url) errors.push(`${path}: og:url ${ogUrl} should be ${url}`);
    for (const lang of ["en-US", "x-default"]) {
      const href = attr(html, new RegExp(`<link rel="alternate" hrefLang="${lang}" href="([^"]+)"`, "i"));
      if (href !== url) errors.push(`${path}: hreflang ${lang} ${href} should be ${url}`);
    }
    const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
    if (h1s !== 1) errors.push(`${path}: ${h1s} H1s`);
    const title = attr(html, /<title>([^<]*)<\/title>/) ?? "";
    const desc = attr(html, /<meta name="description" content="([^"]*)"/) ?? "";
    (titles.get(title) ?? titles.set(title, []).get(title)).push(path);
    (descs.get(desc) ?? descs.set(desc, []).get(desc)).push(path);
    for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        JSON.parse(block);
      } catch (e) {
        errors.push(`${path}: invalid JSON-LD (${e.message})`);
      }
    }
    if (BARE_DOMAIN.test(html)) errors.push(`${path}: contains the bare domain`);
    for (const [, href] of html.matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) links.add(href);
  }),
);

for (const [label, map] of [["title", titles], ["description", descs]]) {
  for (const [value, paths] of map) if (!value || paths.length > 1) errors.push(`${label} "${value}" on ${paths.join(", ")}`);
}

// Every internal link target must answer 200 (no redirects, no 404s).
await Promise.all(
  [...links].map(async (href) => {
    const res = await get(base + href);
    if (res.status !== 200) errors.push(`internal link ${href}: status ${res.status}`);
  }),
);

console.log(`Crawled ${urls.length} sitemap URLs and ${links.size} internal link targets on ${base}.`);
if (errors.length) {
  errors.forEach((e) => console.error(`  error: ${e}`));
  console.error(`${errors.length} error(s).`);
  process.exit(1);
}
console.log("All HTTP checks passed.");
