import type { Metadata } from "next";
import { absoluteUrl, site } from "@/config/site";
import type { PageRecord } from "@/types/content";

/** RSS feed of the guides. Every page sets its own alternates (canonical), so the feed link goes here too. */
export const feedAlternates = { "application/rss+xml": [{ url: "/feed.xml", title: `${site.name} guides` }] };

interface MetaInput {
  title: string;
  description: string;
  path: string;
  /** 3-6 target terms for the meta keywords tag (search engines ignore it; it is kept for SEO audit tools). */
  keywords: string[];
  type?: "website" | "article";
  noIndex?: boolean;
}

/** Unique title, description, canonical, hreflang, keywords and Open Graph / Twitter tags for one page. */
export function buildMetadata({ title, description, path, keywords, type = "website", noIndex }: MetaInput): Metadata {
  // One absolute www URL, used for the canonical, both hreflang entries and og:url, so they always match.
  const url = absoluteUrl(path);
  const image = absoluteUrl("/og-default.png");
  return {
    // absolute: skip the root layout's title template; map titles already include the brand angle.
    title: { absolute: title },
    description,
    keywords,
    // English-only US site: hreflang points at the page itself, plus x-default for every other locale.
    alternates: { canonical: url, languages: { "en-US": url, "x-default": url }, types: feedAlternates },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: site.name,
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image, alt: site.name }] },
    robots: noIndex ? { index: false, follow: true } : undefined,
  };
}

/**
 * Extra terms, taken from the same page's title, menu name or H1: for map rows that list fewer than 3, and
 * for the two city x service pages whose map rows repeat their service page's keywords word for word.
 */
const keywordTopUps: Record<string, string[]> = {
  "/service-area/desoto-tx-foundation-crack-repair/": ["foundation crack repair across desoto tx neighborhoods"],
  "/service-area/desoto-tx-foundation-repair-company/": ["choosing a local foundation repair company in desoto tx"],
  "/signs-of-foundation-leak/": ["foundation leak signs"],
  "/foundation-cracks-after-rain/": ["foundation crack causes and repair options"],
  "/slab-leak-vs-foundation-leak/": ["how to tell a slab leak from a foundation leak"],
  "/foundation-repair-vs-replacement/": ["foundation repair or replacement"],
  "/privacy-policy/": ["desoto foundation leak repair privacy policy"],
  "/terms-and-conditions/": ["desoto foundation leak repair terms"],
};

/** The page's primary + secondary keywords from the topical map, de-duplicated, 3-6 terms. */
export function keywordsForPage(page: PageRecord): string[] {
  const terms = [page.primaryKeyword, ...page.secondaryKeywords, ...(keywordTopUps[page.path] ?? [])]
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(terms)].slice(0, 6);
}

export const metadataForPage = (page: PageRecord, extra?: Partial<MetaInput>): Metadata =>
  buildMetadata({
    title: page.seoTitle,
    description: page.metaDescription,
    path: page.path,
    keywords: keywordsForPage(page),
    type: page.pageType === "blog" ? "article" : "website",
    ...extra,
  });
