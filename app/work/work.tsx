"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { siteConfig } from "@/lib/site";
import type { Project } from "@/types";
import { Cover } from "./cover";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** One tall column of framed pictures. The one in focus grows and shows its name. */
export function Work({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const still = useReducedMotion() ?? false;
  const project = projects[current];

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-cover]", root.current).map((cover) => ({
        cover,
        slot: cover.parentElement as HTMLElement,
      }));

      const arrange = () => {
        if (!root.current) return;
        // The focus travels from the first picture to the last as the column scrolls past,
        // so both get their turn without empty space around them.
        const frame = root.current.getBoundingClientRect();
        const end = Math.max(1, frame.height - window.innerHeight);
        const scroll = Math.min(end, Math.max(0, -frame.top));
        const centers = items.map(({ slot }) => {
          const box = slot.getBoundingClientRect();
          return box.top + box.height / 2 - frame.top;
        });
        const last = centers[centers.length - 1];
        const focus = centers[0] + (last - centers[0]) * (scroll / end);
        root.current.style.setProperty("--focus", `${focus - scroll}px`);
        const away = centers.map((center, i) => Math.abs(center - focus) / items[i].slot.offsetHeight);
        const nearest = away.indexOf(Math.min(...away));
        setCurrent(nearest);
        items.forEach(({ cover }, i) => {
          cover.style.transform = `scale(${still ? 0.95 : 1 - Math.min(1, away[i]) * 0.1})`;
        });
      };

      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: arrange,
        onRefresh: arrange,
      });
      // Covers pass behind the site header, but text further down the page should not.
      const page = document.documentElement;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `bottom ${document.querySelector("header")?.offsetHeight ?? 0}`,
        onToggle: (self) => page.toggleAttribute("data-covers", self.isActive),
        onRefresh: (self) => page.toggleAttribute("data-covers", self.isActive),
      });
      return () => page.removeAttribute("data-covers");
    },
    { scope: root, dependencies: [still], revertOnUpdate: true }
  );

  return (
    <section
      ref={root}
      aria-label="Projects"
      className="relative isolate -mt-(--header) overflow-x-clip paper [--cover:min(78vw,62svh)] [--slot:calc(var(--cover)*0.95+1.75rem)] [--focus:calc(var(--header)+1.5rem+var(--slot)/2)] md:[--cover:min(47.5vw,64svh)]"
    >
      <ol className="pb-36 pt-[calc(var(--header)+1.5rem)] md:pb-10">
        {projects.map((item) => (
          <li key={item.slug} className="grid h-(--slot) place-items-center">
            <div data-cover className="size-(--cover)">
              <Link href={`/projects/${item.slug}`} className="relative block size-full">
                <h2 className="sr-only">{item.title}</h2>
                <Cover project={item} />
              </Link>
            </div>
          </li>
        ))}
      </ol>

      {/* Names the cover in focus: beside it on large screens, in a bar below it on phones. */}
      <div className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 flex h-svh flex-col justify-end font-semibold tracking-[-0.02em] md:text-white md:mix-blend-difference">
          <div
            aria-hidden
            className="flex items-center justify-between gap-4 border-t paper px-4 pt-2 md:absolute md:inset-x-0 md:top-(--focus) md:-translate-y-1/2 md:border-0 md:[background:none] md:pt-0"
          >
            <span className="grid overflow-hidden py-1">
              <AnimatePresence initial={false}>
                <motion.span
                  key={project.slug}
                  initial={{ y: "120%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "-120%" }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="[grid-area:1/1]"
                >
                  {project.title}
                </motion.span>
              </AnimatePresence>
            </span>
            <Link
              href={`/projects/${project.slug}`}
              tabIndex={-1}
              className="pointer-events-auto border-b py-1 [border-color:currentColor]"
            >
              View project
            </Link>
          </div>
          <h1 className="text-pretty paper px-4 pb-4 pt-1 leading-snug text-quiet md:max-w-[calc((100vw-var(--cover))/2)] md:[background:none] md:text-white">
            {siteConfig.description}
          </h1>
        </div>
      </div>
    </section>
  );
}
