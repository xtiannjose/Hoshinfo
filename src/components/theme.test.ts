import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";

import { THEME_KEY, THEME_SCRIPT } from "./theme.ts";

/**
 * Runs the head script in a fresh context at a given hour, with what localStorage holds (or throws).
 * Returns the theme it set, and `at` to move the clock and fire the minute check.
 */
function run(hour: number, stored: string | null | Error = null) {
  let now = hour;
  class FakeDate extends Date {
    getHours() {
      return now;
    }
  }
  const dataset: { theme?: string } = {};
  let tick = () => {};
  vm.runInNewContext(THEME_SCRIPT, {
    Date: FakeDate,
    document: { documentElement: { dataset }, visibilityState: "visible" },
    localStorage: {
      getItem: (key: string) => {
        if (stored instanceof Error) throw stored;
        return key === THEME_KEY ? stored : null;
      },
    },
    setInterval: (fn: () => void) => {
      tick = fn;
    },
    window: {},
  });
  return {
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
