import { BuildingsIcon, StarIcon } from "@phosphor-icons/react/ssr";

// One height (24px), 3px corners; filled for the kind, outlined in the line colour for tools, in gold for Live.
export const chip = "inline-flex h-6 items-center gap-1 rounded-[3px] px-2 text-[12.5px] leading-none font-medium";

/** The labels beside a title: whose it is, up to three of its tools, and Live when it has a live site. */
export function Labels({ kind, own, stack, live }: { kind: string; own: boolean; stack: string[]; live: boolean }) {
  const Icon = own ? StarIcon : BuildingsIcon;
  return (
    <ul aria-label="Labels" className="flex flex-wrap gap-1.5">
      <li className={`${chip} bg-ink text-bg`}>
        <Icon weight="fill" className="size-3 shrink-0" aria-hidden />
        {kind}
      </li>
      {stack.slice(0, 3).map((tool) => (
        <li key={tool} className={`${chip} border border-line text-ink`}>
          {tool}
        </li>
      ))}
      {live && <li className={`${chip} border border-star text-star-ink`}>Live</li>}
    </ul>
  );
}
