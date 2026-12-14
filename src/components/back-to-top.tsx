"use client";

import { type ReactNode, useEffect, useState } from "react";

/**
 * A round button at the bottom right that leads back to the top, shown once the site header has scrolled out
 * of view (an IntersectionObserver, never a scroll listener). It is a plain link to #top, which scrolls to the
 * top of any page without an element of that name (HTML's scroll-to-fragment rules), so it needs no script to
 * work. While hidden, visibility: hidden keeps it out of the tab order and away from screen readers; the fade
 * is off for reduced motion. Its icon comes drawn by the server (site-chrome.tsx), so no icon code ships (T-39).
 */
export function BackToTop({ icon }: { icon: ReactNode }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const header = document.querySelector("body > header");
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting));
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <a
      href="#top"
      aria-label="Back to top"
      title="Back to top"
      className={`fixed right-4 bottom-4 z-20 grid size-11 place-items-center rounded-full border border-line bg-ink text-bg shadow-[0_8px_24px_var(--shadow)] transition-[opacity,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:right-6 sm:bottom-6 ${
        shown ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      {icon}
    </a>
  );
}
