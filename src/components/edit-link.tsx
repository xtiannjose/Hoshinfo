import { PencilSimpleIcon } from "@phosphor-icons/react/ssr";

import { EditorOnly } from "@/components/editor-only";

/**
 * A pencil that opens this content's form in the editor (/keystatic/<path>). Shown only to someone
 * signed in to the editor on this browser, and always in development, where the editor needs no
 * sign-in (editor-only.tsx). Visitors never see it; the pages stay static. A visitor who found the address would still
 * meet the editor's GitHub sign-in.
 */
export function EditLink({ path, label }: { path: string; label: string }) {
  return (
    <EditorOnly>
      <a
        href={`/keystatic/${path}`}
        aria-label={label}
        title={label}
        className="inline-grid size-8 shrink-0 place-items-center self-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-muted hover:text-ink"
      >
        <PencilSimpleIcon className="size-4" aria-hidden />
      </a>
    </EditorOnly>
  );
}
