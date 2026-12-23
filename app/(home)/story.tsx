"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "motion/react";
import { Optional } from "@/components/optional";
import { Portrait } from "@/components/portrait";
import { RevealText } from "@/components/reveal-text";
import type { Chapter } from "@/lib/story";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Doodle = dynamic(() => import("./doodle"), { ssr: false });

export function Story({ chapters }: { chapters: Chapter[] }) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(true);
  const [drawn, setDrawn] = useState(false);
  const [ready, setReady] = useState(false);
  const still = useReducedMotion() ?? false;
  // The drawing stays put if the line cannot move, or should not move.
  const loose = drawn && ready && !still;

  useGSAP(
    () => {
      // Each drawing is complete when its chapter reaches the top, or the page cannot scroll further.
      let tops: number[] = [];
      const follow = (self: ScrollTrigger) => {
        const scroll = self.scroll();
        const next = tops.findIndex((top) => top > scroll);
        progress.current =
          next < 0
            ? tops.length - 1
            : Math.max(0, next - 1 + (scroll - tops[next - 1]) / (tops[next] - tops[next - 1]));
        // Scrolling on before the drawing is done brings it to life early.
        if (progress.current > 0.03) setDrawn(true);
      };
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: follow,
        onRefresh: (self) => {
          const sections = gsap.utils.toArray<HTMLElement>("section", root.current);
          tops = sections.map((section) => Math.min(section.offsetTop, self.end));
          follow(self);
        },
      });
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => setActive(self.isActive),
      });
    },
    { scope: root }
  );

  useEffect(() => {
    let current = true;
    const lines = frame.current?.getAnimations({ subtree: true }) ?? [];
    Promise.all(lines.map((line) => line.finished))
      .then(() => current && setDrawn(true))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, []);

  return (
    // Rubbing sideways with a finger erases, up and down still scrolls.
    <div ref={root} className="relative [touch-action:pan-y_pinch-zoom]">
      <div aria-hidden className="pointer-events-none absolute inset-0 md:left-[26%]">
        <div className="sticky top-(--header) h-[72svh]">
          {/* Taller than a chapter, because the first one fills the window. */}
          <div className="absolute inset-x-0 top-0 h-[calc(100svh-var(--header))]">
            <Optional>
              <Doodle
                progress={progress}
                frame={frame}
                root={root}
                loose={loose}
                active={active}
                still={still}
                onReady={() => setReady(true)}
              />
            </Optional>
          </div>
        </div>
      </div>

      {chapters.map((chapter, i) => (
        <section
          key={chapter.id}
          id={chapter.id}
          aria-labelledby={`chapter-${chapter.id}`}
          className={cn(
            "split relative -scroll-mt-6 border-b px-4 last:border-b-0",
            i === 0
              ? "min-h-[calc(100svh-var(--header))] max-md:grid-rows-[auto_1fr]"
              : "min-h-[72svh] max-md:content-start"
          )}
        >
          <div className="label pt-4 md:border-r md:pb-4">
            <p id={`chapter-${chapter.id}`}>{chapter.label}</p>
            {chapter.facts.map((fact) => (
              <p key={fact} className="text-quiet">
                {fact}
              </p>
            ))}
            {i === 0 && (
              <ol className="mt-4 text-quiet">
                {chapters.slice(1).map(({ id, label }, n) => (
                  <li key={id}>
                    <a href={`#${id}`} className="block py-0.5 transition-colors hover:text-ink">
                      {String(n + 1).padStart(2, "0")}. {label}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {i === 0 ? (
            // Beside the statement on wide screens, below it on tall ones.
            <div className="flex flex-col gap-4 pb-4 md:pl-4 md:pt-4 wide:flex-row">
              <h1 className="statement max-w-[19ch] wide:max-w-[12ch]">{chapter.statement}</h1>
              <div ref={frame} className="relative min-h-64 flex-1" onClick={() => setDrawn(true)}>
                <Portrait
                  className={cn(
                    "absolute inset-0 size-full transition-opacity delay-300 duration-300",
                    loose && "opacity-0"
                  )}
                />
              </div>
            </div>
          ) : (
            <div className="md:pl-4 md:pt-4">
              <RevealText className="max-w-[19ch]">{chapter.statement}</RevealText>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
