import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";

import { THEME_KEY, THEME_SCRIPT } from "./theme.ts";

type Page = { visibilityState?: string; startViewTransition?: (change: () => void) => void };

/**
 * Runs the head script in a fresh context at a given hour, with what localStorage holds (or throws),
 * and optionally the document's visibility and View Transitions support.
 * Returns the theme it set, and `at` to move the clock and fire the minute check.
 */
function run(hour: number, stored: string | null | Error = null, page: Page = {}) {
  let now = hour;
  class FakeDate extends Date {
    getHours() {
      return now;
    }
  }
  const dataset: { theme?: string } = {};
  const window: { hoshinfoPinned?: string } = {};
  let tick = () => {};
  vm.runInNewContext(THEME_SCRIPT, {
    Date: FakeDate,
    document: { documentElement: { dataset }, visibilityState: "visible", ...page },
    localStorage: {
      getItem: (key: string) => {
        if (stored instanceof Error) throw stored;
        return key === THEME_KEY ? stored : null;
      },
    },
    setInterval: (fn: () => void) => {
      tick = fn;
    },
    window,
  });
  return {
    window,
    theme: () => dataset.theme,
    at: (h: number) => {
      now = h;
      tick();
    },
  };
}

test("Day from 6:00 to 17:59 on the visitor's clock, Night otherwise", () => {
  assert.deepEqual(
    [0, 5, 6, 12, 17, 18, 23].map((h) => run(h).theme()),
    ["night", "night", "day", "day", "day", "night", "night"],
  );
});

test("a pinned choice wins over the clock", () => {
  assert.equal(run(12, "night").theme(), "night");
  assert.equal(run(23, "day").theme(), "day");
});

test("Auto, an unknown value or blocked storage falls back to the clock", () => {
  assert.equal(run(12, "auto").theme(), "day");
  assert.equal(run(20, "sepia").theme(), "night");
  assert.equal(run(20, new Error("storage blocked")).theme(), "night");
});

test("the minute check turns an open page at 18:00 and at 6:00", () => {
  const page = run(17);
  page.at(18);
  assert.equal(page.theme(), "night");
  page.at(6);
  assert.equal(page.theme(), "day");
});

test("the turn crossfades in a visible tab that supports it, and switches at once in a hidden one", () => {
  let crossfades = 0;
  const startViewTransition = (change: () => void) => {
    crossfades++;
    change();
  };
  const visible = run(17, null, { startViewTransition });
  visible.at(18);
  assert.equal(visible.theme(), "night");
  assert.equal(crossfades, 1);

  const hidden = run(17, null, { startViewTransition, visibilityState: "hidden" });
  hidden.at(18);
  assert.equal(hidden.theme(), "night");
  assert.equal(crossfades, 1);
});

test("the minute check leaves the page alone while the theme still holds", () => {
  let crossfades = 0;
  const page = run(12, null, { startViewTransition: () => crossfades++ });
  page.at(13);
  assert.equal(page.theme(), "day");
  assert.equal(crossfades, 0);
});

test("with storage blocked, a choice pinned on this page holds at the minute check", () => {
  // The switch keeps the pick on window when it cannot save it; the clock check must not undo it a minute later (DEV-2).
  const page = run(20, new Error("storage blocked"));
  page.window.hoshinfoPinned = "day";
  page.at(21);
  assert.equal(page.theme(), "day");
});

test("where storage reads but refuses writes (full), a choice pinned on this page wins over what it holds", () => {
  // getItem works and returns nothing, or an older choice; the pick the switch could not save must still hold.
  for (const stored of [null, "night"]) {
    const page = run(20, stored);
    page.window.hoshinfoPinned = "day";
    page.at(21);
    assert.equal(page.theme(), "day", `stored: ${stored}`);
  }
});
