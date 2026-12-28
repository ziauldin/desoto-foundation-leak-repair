import Link from "next/link";
import { isLivePath, linkLabel, linkSummary, resourcePaths, resourcesByPath } from "@/data/pages";
import { breadcrumbSchema } from "@/lib/schema";
import type { ResourceCategory } from "@/types/content";
import { imageForPath } from "@/data/images";
import { JsonLd } from "@/components/ui/JsonLd";
import { SiteImage } from "@/components/ui/SiteImage";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import type { PageRecord } from "@/types/content";

const categories: { id: ResourceCategory; title: string }[] = [
  { id: "problems", title: "Foundation problems" },
  { id: "cost", title: "Cost and pricing" },
  { id: "comparisons", title: "Comparisons" },
];

const FEATURED = "/signs-of-foundation-leak/";

// Tailwind needs literal class names, so the column count maps to a fixed class.
const gridCols: Record<number, string> = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

/** Magazine index: featured story, category columns and a tools rail. Used only by this hub. */
export function ResourcesMagazine({ page }: { page: PageRecord }) {
  // Hidden guides (isHidden in data/pages.ts) are never listed; empty categories are dropped entirely.
  const rest = resourcePaths.filter((p) => p !== FEATURED && isLivePath(p));
  const columns = categories
    .map((cat) => ({ ...cat, items: rest.filter((p) => resourcesByPath.get(p)?.category === cat.id) }))
    .filter((cat) => cat.items.length > 0);
  return (
    <>
      <JsonLd data={[breadcrumbSchema(page.breadcrumbs)]} />
      <header className="container-site pt-10 sm:pt-14">
        <Breadcrumbs crumbs={page.breadcrumbs} />
        <div className="mt-6 flex flex-col justify-between gap-4 border-b-2 border-primary-dark pb-6 md:flex-row md:items-end">
          <h1 className="text-[clamp(2.4rem,1.6rem+3vw,4rem)]!">{page.h1}</h1>
          <p className="max-w-sm text-muted">Plain-English guides to foundation leaks, cracks, drainage and repair choices on North Texas clay.</p>
        </div>
      </header>

      <section aria-label="Featured guide" className="container-site py-10">
        <Link href={FEATURED} data-reveal="scale" className="card-lift group grid overflow-hidden rounded-2xl bg-primary-dark text-white md:grid-cols-[1.2fr_1fr]">
          <div className="p-8 sm:p-10">
            <p className="font-display text-sm font-semibold uppercase tracking-widest text-accent">Start here</p>
            <h2 className="mt-3 text-white! group-hover:underline">{linkLabel(FEATURED)}</h2>
            <p className="mt-4 text-lg text-white/80">{linkSummary(FEATURED)}</p>
            <p className="mt-6 font-display font-semibold text-accent">Read the guide →</p>
          </div>
          <div className="bg-surface-alt">
            <SiteImage image={imageForPath(FEATURED)} sizes="(min-width: 768px) 45vw, 100vw" className="h-full object-cover" />
          </div>
        </Link>
      </section>

      <div className="container-site grid gap-12 pb-16 lg:grid-cols-[1fr_18rem]">
        <div className={`grid gap-10 ${gridCols[columns.length] ?? "md:grid-cols-3"}`}>
          {columns.map((cat) => (
            <section key={cat.id} data-reveal id={cat.id} aria-labelledby={`${cat.id}-h`} className="scroll-mt-28">
              <h2 id={`${cat.id}-h`} className="border-t-4 border-accent pt-3 text-xl!">
                {cat.title}
              </h2>
              <ul className="mt-4 space-y-5">
                {cat.items.map((p) => (
                  <li key={p}>
                    <Link href={p} className="font-display text-lg font-semibold leading-snug text-primary-dark hover:text-primary hover:underline">
                      {linkLabel(p)}
                    </Link>
                    <p className="mt-1 line-clamp-3 text-sm text-muted">{linkSummary(p)}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <aside aria-labelledby="tools-h" className="self-start rounded-lg bg-surface-alt p-6">
          <h2 id="tools-h" className="text-xl!">
            Request help
          </h2>
          <p className="mt-2 text-sm text-muted">Tell us what you&apos;re seeing and we&apos;ll set up a free inspection.</p>
          <Link href="/contact/" data-contact-popup className="mt-6 block rounded-md bg-primary px-4 py-3 text-center font-display font-semibold text-white hover:bg-primary-dark">
            Request an inspection
          </Link>
          <p className="mt-4 text-sm text-muted">
            Looking for a service or neighborhood instead? See the{" "}
            <Link href="/sitemap/" className="font-semibold text-primary underline">
              full site map
            </Link>
            .
          </p>
        </aside>
      </div>

      <section id="how-to-use" aria-labelledby="how-to-use-h" className="border-t border-border bg-surface py-14 sm:py-16">
        <div data-reveal className="container-site max-w-3xl space-y-5 text-lg leading-relaxed">
          <h2 id="how-to-use-h">How to use these guides</h2>
          <p>
            These guides are written for DeSoto homeowners who have noticed something and want to understand it before calling
            anyone. Each one explains what usually causes the problem on our expansive clay soil, what you can safely check
            yourself, and the point at which an inspection is worth paying for. If a gutter extension or a cosmetic patch is the
            honest answer, the guide says so.
          </p>
          <p>
            <strong className="text-primary-dark">Foundation problem guides</strong> start from what you can see or feel in the
            house: water standing next to the slab, cracks that open after heavy rain, floors that slope, doors that stick or stop
            latching, and signs of settlement. They help you tell normal seasonal movement from damage that keeps getting worse,
            and list what to photograph and measure so the next inspection has something to compare against.
          </p>
          <p>
            <strong className="text-primary-dark">Comparison guides</strong> are for decisions. One explains the difference
            between a slab leak and a foundation leak, who fixes each and why the two often show up together. Another covers when
            a foundation can be repaired and when replacement is on the table, and a third shows which cracks you can seal yourself
            and which need a professional.
          </p>
          <p>
            Not sure where to begin? Start with the signs of a foundation leak. Water is behind most foundation problems in
            DeSoto, and ruling a leak in or out first tells you which kind of repair you are actually looking at.
          </p>
        </div>
      </section>
    </>
  );
}
