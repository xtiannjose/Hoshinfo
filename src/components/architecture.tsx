import type { Tier } from "@/content";

/**
 * A case study's "How it fits together", written for readers who do not program: numbered tiers from top to bottom
 * (who uses it, the website, what it relies on). Flat, as the rest of the site: each tier a row under a hairline, its
 * label on the left as in a Section, its parts as plain text with their tools in the site's chips; the project's own
 * tier has the gold rule (audit UX-13, which found the card-in-card panels the editorial redesign left behind).
 */
export function Architecture({ tiers }: { tiers: Tier[] }) {
  return (
    <ol className="mt-8 max-w-5xl">
      {tiers.map((tier, i) => (
        <li key={tier.label}>
          <section
            aria-label={tier.label}
            className={`flex flex-wrap gap-x-8 gap-y-4 py-6 ${tier.highlight ? "border-t-2 border-star" : "border-t border-line"}`}
          >
            <h3 className="flex flex-[1_1_10rem] items-baseline gap-2 text-small font-medium">
              <span aria-hidden className="text-label tabular-nums text-muted">
                {i + 1}
              </span>
              {tier.label}
            </h3>
            {/* Two across from 640 px, as the column beside the label holds two at a reading width; a tier with one
                part gives it the whole row. */}
            <ul className="grid flex-[999_1_24rem] gap-x-8 gap-y-5 sm:grid-cols-2">
              {tier.nodes.map((node) => (
                <li key={node.name} className="only:col-span-full">
                  <p className="font-medium">{node.name}</p>
                  {node.detail && <p className="mt-1 text-small text-muted">{node.detail}</p>}
                  {/* The site's chip (labels.tsx), but at least 24 px tall rather than exactly, as a tool line set in the
                      editor can wrap in its column. */}
                  {node.tech && (
                    <p className="mt-3 inline-flex min-h-6 items-center rounded-[3px] border border-line px-2 py-1 text-label leading-none font-medium text-ink tabular-nums">
                      <span className="sr-only">Built with </span>
                      {node.tech}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </li>
      ))}
    </ol>
  );
}
