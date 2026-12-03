"use client";

import { useSyncExternalStore } from "react";

// Prerendered pages may not read the clock (Cache Components), so the server renders nothing here and
// the browser fills it in after hydration.
const manila = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" });

function subscribe(change: () => void) {
  const timer = setInterval(change, 30_000);
  // The phase is the palette on screen, which the theme script and the switch set on <html>.
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => {
    clearInterval(timer);
    observer.disconnect();
  };
}

const read = () => `${manila.format(new Date())} · ${document.documentElement.dataset.theme === "night" ? "Night" : "Day"}`;

/** The time in Manila, where the owner works, and the phase (Day or Night) of the colours on screen. */
export function ManilaTime() {
  const text = useSyncExternalStore(subscribe, read, () => "");
  // min-h keeps the line's height before the time arrives, so nothing below it moves.
  return <p className="min-h-[1lh] text-ink tabular-nums">{text}</p>;
}

const never = () => () => {};

/**
 * This year, for the copyright line. Filled in after hydration like the time above: the prerender may not
 * read the clock, and a year fixed at build time would go stale until the next deploy.
 */
export function Year() {
  return useSyncExternalStore(never, () => new Date().getFullYear(), () => null);
}
