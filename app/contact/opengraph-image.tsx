import { renderOgImage } from "@/lib/og";
import { siteConfig } from "@/lib/site";

export const alt = `Contact | ${siteConfig.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage("Contact", "Open to new opportunities, collaborations, or just a friendly chat.");
}
