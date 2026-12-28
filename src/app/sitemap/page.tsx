import Link from "next/link";
import { isLivePath, linkLabel, livePages, locationPaths, resourcePaths, servicePaths } from "@/data/pages";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

// Human-readable site map. Separate from /sitemap.xml (app/sitemap.ts). Built from the same live-page list,
// so hidden pages (isHidden in data/pages.ts) never appear.
const PATH = "/sitemap/";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Site Map", path: PATH },
];

// Kept at 140 characters or fewer so it fits a desktop snippet (~985px).
export const metadata = buildMetadata({
  title: "Site Map | DeSoto Foundation Leak Repair",
  description: "Every page in one list: foundation and slab leak services, DeSoto neighborhoods and ZIP codes, homeowner guides and company pages.",
  path: PATH,
  keywords: ["desoto foundation leak repair site map", "desoto foundation repair pages", "desoto foundation guides list"],
});

const live = (paths: string[]) => paths.filter(isLivePath);
const basicPaths = livePages.filter((p) => p.pageType === "basic").map((p) => p.path);
const companyPaths = basicPaths.filter((p) => !["/service-area/", "/resources/"].includes(p));

const groups = [
  {
    id: "services",
    title: "Services",
    paths: live(servicePaths),
    about:
      "Each service page explains one kind of repair: what the problem looks like, how it is inspected, which repair methods are used and what affects the price. Start here if you already know something is wrong, such as water coming up through a slab, a crack that keeps widening or a high water bill with no visible leak, and want to know what the repair involves before you book.",
  },
  {
    id: "service-area",
    title: "Service area",
    paths: live(["/service-area/", ...locationPaths]),
    about:
      "These pages cover the parts of DeSoto we work in: both ZIP codes, the main neighborhoods and each side of the city. Each describes the soil, the age and type of the homes and the drainage issues common there. They help if you want to know whether a problem is typical for your street, or you are buying a home in that area.",
  },
  {
    id: "guides",
    title: "Guides",
    paths: live(["/resources/", ...resourcePaths]),
    about:
      "Guides answer the questions homeowners ask before calling anyone: the warning signs of a foundation leak, why cracks appear after heavy rain, and what uneven floors and sticking doors mean. The comparison guides weigh slab leaks against foundation leaks, repair against replacement, and DIY crack repair against hiring a professional. Read these first if you are not yet sure you have a problem.",
  },
  {
    id: "company",
    title: "Company",
    paths: live(["/", "/about/", "/team/", ...companyPaths.filter((p) => p !== "/about/")]),
    about:
      "Company pages explain who we are and how to reach us: the About page, our team, the contact page with the inspection request form, and the privacy policy and terms that apply when you send a request. Read them to see who will come to your house and how your details are handled.",
  },
];

const label = (p: string) => (p === "/" ? "Home" : linkLabel(p));

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <div className="container-site py-10 sm:py-14">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mt-6">Site Map</h1>
        <div className="mt-4 max-w-2xl space-y-3 text-lg text-muted">
          <p>Every page on the site, grouped by topic. Looking for something specific? Start with the services or call us.</p>
          <p>
            Each group below starts with a short note on what its pages cover and who they help most, so you can go straight to
            the right one. Everything on this site is about DeSoto, TX only.
          </p>
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {groups.map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-28">
              <h2 id={`${g.id}-h`} className="border-t-4 border-accent pt-3 text-xl!">
                {g.title} <span className="font-normal text-muted">({g.paths.length})</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{g.about}</p>
              <ul className="mt-4 space-y-2">
                {g.paths.map((p) => (
                  <li key={p}>
                    <Link href={p} className="text-primary hover:underline">
                      {label(p)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
