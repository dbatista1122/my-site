import { cuba, gator, salesforce, type Emblem } from "@/lib/emblems";
import { portrait } from "@/lib/portrait";

/**
 * One long pen line, drawn as several pictures. Every picture has the same number of points,
 * so the line can move from one to the next without breaking.
 */

/** A pen stroke: x, y, x, y, … */
interface Stroke {
  points: number[];
  width: number;
  opacity: number;
}

/** The portrait's paths hold only M, q and l, in whole numbers. */
function portraitStrokes(): Stroke[] {
  return portrait.strokes.map(({ d, width, opacity }) => {
    const points: number[] = [];
    let [x, y] = [0, 0];
    for (const [, command, numbers] of d.matchAll(/([Mql])([^Mql]*)/g)) {
      const n = (numbers.match(/-?\d+/g) ?? []).map(Number);
      if (command === "M") {
        [x, y] = n;
        points.push(x, y);
        continue;
      }
      const [cx, cy, ex, ey] = command === "q" ? n : [n[0] / 2, n[1] / 2, n[0], n[1]];
      const steps = Math.max(1, Math.ceil(Math.hypot(ex, ey) / 6));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        points.push(x + 2 * t * (1 - t) * cx + t * t * ex, y + 2 * t * (1 - t) * cy + t * t * ey);
      }
      x += ex;
      y += ey;
    }
    return { points, width, opacity };
  });
}

const lengthOf = ({ points }: Stroke) => {
  let length = 0;
  for (let i = 2; i < points.length; i += 2) {
    length += Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
  }
  return length;
};

/** Spreads the points over the strokes by length, always touching both ends of each stroke. */
function thread(
  strokes: Stroke[],
  count: number,
  visit: (i: number, x: number, y: number, joined: boolean, stroke: Stroke) => void
) {
  const lengths = strokes.map(lengthOf);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const spare = count - strokes.length * 2;
  let i = 0;
  let drawn = 0;
  strokes.forEach((stroke, s) => {
    const { points } = stroke;
    const before = Math.round((drawn / total) * spare);
    drawn += lengths[s];
    const share = Math.round((drawn / total) * spare) - before + 2;
    let at = 2;
    let passed = 0;
    for (let k = 0; k < share; k++) {
      const goal = (k / (share - 1)) * lengths[s];
      let piece = Math.hypot(points[at] - points[at - 2], points[at + 1] - points[at - 1]);
      while (passed + piece < goal && at + 2 < points.length) {
        passed += piece;
        at += 2;
        piece = Math.hypot(points[at] - points[at - 2], points[at + 1] - points[at - 1]);
      }
      const t = piece ? Math.min(1, (goal - passed) / piece) : 0;
      const x = points[at - 2] + (points[at] - points[at - 2]) * t;
      const y = points[at - 1] + (points[at + 1] - points[at - 1]) * t;
      visit(i++, x, y, k < share - 1, stroke);
    }
  });
}

/** The portrait, one unit tall and centered. `pen` holds each point's line width and opacity. */
function face(count: number) {
  const [left, top, width, height] = portrait.viewBox.split(" ").map(Number);
  const line = new Float32Array(count * 4);
  const pen = new Float32Array(count * 2);
  thread(portraitStrokes(), count, (i, px, py, joined, stroke) => {
    const x = (px - left - width / 2) / height;
    const y = 0.5 - (py - top) / height;
    // Rounded like a head, so it has depth when it turns.
    const dome = Math.sqrt(Math.max(0, 1 - (x / 0.26) ** 2 - ((y - 0.12) / 0.42) ** 2));
    const nose = 0.05 * Math.exp(-(((x + 0.02) / 0.03) ** 2) - ((y - 0.02) / 0.05) ** 2);
    line.set([x, y, dome * 0.16 + nose, Number(joined)], i * 4);
    pen.set([stroke.width / height, stroke.opacity], i * 2);
  });
  return { line, pen };
}

function trace({ width, height, strokes }: Emblem, count: number) {
  const unit = Math.min(4.2 / width, 2.6 / height);
  const line = new Float32Array(count * 4);
  thread(
    strokes.map((points) => ({ points, width: 1, opacity: 1 })),
    count,
    (i, x, y, joined) => {
      line.set([(x - width / 2) * unit, (height / 2 - y) * unit, 0, Number(joined)], i * 4);
    }
  );
  return line;
}

/** Each picture is x, y, z and whether the pen stays down until the next point. */
export function createLine(count: number) {
  const { line, pen } = face(count);
  return { pen, pictures: [line, trace(cuba, count), trace(gator, count), trace(salesforce, count)] };
}
