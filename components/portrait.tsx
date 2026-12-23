import type { CSSProperties } from "react";
import { portrait } from "@/lib/portrait";
import { cn } from "@/lib/utils";

/** Seconds from the first line to the last. */
const DRAWING_TIME = 5;

/** One pen: each line starts as the one before it ends, and short marks are quick flicks. */
const strokes = (() => {
  const last = portrait.strokes.length - 1;
  // The line in and the line out take their time.
  const efforts = portrait.strokes.map(
    ({ length }, index) => length ** 0.8 * (index === 0 || index === last ? 5 : 1)
  );
  const total = efforts.reduce((sum, effort) => sum + effort, 0);
  let clock = 0.2;
  return portrait.strokes.map(({ d, length, width, opacity }, index) => {
    const duration = (efforts[index] / total) * DRAWING_TIME;
    const delay = clock;
    clock += duration;
    return {
      d,
      opacity,
      style: {
        "--length": length,
        "--delay": `${delay.toFixed(3)}s`,
        "--duration": `${duration.toFixed(3)}s`,
        strokeWidth: `calc(${width} * var(--nib))`,
      } as CSSProperties,
    };
  });
})();

interface PortraitProps {
  className?: string;
  style?: CSSProperties;
}

/** My face as a line drawing, in the color of the text around it. */
export function Portrait({ className, style }: PortraitProps) {
  return (
    <svg
      role="img"
      aria-label="Line drawing of me, wearing round glasses"
      viewBox={portrait.viewBox}
      // Smaller drawings get a heavier nib, so the lines hold up on phones.
      className={cn("h-auto [--nib:1.7] md:[--nib:1.15]", className)}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {strokes.map((stroke) => (
        <path key={stroke.d} d={stroke.d} opacity={stroke.opacity} className="pen" style={stroke.style} />
      ))}
    </svg>
  );
}
