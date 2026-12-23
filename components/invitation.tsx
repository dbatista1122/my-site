"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RevealText } from "@/components/reveal-text";

/** Closes every page with a way to reach me, except the page it leads to. */
export function Invitation() {
  const pathname = usePathname();
  if (pathname === "/contact") return null;

  return (
    <section key={pathname} aria-label="Contact" className="split border-t px-4">
      <p className="label pt-4 md:border-r md:pb-4">Contact</p>
      <div className="pb-24 md:pb-40 md:pl-4 md:pt-4">
        <RevealText className="max-w-[19ch]">
          Have a project in mind, or just want to say hi?
        </RevealText>
        <Link href="/contact" className="link statement mt-2 inline-block text-signal">
          Let’s connect
        </Link>
      </div>
    </section>
  );
}
