import Link from "next/link";
import { absoluteUrl, site } from "@/config/site";
import { teamRoles } from "@/data/trust";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Section } from "@/components/home/Section";
import { ButtonLink } from "@/components/ui/Button";
import { TeamRoleCards } from "@/components/hubs/TeamSection";

// Team page: the roles on a typical DeSoto job (from data/trust.ts teamRoles) and who writes the guides.
// Roles only. Real names and photos appear once the business supplies them; none are invented.
const PATH = "/team/";
const TITLE = "Our Team | DeSoto Foundation Leak Repair";
const DESCRIPTION =
  "Who inspects, tests and repairs DeSoto homes for DeSoto Foundation Leak Repair, and who writes and checks the homeowner guides on this site.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Our Team", path: PATH },
];

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: [
    "desoto foundation repair team",
    "foundation inspector desoto",
    "leak detection technician desoto",
    "foundation repair crew desoto tx",
  ],
});

/** WebPage about the site's business, listing the roles on a job. No Person nodes until real names exist. */
function teamPageSchema() {
  const url = absoluteUrl(PATH);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: "en-US",
    isPartOf: { "@id": absoluteUrl("/#website") },
    about: { "@id": absoluteUrl("/#organization") },
    mainEntity: {
      "@type": "ItemList",
      name: `Roles on a ${site.city} foundation job`,
      itemListElement: teamRoles.map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: r.name ?? r.title,
        description: r.text,
      })),
    },
  };
}

export default function Page() {
  return (
    <>
      <JsonLd data={[teamPageSchema(), breadcrumbSchema(crumbs)]} />
      <div className="container-site py-10 sm:py-14">
        <Breadcrumbs crumbs={crumbs} />
        <div className="mt-8 max-w-3xl space-y-5 text-lg leading-relaxed">
          <h1>The Team Behind DeSoto Foundation Leak Repair</h1>
          <p>
            These are the people you&apos;ll deal with on a typical {site.city} job, from the first inspection to the final elevation
            readings. The work booked through this site is carried out by{" "}
            <a href={site.parentCompany.url} target="_blank" rel="noopener" className="font-semibold text-primary underline">
              {site.parentCompany.legalName}
            </a>
            , a local foundation repair company based at {site.address.street} in {site.address.city}.
          </p>
          <p>
            Each role below covers one part of the job: measuring the slab, testing the plumbing, carrying out the repair, and
            keeping you updated in between.
          </p>
        </div>
      </div>

      <Section
        id="roles"
        title="Who does what on your job"
        intro="The scheduling office books your inspection and answers questions along the way. The foundation inspector does the walk-through, takes elevation readings, checks drainage and writes up the findings and repair plan. If there are signs of a leak, the leak detection technician pressure-tests the supply and drain lines. Once you approve the written estimate, the repair crew does the work, cleans up and records final elevations so any future movement can be measured."
        tone="surface"
      >
        <TeamRoleCards />
      </Section>

      <Section id="guides" title="Who writes our guides">
        <div data-reveal className="max-w-3xl space-y-5 text-lg leading-relaxed">
          <p>
            The homeowner guides on this site are written by this team
            {site.reviewer ? ` and reviewed by ${site.reviewer.name}, ${site.reviewer.role}` : ""}. They cover the problems we
            are asked about most in {site.city}: leaks under and around slabs, cracks that open after heavy rain, uneven floors,
            sticking doors, drainage and settlement.
          </p>
          <p>
            Every guide shows the date it was last updated and includes a short list of when it is time to call a professional.
            Read them in{" "}
            <Link href="/resources/" className="font-semibold text-primary underline">
              Resources
            </Link>
            , or start with the{" "}
            <Link href="/signs-of-foundation-leak/" className="font-semibold text-primary underline">
              signs of a foundation leak
            </Link>
            .
          </p>
        </div>
      </Section>

      <section aria-label="Next steps" className="border-t border-border bg-surface-alt py-12">
        <div className="container-site flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <p className="max-w-xl text-lg text-text">
            More about how we work is on the{" "}
            <Link href="/about/" className="font-semibold text-primary underline">
              About page
            </Link>
            . Ready for a visit? Call{" "}
            <a href={site.phoneHref} className="font-semibold text-primary underline">
              {site.phoneDisplay}
            </a>
            .
          </p>
          <ButtonLink href="/contact/" variant="primary">
            Request Foundation Inspection
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
