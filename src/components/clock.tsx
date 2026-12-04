"use client";

import { useSyncExternalStore } from "react";

// Prerendered pages may not read the clock (Cache Components), so the server renders nothing here and
// the browser fills it in after hydration.
// ponytail: one time zone, written here; read it from content, beside site.location, if the location ever changes.
const manila = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" });

// Ticks on the minute: first at the next minute boundary (Manila's offset is whole hours, so it is Manila's
// too), then every 60 s.
function subscribe(change: () => void) {
  let interval: ReturnType<typeof setInterval> | undefined;
  const timeout = setTimeout(() => {
    change();
    interval = setInterval(change, 60_000);
  }, 60_000 - (Date.now() % 60_000));
  return () => {
    clearTimeout(timeout);
    clearInterval(interval);
  };
}

const read = () => manila.format(new Date());

/** The time in Manila, where the owner works: in the header, and in the footer where the page ends. */
export function ManilaTime({ className = "" }: { className?: string }) {
  const text = useSyncExternalStore(subscribe, read, () => "");
  // min-h keeps the line's height before the time arrives, so nothing below it moves.
  return <p className={`min-h-[1lh] text-ink tabular-nums ${className}`}>{text}</p>;
}

const never = () => () => {};

/**
 * This year, for the copyright line. Filled in after hydration like the time above: the prerender may not
 * read the clock, and a year fixed at build time would go stale until the next deploy.
 */
export function Year() {
  return useSyncExternalStore(never, () => new Date().getFullYear(), () => null);
}
