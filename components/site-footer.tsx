import { Invitation } from "@/components/invitation";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer>
      <Invitation />
      <div className="label flex items-center justify-between gap-4 border-t px-4 py-6">
        <p className="text-quiet">
          © {new Date().getFullYear()} {siteConfig.name}
        </p>
        <ThemeToggle />
      </div>
    </footer>
  );
}
