"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "About" },
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Blog" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const onContact = pathname.startsWith("/contact");

  return (
    <header className="sticky top-0 z-40 h-(--header) border-b paper">
      {/* Equal outer columns keep the links centered on the page, whatever sits beside them. */}
      <nav
        aria-label="Main"
        className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 text-[0.9375rem] font-semibold tracking-[-0.02em] md:text-xl"
      >
        <Link
          href="/"
          className="justify-self-start py-3 text-[1.0625rem] font-bold tracking-[-0.045em] md:text-2xl"
        >
          {siteConfig.name}
        </Link>
        <ul className="flex gap-3 md:gap-6">
          {navLinks.map(({ href, label }) => {
            const active =
              pathname === href ||
              (href !== "/" && pathname.startsWith(href)) ||
              (href === "/work" && pathname.startsWith("/projects"));
            return (
              <li key={href} className="relative">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block py-3 transition-colors hover:text-ink",
                    active ? "text-ink" : "text-quiet"
                  )}
                >
                  {label}
                </Link>
                {active && (
                  <motion.span
                    layoutId="nav-mark"
                    aria-hidden
                    transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                    className="absolute inset-x-0 bottom-2 h-0.5 bg-signal"
                  />
                )}
              </li>
            );
          })}
        </ul>
        <Link
          href="/contact"
          aria-current={onContact ? "page" : undefined}
          className="group relative justify-self-end py-3"
        >
          Contact
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-0 bottom-2 h-0.5 transition-colors group-hover:bg-signal",
              onContact ? "bg-signal" : "bg-ink"
            )}
          />
        </Link>
      </nav>
    </header>
  );
}
