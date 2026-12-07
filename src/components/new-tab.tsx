/** A link's props to open in a new tab; NewTabNote goes inside the link to say so (audit UX-9). */
export const newTab = { target: "_blank", rel: "noreferrer" } as const;

/** Words a screen reader says after the link's text: the arrow icon beside such links is hidden from it. */
export function NewTabNote() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}
