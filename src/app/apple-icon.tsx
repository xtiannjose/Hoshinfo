import { StarIcon } from "@phosphor-icons/react/ssr";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The Home Screen icon on iPhone and iPad: icon.tsx's star at Apple's 180 px, square to the edges, as iOS rounds the
// corners itself and fills transparent ones black (docs/specs/portfolio-ideas.md, idea 11).
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#141b2e" }}>
        <StarIcon weight="fill" size={112} color="#e8b74a" />
      </div>
    ),
    size,
  );
}
