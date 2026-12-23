/**
 * Turns the drawings in scripts/emblems into pen strokes (lib/emblems.ts), and marks the parts that move.
 *
 *   node scripts/trace-emblems.mjs [preview.png]
 */
import fs from "node:fs";
import sharp from "sharp";
import { follow, inOrder } from "./pen.mjs";

const SCALE = 2;
/** Every drawing is this wide in lib/emblems.ts. All positions below are in the same units. */
const WIDTH = 1500;

// What a stroke does. The same numbers are in app/(home)/doodle.tsx.
const PLAIN = 0;
const STAR = 1;
const WAVE = 2;
const BURST = 3;
const DASH = 8;
const BOAT = 9;

// `enter` and `leave` are the loose ends of the thread. Boxes are left, top, right, bottom.
const emblems = [
  {
    name: "cuba",
    enter: [52, 70],
    leave: [1492, 1112],
    // The first star lights up over Miami when the boat gets there.
    stars: [
      { at: [728, 178], r: 40, rays: 0 },
      { at: [800, 235], r: 18, rays: 8 },
      { at: [278, 395], r: 16, rays: 4 },
      { at: [321, 423], r: 21, rays: 0 },
      { at: [1186, 719], r: 28, rays: 8 },
    ],
    waves: [[125, 445, 335, 508], [70, 845, 325, 900], [410, 900, 778, 1035], [1165, 745, 1398, 812]],
    // Replaced by the boat's own route.
    drop: [[520, 335, 756, 566], [735, 250, 782, 310]],
    route: [[440, 582], [478, 522], [560, 486], [668, 443], [728, 378], [738, 318], [712, 268]],
  },
  {
    name: "gator",
    enter: [22, 10],
    leave: [1437, 1210],
    stars: [
      { at: [152, 328], r: 34, rays: 0 },
      { at: [846, 163], r: 36, rays: 4 },
      { at: [1318, 886], r: 58, rays: 0 },
      { at: [1386, 838], r: 26, rays: 8 },
      { at: [362, 1032], r: 50, rays: 8 },
    ],
    bursts: [
      [20, 410, 140, 695], [330, 135, 560, 250], [1366, 310, 1440, 455], [1366, 510, 1495, 725],
      [1325, 165, 1430, 268], [1208, 193, 1290, 242], [120, 940, 268, 1066], [595, 955, 1100, 1050],
    ],
  },
  {
    name: "salesforce",
    enter: [8, 46],
    leave: [1492, 796],
    stars: [
      { at: [653, 46], r: 30, rays: 0 },
      { at: [1133, 293], r: 48, rays: 0 },
      { at: [1443, 424], r: 22, rays: 0 },
    ],
  },
];

const length = (points) =>
  points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
const within = (points, [left, top, right, bottom]) =>
  points.every(([x, y]) => x >= left && x <= right && y >= top && y <= bottom);

/** A star with four curved points, or a ring of short rays. */
function star({ at: [x, y], r, rays }) {
  if (rays) {
    return Array.from({ length: rays }, (_, i) => {
      const a = (i / rays) * Math.PI * 2;
      const reach = i % 2 && rays > 4 ? 0.8 : 1;
      return [0.42, reach].map((d) => [x + Math.cos(a) * r * d, y + Math.sin(a) * r * d]);
    });
  }
  const tips = [[0, -1], [0.72, 0], [0, 1], [-0.72, 0], [0, -1]];
  const points = [];
  tips.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = tips[i];
    for (let k = i ? 1 : 0; k <= 8; k++) {
      const t = k / 8;
      const [p, q, s] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
      const pull = 0.14;
      points.push([x + r * (p * ax + q * (ax + bx) * pull + s * bx), y + r * (p * ay + q * (ay + by) * pull + s * by)]);
    }
  });
  return [points];
}

/** A smooth line through every point. */
function curve(points, steps = 24) {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const out = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      out.push([0, 1].map((n) =>
        0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)));
    }
  }
  return out;
}

/** Cuts a line into dashes, each marked with how far along the route it is. */
function dashes(route, count) {
  const total = length(route);
  const walk = (goal) => {
    for (let i = 1, passed = 0; i < route.length; i++) {
      const [a, b] = [route[i - 1], route[i]];
      const piece = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (passed + piece >= goal || i === route.length - 1) {
        const t = Math.min(1, (goal - passed) / piece);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
      passed += piece;
    }
  };
  return Array.from({ length: count }, (_, i) => ({
    points: [0, 0.3, 0.6].map((part) => walk(((i + part) / count) * total)),
    part: (i + 0.6) / count,
  }));
}

/** A folded paper boat, around its own middle. */
const boat = [
  [[-46, 2], [-28, 27], [28, 27], [46, 2], [0, 8], [-46, 2]],
  [[-24, 5], [0, -36], [24, 5]],
  [[0, -36], [0, 8]],
];

async function draw({ name, enter, leave, stars, waves = [], bursts = [], drop = [], route }) {
  const file = `scripts/emblems/${name}.webp`;
  const meta = await sharp(file).metadata();
  const [W, H] = [meta.width * SCALE, meta.height * SCALE];
  const grey = (blur) =>
    sharp(file).resize(W, H, { kernel: "cubic" }).greyscale().blur(blur).extractChannel(0).raw().toBuffer();
  // Ink is whatever is darker than the paper around it. Start from sure ink and follow it into fainter ink.
  const [near, paper] = await Promise.all([grey(1.4), grey(30)]);
  const depth = Float32Array.from(near, (v, i) => Math.max(0, paper[i] - v));
  const on = new Uint8Array(W * H);
  const stack = [];
  depth.forEach((d, i) => {
    if (d > 40) {
      on[i] = 1;
      stack.push(i);
    }
  });
  while (stack.length) {
    const i = stack.pop();
    for (const n of [i - 1, i + 1, i - W, i + W]) {
      if (n > 0 && n < on.length && !on[n] && depth[n] > 24) {
        on[n] = 1;
        stack.push(n);
      }
    }
  }
  on.forEach((_, i) => {
    const [x, y] = [i % W, Math.floor(i / W)];
    if (x < 2 || y < 2 || x > W - 3 || y > H - 3) on[i] = 0;
  });

  const traced = follow({ on, depth, W, H });
  const all = traced.flatMap((s) => s.points);
  const [left, top] = [0, 1].map((n) => Math.min(...all.map((p) => p[n])) - 10);
  const [right, bottom] = [0, 1].map((n) => Math.max(...all.map((p) => p[n])) + 10);
  const unit = WIDTH / (right - left);
  const strokes = traced
    .map((s) => ({ ...s, points: s.points.map(([x, y]) => [(x - left) * unit, (y - top) * unit]) }))
    .filter(({ points }) =>
      !drop.some((box) => within(points, box)) &&
      !stars.some(({ at, r }) => points.every((p) => Math.hypot(p[0] - at[0], p[1] - at[1]) < r * 1.5)));

  // Come in on one loose end of the thread and leave by the other.
  const take = (goal, start) => {
    const gap = (s) => Math.min(...[s.points[0], s.points.at(-1)].map((p) => Math.hypot(p[0] - goal[0], p[1] - goal[1])));
    const s = strokes.splice(strokes.indexOf(strokes.reduce((a, b) => (gap(a) < gap(b) ? a : b))), 1)[0];
    const first = Math.hypot(s.points[0][0] - goal[0], s.points[0][1] - goal[1]) <= gap(s);
    if (first !== start) s.points.reverse();
    return s;
  };
  const [first, last] = [take(enter, true), take(leave, false)];
  const marked = [first, ...inOrder(strokes)].map(({ points, ink }) => {
    const wave = waves.findIndex((box) => within(points, box));
    const burst = bursts.some((box) => within(points, box));
    return {
      points,
      // Light pencil stays lighter than the main line.
      ink: Math.min(1, Math.max(0.45, ink / 95)),
      does: wave >= 0 ? WAVE : burst ? BURST : PLAIN,
      part: wave >= 0 ? wave / 4 : 0,
    };
  });
  stars.forEach((s, i) => star(s).forEach((points) => marked.push({ points, ink: 1, does: STAR, part: i / 16 })));
  const path = route && curve(route);
  if (path) {
    dashes(path, 15).forEach((d) => marked.push({ ...d, ink: 0.85, does: DASH }));
    boat.forEach((points) => marked.push({ points, ink: 1, does: BOAT, part: 0 }));
  }
  marked.push({ points: last.points, ink: 1, does: PLAIN, part: 0 });
  return { height: Math.round((bottom - top) * unit), strokes: marked, stars: stars.map((s) => s.at), route: path };
}

const round = (points) => points.flatMap((p) => p.map(Math.round));
const drawn = await Promise.all(emblems.map(draw));
fs.writeFileSync(
  "lib/emblems.ts",
  `// Generated by scripts/trace-emblems.mjs. Do not edit by hand. The marks belong to their owners.
export interface Emblem {
  /** Every drawing is ${WIDTH} wide. */
  height: number;
  /** The middle of every star. */
  stars: number[][];
  /** How dark the stroke is, what it does, which part of that it is, and then x, y, x, y, … */
  strokes: [number, number, number, number[]][];
}
${emblems
  .map(({ name }, i) => {
    const { height, stars, strokes } = drawn[i];
    const rows = strokes.map((s) => [+s.ink.toFixed(2), s.does, +s.part.toFixed(3), round(s.points)]);
    return `\nexport const ${name}: Emblem = {\n  height: ${height},\n  stars: ${JSON.stringify(stars)},\n  strokes: ${JSON.stringify(rows)},\n};\n`;
  })
  .join("")}
/** The way from Cuba to Miami: x, y, x, y, … */
export const route = ${JSON.stringify(round(drawn[0].route))};
`
);
if (process.argv[2]) {
  const colors = { [STAR]: "#ff0", [WAVE]: "#4cf", [BURST]: "#f66", [DASH]: "#6f6", [BOAT]: "#f6f" };
  const tiles = await Promise.all(drawn.map(({ height, strokes }) =>
    sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="900" viewBox="0 0 ${WIDTH} ${height}"><rect width="100%" height="100%" fill="#17181a"/><g fill="none" stroke-width="3">${strokes.map((s) => `<polyline points="${round(s.points)}" stroke="${colors[s.does] ?? "#f1f2f3"}" opacity="${s.ink}"${s.does === BOAT ? ' transform="translate(712 268)"' : ""}/>`).join("")}</g></svg>`)).png().toBuffer()));
  await sharp({ create: { width: 1810, height: 1430, channels: 3, background: "#07f" } })
    .composite([{ input: tiles[0], left: 0, top: 0 }, { input: tiles[1], left: 910, top: 0 }, { input: tiles[2], left: 0, top: 760 }]).png().toFile(process.argv[2]);
}
console.log(emblems.map(({ name }, i) => `${name}: ${drawn[i].strokes.length} strokes, ${drawn[i].height} tall`).join("; "), `${Math.round(fs.statSync("lib/emblems.ts").size / 1024)} KB`);
