import { MathUtils } from "three";
import { cuba, gator, salesforce, type Emblem } from "@/lib/emblems";
import { portrait } from "@/lib/portrait";

/**
 * One long pen line, drawn as several pictures. Every picture has the same number of points,
 * so the line can move from one to the next without breaking.
 */

/** How wide every drawing is in lib/emblems.ts. */
export const WIDTH = 1500;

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

/** What a point does once its picture is drawn. The same numbers are in the shader. */
const PLAIN = 0;
const JAW = 4;
const SNOUT = 5;
const IRIS = 6;
const LIDS = 7;
const WORD = 10;

const { smoothstep } = MathUtils;

/** A line through x, y, x, y, … giving its height at any x. */
function heightAt(line: number[], x: number) {
  let i = 2;
  while (i + 2 < line.length && line[i] < x) i += 2;
  const t = Math.min(1, Math.max(0, (x - line[i - 2]) / (line[i] - line[i - 2])));
  return line[i - 1] + (line[i + 1] - line[i - 1]) * t;
}

/** Between the upper and the lower teeth. */
const BITE = [420, 632, 560, 636, 650, 652, 690, 645, 740, 632, 800, 592, 945, 588, 1000, 606, 1060, 612, 1160, 616, 1250, 602];
/** The gator's back, above which is only the badge behind it. */
const BACK = [560, 255, 700, 250, 790, 262, 1056, 322, 1066, 250, 1240, 250, 1400, 250];

/** How much each point of the gator moves with a jaw, fading out so the skin stretches. */
function gatorPart(x: number, y: number): [number, number] {
  if (Math.hypot((x - 550) / 54, (y - 402) / 42) < 1) return [IRIS, 0];
  if (x > 465 && x < 655 && y > (x > 585 ? 382 : 330) && y < 475) return [LIDS, 0];
  if (x > 1245 && y > 527) {
    // The far cheek stretches between the jaws. The badge behind it stays.
    const badge = x > 1308 || (y > 765 && x > 1295 - (y - 765) * 0.9);
    return badge ? [PLAIN, 0] : [JAW, smoothstep(y, 540, 690) * (1 - smoothstep(y, 800, 900))];
  }
  if (y > heightAt(BITE, x)) return [JAW, smoothstep(x, 420, 700) * (1 - smoothstep(y, 800, 915))];
  if (y > heightAt(BACK, x)) return [SNOUT, smoothstep(x, 680, 1100)];
  return [PLAIN, 0];
}

/** The way a hand would write the word, from the loop before the s to where the last e leaves the cloud. */
const HAND = [
  408, 614, 385, 632, 350, 637, 310, 625, 283, 595, 274, 560, 282, 520, 305, 495, 335, 470, 356, 450, 362, 430, 368, 410,
  374, 418, 367, 440, 380, 465, 387, 490, 380, 515, 362, 525, 342, 515, 345, 495, 370, 480, 392, 473, 420, 457, 440, 430,
  465, 418, 488, 424, 465, 418, 440, 430, 424, 470, 430, 505, 445, 518, 465, 508, 482, 480, 495, 440, 508, 418, 497, 460,
  494, 495, 505, 513, 525, 507, 548, 485, 580, 430, 610, 380, 620, 335, 608, 318, 590, 335, 565, 400, 550, 465, 553, 505,
  570, 520, 590, 515, 615, 495, 640, 478, 670, 455, 682, 430, 665, 413, 640, 425, 620, 465, 620, 500, 645, 518, 675, 508,
  705, 480, 730, 445, 738, 420, 745, 412, 735, 435, 750, 460, 762, 490, 755, 515, 735, 523, 715, 512, 725, 493, 750, 480,
  800, 458, 830, 435, 865, 395, 895, 350, 900, 320, 885, 312, 862, 335, 840, 385, 820, 440, 800, 510, 787, 580, 795, 612,
  815, 608, 830, 570, 833, 520, 820, 480, 850, 462, 885, 440, 905, 422, 880, 455, 878, 500, 905, 520, 935, 505, 951, 460,
  945, 425, 930, 415, 940, 445, 960, 460, 985, 445, 997, 420, 995, 400, 1003, 395, 1002, 425, 1025, 430, 1035, 440,
  1022, 480, 1008, 510, 1025, 518, 1045, 505, 1068, 480, 1080, 445, 1105, 420, 1130, 412, 1138, 432, 1130, 412, 1105, 420,
  1080, 455, 1074, 495, 1090, 518, 1120, 515, 1150, 497, 1180, 480, 1215, 455, 1228, 430, 1210, 412, 1185, 425, 1165, 465,
  1170, 500, 1190, 518, 1220, 517, 1260, 490, 1300, 465, 1342, 456,
];
const HANDS = HAND.length / 2 - 1;
const written = [0];
for (let i = 0; i < HANDS; i++) {
  written.push(written[i] + Math.hypot(HAND[i * 2 + 2] - HAND[i * 2], HAND[i * 2 + 3] - HAND[i * 2 + 1]));
}

/** When the pen gets to a point of the word. Everything else belongs to the cloud. */
function wordPart(x: number, y: number): [number, number] {
  // Loose near the letters, strict by the loop and the tail, where other lines pass close.
  let [near, at] = [x > 330 && x < 1240 && y < 620 ? 38 : 22, -1];
  if (x > 260 && x < 1344 && y > 295 && y < 650) {
    for (let i = 0; i < HANDS; i++) {
      const [ax, ay, bx, by] = [HAND[i * 2], HAND[i * 2 + 1], HAND[i * 2 + 2], HAND[i * 2 + 3]];
      const span = (bx - ax) ** 2 + (by - ay) ** 2;
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / span));
      const away = Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t);
      if (away < near) [near, at] = [away, written[i] + (written[i + 1] - written[i]) * t];
    }
  }
  return at < 0 ? [PLAIN, 0] : [WORD, at / written[HANDS]];
}

const BOAT = 9;
type Part = (x: number, y: number) => [number, number];

/** A drawing, one unit wide and centered. The third number is what the point does, plus which part of that it is. */
function trace({ height, strokes }: Emblem, count: number, part?: Part) {
  const line = new Float32Array(count * 4);
  let last: [number, number] = [PLAIN, 0];
  thread(
    strokes.map(([opacity, does, which, points]) => ({ points, width: 1, opacity, does, which })),
    count,
    (i, x, y, joined, stroke) => {
      const { does, which } = stroke as Stroke & { does: number; which: number };
      const [kind, share] = part && does === PLAIN ? part(x, y) : [does, which];
      // Where a moving part meets one that stays, the pen lifts instead of stretching the line.
      const pull = (p: [number, number]) => (p[0] === JAW ? p[1] : p[0] === SNOUT ? -p[1] : 0);
      if (i && Math.abs(pull([kind, share]) - pull(last)) > 0.2) line[i * 4 - 1] = 0;
      last = [kind, share];
      const [px, py] = does === BOAT ? [x, -y] : [x - WIDTH / 2, height / 2 - y];
      line.set([px / WIDTH, py / WIDTH, kind + Math.min(0.99, share), joined ? stroke.opacity : 0], i * 4);
    }
  );
  return line;
}

/** From the drawing's own units to the ones the line is in. */
export const spotOn = ({ height }: Emblem, x: number, y: number) => ({
  x: x / WIDTH - 0.5,
  y: (height / 2 - y) / WIDTH,
});

/** The pictures after the portrait, in order. */
export const emblems = [cuba, gator, salesforce];

/** Each picture is x, y, depth or part, and how dark the line is until the next point. */
export function createLine(count: number) {
  const { line, pen } = face(count);
  const parts = [undefined, gatorPart, wordPart];
  return { pen, pictures: [line, ...emblems.map((emblem, i) => trace(emblem, count, parts[i]))] };
}
