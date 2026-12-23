import { renderOgImage } from "@/lib/og";
import { siteConfig } from "@/lib/site";

export const alt = `Work | ${siteConfig.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage("Work", "Things I’ve designed and built.");
}
