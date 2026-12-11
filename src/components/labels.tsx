import { StarIcon } from "@phosphor-icons/react/ssr";

// One height (24px), 3px corners; filled for the kind, outlined in the line colour for tools, in gold for Live.
export const chip = "inline-flex h-6 items-center gap-1 rounded-[3px] px-2 text-label leading-none font-medium";

/**
 * The labels beside a title: "Personal" with the star (the owner's own product), up to three of its tools, and Live
 * when it has a live site. With toolsOnly, the tools alone: on the home page the group's heading already says whose it
 * is, and the card has its own Live site link (audit SLOP-4). Only the owner's case studies show the kind now, so the
 * company chip with its building went with it.
 */
export function Labels({ stack, live = false, toolsOnly = false }: { stack: string[]; live?: boolean; toolsOnly?: boolean }) {
  return (
    <ul aria-label="Labels" className="flex flex-wrap gap-1.5">
      {!toolsOnly && (
        <li className={`${chip} bg-ink text-bg`}>
          <StarIcon weight="fill" className="size-3 shrink-0" aria-hidden />
          Personal
        </li>
      )}
      {stack.slice(0, 3).map((tool) => (
        <li key={tool} className={`${chip} border border-line text-ink`}>
          {tool}
        </li>
      ))}
      {live && !toolsOnly && <li className={`${chip} border border-star text-star-ink`}>Live</li>}
    </ul>
  );
}
