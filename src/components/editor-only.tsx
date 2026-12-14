"use client";

import { type ReactNode, useSyncExternalStore } from "react";

// Keystatic's GitHub sign-in sets this cookie for the whole site (not httpOnly: the editor reads
// it in the browser). Only its presence is checked here, never its value.
const SIGNED_IN = "keystatic-gh-access-token=";

const canEdit = () => process.env.NODE_ENV === "development" || document.cookie.includes(SIGNED_IN);
// Cookies have no change event; the check runs again on every page load.
const subscribe = () => () => {};

/**
 * Shows its children only to someone signed in to the editor on this browser, and always in development, where the
 * editor needs no sign-in. The children come drawn by the server (edit-link.tsx), so no icon code ships (T-39).
 */
export function EditorOnly({ children }: { children: ReactNode }) {
  return useSyncExternalStore(subscribe, canEdit, () => false) ? children : null;
}
