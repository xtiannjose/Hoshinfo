"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

import { THEME_KEY, type ThemeChoice } from "@/components/theme";

const choices = [
  { value: "auto", label: "Auto" },
  { value: "day", label: "Day" },
  { value: "night", label: "Night" },
] as const;

/** The <head> script's palette pick (components/theme.ts), run again. */
const repick = () => (window as { hoshinfoTheme?: () => void }).hoshinfoTheme?.();

const listeners = new Set<() => void>();

function read(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "day" || saved === "night" ? saved : "auto";
  } catch {
    return "auto";
  }
}

function choose(choice: ThemeChoice) {
  try {
    if (choice === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // ponytail: with storage blocked a pinned choice lasts until the next minute's clock check; fine for private windows.
  }
  const apply = () => (choice === "auto" ? repick() : (document.documentElement.dataset.theme = choice));
  // Day and Night crossfade where the browser can (reduced motion: at once, see globals.css).
  if (document.startViewTransition) document.startViewTransition(apply);
  else apply();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Auto follows the visitor's clock; Day or Night pins one. Three small words; the chosen one is underlined in gold. */
export function ThemeSwitch() {
  const current = useSyncExternalStore(subscribe, read, () => "auto");
  // In development React's Strict Mode remount clears data-theme from <html>; put it back before paint.
  // A no-op in production.
  useLayoutEffect(() => {
    repick();
  }, []);

  return (
    <fieldset className="flex gap-3">
      <legend className="sr-only">Colours</legend>
      {choices.map(({ value, label }) => (
        <label
          key={value}
          title={label}
          className="cursor-pointer py-1 text-[13px] tracking-[0.04em] text-muted uppercase decoration-star decoration-2 underline-offset-[5px] transition-colors hover:text-ink has-checked:text-ink has-checked:underline has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-star-ink"
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={current === value}
            onChange={() => choose(value)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
