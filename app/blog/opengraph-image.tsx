import { renderOgImage } from "@/lib/og";
import { siteConfig } from "@/lib/site";

export const alt = `Blog | ${siteConfig.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage("Blog", "Thoughts on software, product development, and the occasional tangent.");
}
