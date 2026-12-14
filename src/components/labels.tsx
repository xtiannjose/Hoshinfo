// One height (24px), 3px corners; outlined in the line colour for tools, in gold for Live.
export const chip = "inline-flex h-6 items-center gap-1 rounded-[3px] px-2 text-label leading-none font-medium";

/**
 * The labels beside a title: up to three of its tools, and Live when it has a live site. With toolsOnly, the tools
 * alone: on the home page the card has its own Live site link (audit SLOP-4). No "Personal" chip: every case study is
 * the owner's own, so it told the reader nothing, and it spent the star, the site's one mark, on a label (unslop
 * audit, 2026-12-14).
 */
export function Labels({ stack, live = false, toolsOnly = false }: { stack: string[]; live?: boolean; toolsOnly?: boolean }) {
  return (
    <ul aria-label="Labels" className="flex flex-wrap gap-1.5">
      {stack.slice(0, 3).map((tool) => (
        <li key={tool} className={`${chip} border border-line text-ink`}>
          {tool}
        </li>
      ))}
      {live && !toolsOnly && <li className={`${chip} border border-star text-star-ink`}>Live</li>}
    </ul>
  );
}
