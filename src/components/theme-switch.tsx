"use client";

import { StarIcon, SunIcon, TimerIcon } from "@phosphor-icons/react";
import { useLayoutEffect, useSyncExternalStore } from "react";

import { THEME_KEY, type ThemeChoice } from "@/components/theme";

// Auto runs on the clock, hence the stopwatch.
const choices = [
  { value: "auto", label: "Auto (follows your clock)", Icon: TimerIcon },
  { value: "day", label: "Day", Icon: SunIcon },
  { value: "night", label: "Night", Icon: StarIcon },
] as const;

/** The <head> script's palette pick (components/theme.ts), run again. */
const repick = () => (window as { hoshinfoTheme?: () => void }).hoshinfoTheme?.();

/**
 * A choice made on this page that storage refused (blocked, or full): it wins over whatever storage holds, and the
 * <head> script's minute check reads it too, so they agree (DEV-2).
 */
const pinned = () => window as { hoshinfoPinned?: ThemeChoice };

const listeners = new Set<() => void>();

function read(): ThemeChoice {
  let saved: string | null = pinned().hoshinfoPinned ?? null;
  try {
    saved ??= localStorage.getItem(THEME_KEY);
  } catch {
    // Blocked, with nothing pinned: Auto.
  }
  return saved === "day" || saved === "night" ? saved : "auto";
}

function choose(choice: ThemeChoice) {
  try {
    if (choice === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
    // Saved: storage holds it, and a choice made in another tab counts again.
    pinned().hoshinfoPinned = undefined;
  } catch {
    // ponytail: a refused choice lasts for this page, kept on window, and a reload goes back to what storage holds or
    // the clock; fine for private windows and full storage.
    pinned().hoshinfoPinned = choice;
  }
  const apply = () => (choice === "auto" ? repick() : (document.documentElement.dataset.theme = choice));
  // Day and Night crossfade where the browser can (reduced motion: at once, see globals.css).
  if (document.startViewTransition) document.startViewTransition(apply);
  else apply();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  // A choice saved in another tab: the page turns at once, not at its next minute check, and the switch follows (DEV-2).
  const onStorage = () => {
    repick();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Auto follows the visitor's clock; Day or Night pins one. A pill of three icons, the chosen one filled;
 * in the header's Night band its tokens are Night's, so it reads the same in both themes.
 */
export function ThemeSwitch() {
  const current = useSyncExternalStore(subscribe, read, () => "auto");
  // In development React's Strict Mode remount clears data-theme from <html>; put it back before paint.
  // A no-op in production.
  useLayoutEffect(() => {
    repick();
  }, []);

  return (
    <fieldset className="inline-flex rounded-full border border-line p-0.5">
      <legend className="sr-only">Theme</legend>
      {choices.map(({ value, label, Icon }) => (
        <label
          key={value}
          title={label}
          // In Windows high contrast forced colours turn the chosen fill into the page's own, so there the chosen
          // option takes the system's Highlight colours instead, and its focus ring the system's text colour (audit UX-8).
          className="relative grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:text-ink has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-star-ink forced-colors:has-checked:bg-[color:Highlight] forced-colors:has-checked:[color:HighlightText] forced-colors:has-checked:forced-color-adjust-none forced-colors:has-checked:has-focus-visible:outline-[color:CanvasText]"
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={current === value}
            onChange={() => choose(value)}
            className="sr-only"
          />
          <Icon className="size-4" aria-hidden />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
