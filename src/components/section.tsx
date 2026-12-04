import type { ReactNode } from "react";

import { EditLink } from "@/components/edit-link";

/**
 * A section of the home page or a case study: its label on the left and its content on the right, one column on a
 * phone. From 1280 px the label stays in view while its content scrolls past, so the left column is never empty (F-2).
 */
export function Section({
  id,
  label,
  line,
  edit,
  children,
}: {
  id: string;
  label: string;
  line?: string;
  /** The editor pencil beside the label, if the section has its own form. */
  edit?: { path: string; label: string };
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex flex-wrap gap-x-12 gap-y-6 border-t border-line py-[clamp(56px,6vw,96px)]"
    >
      <div className="flex flex-[1_1_260px] flex-col gap-1.5 xl:sticky xl:top-8 xl:self-start">
        <div className="flex items-center gap-3">
          <h2 id={`${id}-title`} className="text-[15px] font-semibold tracking-[0.06em] uppercase">
            {label}
          </h2>
          {edit && <EditLink {...edit} />}
        </div>
        {line && <p className="max-w-[24em] text-[15px] leading-relaxed text-muted">{line}</p>}
      </div>
      <div className="min-w-0 flex-[999_1_600px]">{children}</div>
    </section>
  );
}
