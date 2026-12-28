import type { ReactNode } from "react";
import Link from "next/link";
import { site } from "@/config/site";
import { teamRoles } from "@/data/trust";
import { Section } from "@/components/home/Section";
import { SiteImage } from "@/components/ui/SiteImage";
import { ClipboardIcon, PhoneIcon, SearchIcon, WrenchIcon } from "@/components/ui/Icons";

// One icon per teamRoles entry, in the same order (used when a member has no photo).
const icons: ReactNode[] = [<ClipboardIcon key="c" />, <SearchIcon key="s" />, <WrenchIcon key="w" />, <PhoneIcon key="p" className="h-6 w-6" />];

/**
 * Role cards for the /team/ page. Shows roles; names and photos appear only once they are added to
 * teamRoles in data/trust.ts.
 */
export function TeamRoleCards() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {teamRoles.map((r, i) => (
        <li key={r.title} data-reveal style={{ "--i": i } as React.CSSProperties} className="card-lift rounded-lg bg-surface p-6 text-center">
          {r.photo ? (
            <div className="mx-auto h-24 w-24 overflow-hidden rounded-full ring-4 ring-surface-alt">
              <SiteImage image={r.photo} sizes="96px" className="h-full object-cover" />
            </div>
          ) : (
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent-dark ring-4 ring-surface-alt">
              {icons[i]}
            </span>
          )}
          <h3 className="mt-4 text-lg">{r.name ?? r.title}</h3>
          {r.name && <p className="text-sm font-semibold text-accent-dark">{r.title}</p>}
          <p className="mt-2 text-muted">{r.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** About page team summary (#team). The full role descriptions live on /team/, so they aren't repeated here. */
export function TeamSection() {
  return (
    <Section id="team" eyebrow="Our team" title="The people who show up at your house">
      <div data-reveal className="max-w-3xl space-y-5 text-lg leading-relaxed">
        <p>
          A typical {site.city} job involves four roles, from the first inspection to the final elevation readings: a foundation inspector, a leak
          detection technician, the repair crew and the scheduling office.
          The same team writes our homeowner guides.
        </p>
        <p>
          <Link href="/team/" className="font-semibold text-primary underline">
            Our team
          </Link>{" "}
          <span className="text-muted">explains what each role does on your job and who writes the guides.</span>
        </p>
      </div>
    </Section>
  );
}
