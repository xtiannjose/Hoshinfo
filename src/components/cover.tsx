import { LockSimpleIcon } from "@phosphor-icons/react/ssr";

import { PhoneFirst, PhoneInset, Shot } from "@/components/shot";
import type { Shot as ShotData, Tint } from "@/content";

/**
 * A 16:10 tinted backdrop with the desktop screen inset and, when there is one, the phone screen over its corner.
 * Below 640 px a cover with a phone screen shows that screen alone on a square backdrop, its top half in view,
 * since the desktop one would shrink past reading (F-2). `cover-shot` dims and edges the screens in Night
 * (globals.css).
 */
export function Cover({
  shot,
  tint,
  // From 956 px a Section puts its content beside its label (section.tsx), so the column narrows there (audit DEV-3).
  sizes = "(min-width: 1408px) 850px, (min-width: 956px) 60vw, 80vw",
  insetSizes = "(min-width: 1408px) 170px, (min-width: 956px) 12vw, 16vw",
  priority = false,
}: {
  shot?: ShotData;
  tint: Tint;
  /** The desktop screen's sizes; the default fits the home page's column. */
  sizes?: string;
  /** The phone screen's sizes in the corner, from 640 px; the default fits the home page's column (audit DEV-3). */
  insetSizes?: string;
  /** The page's largest paint, as at the top of a case study: fetched at once and first. */
  priority?: boolean;
}) {
  // Five backdrops per theme, --tint-<name> in globals.css; each project picks its own (F-3).
  const desktopSizes = sizes;
  const screen = "cover-shot absolute shadow-[0_24px_60px_var(--shadow)]";
  return (
    <div
      className={`relative overflow-hidden rounded-[6px] ${shot?.phone ? "aspect-square sm:aspect-[16/10]" : "aspect-[16/10]"}`}
      style={{ background: `var(--tint-${tint})` }}
    >
      {shot?.phone ? (
        <>
          <PhoneFirst
            shot={shot}
            phone={shot.phone}
            sizes={desktopSizes}
            phoneSizes="56vw"
            priority={priority}
            className={`${screen} top-[8%] left-1/2 w-[56%] -translate-x-1/2 rounded-[14px] border-3 border-rim sm:top-[9%] sm:left-[6%] sm:w-[74%] sm:translate-x-0 sm:rounded-[6px] sm:border-0`}
          />
          <PhoneInset shot={shot.phone} sizes={insetSizes} className="cover-shot max-sm:hidden" />
        </>
      ) : shot ? (
        <Shot shot={shot} sizes={desktopSizes} preload={priority} className={`${screen} top-[9%] left-[9%] w-[82%] rounded-[6px]`} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <LockSimpleIcon className="size-6" aria-hidden />
          <p className="max-w-[36ch] text-small">Screens from this one stay with the company</p>
        </div>
      )}
    </div>
  );
}
