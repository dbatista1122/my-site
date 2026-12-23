"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface RevealTextProps {
  as?: "h1" | "h2" | "p";
  className?: string;
  children: string;
}

/** Large text that rises into place line by line, once, as it scrolls into view. */
export function RevealText({ as: Tag = "h2", className, children }: RevealTextProps) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        SplitText.create(ref.current, {
          type: "lines",
          mask: "lines",
          // Room for descenders inside the tight line masks.
          linesClass: "pb-[0.12em] -mb-[0.12em]",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.07,
              scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
            }),
        });
      });
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={cn("statement", className)}>
      {children}
    </Tag>
  );
}
