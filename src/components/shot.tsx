import Image from "next/image";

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
