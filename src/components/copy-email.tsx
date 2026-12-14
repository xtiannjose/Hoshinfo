"use client";

import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";

const never = () => () => {};
// Usable only once the page runs JavaScript, and only where the browser offers a clipboard (not over plain http), so no
// visitor meets a button that does nothing. Until then the row is drawn invisible, out of the tab order and hidden from
// screen readers, so the footer does not move when it appears.
const canCopy = () => Boolean(navigator.clipboard?.writeText);

/**
 * A Copy button under the footer's email, for a visitor with no mail app to open the mailto: link
 * (docs/specs/last-portfolio-ideas.md, idea 14). What happened shows beside it for two seconds, and a screen reader
 * hears it from the same status line. Its icon comes drawn by the server (site-footer.tsx), so no icon code ships (T-39).
 */
export function CopyEmail({ email, icon, className = "" }: { email: string; icon: ReactNode; className?: string }) {
  const shown = useSyncExternalStore(never, canCopy, () => false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  const copy = () => {
    // Cleared first, so a second copy within two seconds shows and announces its own message, with its own two seconds.
    setMessage("");
    navigator.clipboard.writeText(email).then(
      () => setMessage("Copied"),
      () => setMessage("Could not copy"),
    );
  };
  // Status first, so beside the right-aligned address (from 508 px of footer) the button ends where it ends; reversed
  // when the column is left-aligned, as on a phone.
  return (
    <div className={`flex flex-row-reverse items-center gap-3 @min-[508px]:flex-row ${shown ? "" : "invisible"} ${className}`}>
      <p role="status" className="text-small text-muted">
        {message}
      </p>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-6 items-center gap-1.5 py-0.5 text-small font-medium transition-colors hover:text-star-ink"
      >
        {icon}
        Copy<span className="sr-only"> email address</span>
      </button>
    </div>
  );
}
