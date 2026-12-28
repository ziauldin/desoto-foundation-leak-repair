// JSON-LD builders. Rendered with <JsonLd /> in each template.

import { absoluteUrl, site } from "@/config/site";
import type { Crumb, FAQ, NavGroup } from "@/types/content";

type Json = Record<string, unknown>;

const organizationId = absoluteUrl("/#organization");
const websiteId = absoluteUrl("/#website");
const navigationId = absoluteUrl("/#main-navigation");

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: site.address.street,
  addressLocality: site.address.city,
  addressRegion: site.address.state,
  postalCode: site.address.zip,
  addressCountry: "US",
};

// The company that carries out the work (see site.parentCompany). A separate legal entity with its own
// name and website, so it stays its own node rather than being merged into the brand.
const parentOrganization = {
  "@type": "Organization",
  name: site.parentCompany.legalName,
  url: site.parentCompany.url,
};

const areaServed = [
  {
    "@type": "City",
    name: "DeSoto",
    containedInPlace: { "@type": "AdministrativeArea", name: `${site.county}, Texas` },
    address: { "@type": "PostalAddress", addressLocality: "DeSoto", addressRegion: "TX", postalCode: "75115" },
  },
];

/**
 * The brand behind the site, as one node: it is both the Organization (logo, publisher of the guides) and
 * the local business (address, service area). These used to be two nodes with the same name, address and
 * phone (#organization and #business), which read as two conflicting businesses. Rendered once, site-wide,
 * from the root layout. No ratings or reviews until real ones exist.
 */
export function organizationSchema(): Json {
  const logo = absoluteUrl("/logo.png");
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "HomeAndConstructionBusiness"],
    "@id": organizationId,
    name: site.name,
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: logo, width: 512, height: 512 },
    image: logo,
    description: `${site.tagline}.`,
    email: site.email,
    telephone: site.phoneHref.replace("tel:", ""),
    address: postalAddress,
    geo: { "@type": "GeoCoordinates", ...site.geo },
    areaServed,
    priceRange: "$$",
    knowsAbout: [
      "Foundation leak repair",
      "Slab leak repair",
      "Foundation repair",
      "Foundation crack repair",
      "Foundation drainage",
    ],
    sameAs: site.social.map((s) => s.href),
    parentOrganization,
  };
}

/** The website entity. No SearchAction: the site has no search results page. */
export function websiteSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url: absoluteUrl("/"),
    publisher: { "@id": organizationId },
    inLanguage: "en-US",
    hasPart: { "@id": navigationId },
  };
}

/** The header's main menu (top-level items and their dropdown links), linked to the WebSite node. */
export function siteNavigationSchema(nav: NavGroup[]): Json {
  const item = (name: string, href: string) => ({ "@type": "SiteNavigationElement", name, url: absoluteUrl(href) });
  return {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    "@id": navigationId,
    name: "Main navigation",
    isPartOf: { "@id": websiteId },
    hasPart: nav.map((group) => ({
      ...item(group.label, group.href),
      ...(group.children?.length ? { hasPart: group.children.map((c) => item(c.label, c.href)) } : {}),
    })),
  };
}

/** Combines several schema objects into one @graph block (one <script>, shared @context). */
export function graphSchema(items: (Json | null)[]): Json {
  return {
    "@context": "https://schema.org",
    "@graph": items
      .filter((i): i is Json => Boolean(i))
      .map((item) => Object.fromEntries(Object.entries(item).filter(([key]) => key !== "@context"))),
  };
}

export function serviceSchema(input: { name: string; description: string; path: string; serviceType: string }): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url: absoluteUrl(input.path),
    provider: { "@id": organizationId },
    areaServed,
  };
}

export function breadcrumbSchema(crumbs: Crumb[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function faqSchema(faqs: FAQ[]): Json | null {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function articleSchema(input: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  /** Site-relative image paths. */
  images: string[];
}): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(input.path) },
    image: input.images.map((src) => absoluteUrl(src)),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    inLanguage: "en-US",
    isPartOf: { "@id": websiteId },
    publisher: { "@id": organizationId },
    // Same @id, name and url as the site-wide node, so the author never conflicts with it. The visible
    // byline links to /team/, which describes who writes and checks the guides.
    author: { "@type": "Organization", "@id": organizationId, name: site.name, url: absoluteUrl("/") },
  };
}

export function webApplicationSchema(input: { name: string; description: string; path: string }): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
}
