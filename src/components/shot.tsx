import Image, { getImageProps } from "next/image";

import type { Shot as ShotData } from "@/content";

/**
 * A screenshot at its own size. Without a className it is framed (full width, 12px corners, a border and
 * a shadow), as on the case studies; a className replaces that look, as on the home page's covers.
 */
export function Shot({
  shot,
  sizes,
  preload = false,
  className = "w-full rounded-xl border border-line shadow-[0_12px_40px_-16px_rgb(24_24_27/0.25)]",
}: {
  shot: ShotData;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  const [width, height] = shot.size;
  return (
    <Image
      src={shot.src}
      alt={shot.alt}
      width={width}
      height={height}
      sizes={sizes}
      preload={preload}
      className={`h-auto bg-surface ${className}`}
    />
  );
}

/** A phone screen over the bottom-right corner of a desktop one; the parent must be positioned. */
export function PhoneInset({ shot, sizes, className = "" }: { shot: ShotData; sizes: string; className?: string }) {
  return (
    <Shot
      shot={shot}
      sizes={sizes}
      className={`pointer-events-none absolute right-[6%] bottom-[7%] w-[16%] rounded-[14px] border-3 border-rim shadow-[0_18px_40px_var(--shadow)] ${className}`}
    />
  );
}

/**
 * A desktop screen that gives way to its phone screen below 640 px, where the desktop one shrinks past
 * reading (F-2). A <picture>, so the browser fetches only the one it shows: next/image's art direction
 * (node_modules/next/dist/docs/app/api-reference/components/image.md, "Art direction", line 1346). The alt is
 * the desktop shot's, since both show the same page.
 */
export function PhoneFirst({
  shot,
  phone,
  sizes,
  phoneSizes,
  className,
  priority = false,
}: {
  shot: ShotData;
  phone: ShotData;
  sizes: string;
  phoneSizes: string;
  className: string;
  /** The page's largest paint: fetched at once and first. getImageProps has no preload, as a <picture>'s source
      depends on the width, so it is eager with a high fetch priority instead. */
  priority?: boolean;
}) {
  const first = priority ? ({ loading: "eager", fetchPriority: "high" } as const) : {};
  const { props: desktop } = getImageProps({ src: shot.src, alt: shot.alt, width: shot.size[0], height: shot.size[1], sizes, ...first });
  const { props: small } = getImageProps({ src: phone.src, alt: shot.alt, width: phone.size[0], height: phone.size[1], sizes: phoneSizes, ...first });
  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={desktop.srcSet} sizes={desktop.sizes} width={desktop.width} height={desktop.height} />
      {/* The alt comes in with the spread props, which the rule cannot see. */}
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...small} className={`h-auto bg-surface ${className}`} />
    </picture>
  );
}
