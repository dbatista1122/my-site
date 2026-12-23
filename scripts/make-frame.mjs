/**
 * Carves the gilded frame around the projects (app/work/frame.webp).
 * Everything is built as a height map out of small domes, then lit as cast gold in a dim room.
 *
 *   node scripts/make-frame.mjs
 *
 * Distances run from 0 at the middle of the frame to 1 at its edge.
 * `a` is measured toward the nearest side, `b` along it, and the four sides mirror each other.
 */
import fs from "node:fs";
import sharp from "sharp";

const OUT = 1200;
const H = OUT; // one quarter, at twice the final size
const WINDOW = 0.75;
const { PI, sin, cos, sqrt, hypot, exp, pow, abs, max, min, floor, ceil } = Math;
const clamp = (v) => min(1, max(0, v));
const smooth = (from, to, v) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

const side = new Float32Array(H * H); // x along the side, y toward it

/** Presses a dome into the map. */
function dome(b, a, r, base, lift = 1) {
  for (const mirror of b < r * 2 ? [b, -b] : [b]) {
    const [cx, cy, R] = [mirror * H, a * H, r * H];
    for (let y = max(0, floor(cy - R)); y <= min(H - 1, ceil(cy + R)); y++) {
      for (let x = max(0, floor(cx - R)); x <= min(H - 1, ceil(cx + R)); x++) {
        const d = ((x - cx) ** 2 + (y - cy) ** 2) / (R * R);
        if (d >= 1) continue;
        const z = base + lift * r * sqrt(1 - d);
        if (z > side[y * H + x]) side[y * H + x] = z;
      }
    }
  }
}

/** A carved line. at(t) gives [b, a], thickness(t) its radius. */
function carve(at, thickness, base, lift = 1, steps = 160) {
  for (let i = 0; i <= steps; i++) {
    const r = thickness(i / steps);
    if (r > 0.0012) dome(...at(i / steps), r, base, lift);
  }
}

/** A leaf blade that grows from a point, bends, and ends in a tip. */
function blade(b, a, angle, length, width, bend, base) {
  const point = (t) => {
    let [x, y] = [b, a];
    const n = 24;
    for (let i = 0; i < n * t; i++) {
      const turn = angle + bend * (i / n);
      x += (sin(turn) * length) / n;
      y += (cos(turn) * length) / n;
    }
    return [x, y];
  };
  carve(point, (t) => width * pow(sin(PI * min(1, 0.12 + t * 0.88)), 0.8) * (1 - 0.35 * t), base, 1.1, 170);
}

/** A spiral that rolls up into a round eye. */
function volute(b, a, size, start, turns, direction, base) {
  carve(
    (t) => {
      const r = size * pow(1 - t, 0.9) + size * 0.1;
      const angle = start + direction * turns * 2 * PI * t;
      return [b + r * cos(angle), a + r * sin(angle)];
    },
    (t) => size * (0.27 - 0.1 * t),
    base,
    1.2,
    220
  );
  dome(b, a, size * 0.27, base + size * 0.12, 1.2);
}

/** Leaves spread like a shell. */
function shell(b, a, facing, spread, count, length, width, base) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    blade(b, a, facing + t * spread, length * (1 - 0.38 * t * t), width, t * 0.55, base + 0.012 * (1 - abs(t)));
  }
  dome(b, a, width * 1.5, base + 0.02, 1.2);
}

// Molding: a lip, a hollow, a raised band and a step down at the back.
function molding(a) {
  if (a < WINDOW || a > 0.945) return 0;
  if (a < 0.762) return 0.014 + 0.006 * sin(((a - WINDOW) / 0.012) * PI);
  if (a < 0.794) return 0.008;
  if (a < 0.862) return 0.012 + 0.034 * pow((a - 0.794) / 0.068, 2);
  if (a < 0.92) return 0.046 + 0.016 * sqrt(max(0, 1 - pow((a - 0.891) / 0.029, 2)));
  return 0.026 + 0.012 * sqrt(max(0, 1 - pow((a - 0.9325) / 0.0125, 2)));
}
for (let y = 0; y < H; y++) for (let x = 0; x <= y; x++) side[y * H + x] = molding(y / H);

// Beads by the picture, and a rope along the back.
const beads = 27;
for (let i = 0; i < beads; i++) dome(((i + 0.5) / beads) * 0.785, 0.778, 0.0125, 0.008, 1.25);
for (let i = 0; i < 46; i++) {
  const b = (i / 46) * 0.93;
  carve((t) => [b + t * 0.02, 0.922 + t * 0.02], () => 0.0062, 0.032, 1.2, 8);
}

/** An acanthus leaf: a curling rib with lobes folding off both sides. */
function acanthus(b, a, angle, length, width, bend, base) {
  const n = 5;
  let [x, y, turn] = [b, a, angle];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const reach = length * 0.42 * (1 - 0.55 * t) * (0.75 + 0.5 * sin(PI * (t + 0.15)));
    for (const way of [-1, 1]) blade(x, y, turn + way * 0.85, reach, width * (1 - 0.45 * t), -way * 0.9, base);
    for (let k = 0; k < 6; k++) {
      x += (sin(turn) * length * 0.72) / (n * 6);
      y += (cos(turn) * length * 0.72) / (n * 6);
      turn += bend / (n * 6);
    }
  }
  blade(b, a, angle, length, width * 0.95, bend, base + 0.007);
}

// Scrolling foliage along the side, rolling up at every bend.
const vine = (b) => 0.868 + 0.03 * sin((b - 0.13) * 2 * PI * 3.2);
carve((t) => [0.1 + t * 0.62, vine(0.1 + t * 0.62)], () => 0.0125, 0.048, 1.3, 700);
for (let i = 0; i < 4; i++) {
  const b = 0.205 + i * 0.156;
  const up = i % 2 ? 1 : -1;
  const turned = (angle) => (up > 0 ? angle : PI - angle);
  acanthus(b + 0.02, 0.866 + up * 0.022, turned(1.15), 0.092, 0.0145, up * 0.7, 0.044);
  acanthus(b - 0.02, 0.866 + up * 0.022, turned(-1.15), 0.078, 0.013, up * -0.7, 0.042);
  volute(b, 0.866 + up * 0.012, 0.034, up > 0 ? -PI / 2 : PI / 2, 1.35, up, 0.058);
}
// Leaves breaking over the back edge, so the outline is never straight.
for (let i = 0; i < 5; i++) {
  const b = 0.2 + i * 0.118;
  const way = b < 0.44 ? 1 : -1;
  acanthus(b, 0.93, way * 1.05, 0.085, 0.0135, way * 0.75, 0.024);
}

// The crest in the middle of each side.
acanthus(0.045, 0.9, 1.05, 0.15, 0.021, 0.75, 0.05);
acanthus(0.04, 0.862, 1.9, 0.12, 0.017, -0.7, 0.05);
volute(0.092, 0.92, 0.04, PI, 1.4, 1, 0.058);
shell(0, 0.885, 0, 1.3, 7, 0.108, 0.024, 0.066);
shell(0, 0.872, PI, 0.95, 5, 0.085, 0.018, 0.06);
dome(0, 0.882, 0.034, 0.08, 1.15);

// The corners: a wide shell on the diagonal, held by scrolls and long leaves.
acanthus(0.79, 0.93, -1.35, 0.2, 0.024, -0.35, 0.036);
acanthus(0.82, 0.866, -1.65, 0.2, 0.021, 0.45, 0.054);
acanthus(0.8, 0.8, -2.35, 0.075, 0.015, 0, 0.05);
volute(0.758, 0.915, 0.05, 0, 1.45, -1, 0.066);
shell(0.868, 0.868, PI / 4, 1.35, 9, 0.15, 0.031, 0.072);
shell(0.862, 0.862, PI / 4 + PI, 0.85, 5, 0.112, 0.022, 0.066);
dome(0.866, 0.866, 0.046, 0.098, 1.15);
dome(0.866, 0.866, 0.022, 0.14, 1);

const N = H * 2;
const height = new Float32Array(N * N);
for (let y = 0; y < N; y++) {
  for (let x = 0; x < N; x++) {
    const [u, v] = [floor(abs(x + 0.5 - H)), floor(abs(y + 0.5 - H))];
    height[y * N + x] = max(side[v * H + u], side[u * H + v]);
  }
}
// The molding stops at the picture, whatever leans over it.
const inside = (x, y) => max(abs(x + 0.5 - H), abs(y + 0.5 - H)) / H;

function blur(src, r) {
  let from = src;
  for (const step of [1, N]) {
    const to = new Float32Array(N * N);
    for (let line = 0; line < N; line++) {
      const start = step === 1 ? line * N : line;
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += from[start + min(N - 1, max(0, k)) * step];
      for (let i = 0; i < N; i++) {
        to[start + i * step] = sum / (2 * r + 1);
        sum += from[start + min(N - 1, i + r + 1) * step] - from[start + max(0, i - r) * step];
      }
    }
    from = to;
  }
  return from;
}
// Soft, uneven grain, so no two inches of metal look the same.
let seed = 11;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296 - 0.5;
};
const grain = (r) => {
  const noise = blur(blur(Float32Array.from({ length: N * N }, random), r), r);
  const spread = sqrt(noise.reduce((sum, v) => sum + v * v, 0) / noise.length);
  return noise.map((v) => v / spread);
};
const [fine, dents, wear] = [grain(1), grain(7), grain(38)];

// Cast metal has no knife edges, and the tool leaves faint dents.
const cast = blur(blur(height, 1), 2);
const soft = cast.map((v, i) => v + (height[i] > 0 ? dents[i] * 0.0002 + fine[i] * 0.00007 : 0));
const [close, wide] = [blur(blur(cast, 7), 7), blur(blur(cast, 26), 26)];

const unit = (v) => v.map((c) => c / hypot(...v));
const facing = (r, d) => r[0] * d[0] + r[1] * d[1] + r[2] * d[2];
const [pane, strip, lamp] = [unit([-0.5, -0.68, 0.55]), unit([0.8, -0.2, 0.55]), unit([-0.12, -0.3, 0.95])];

/** The room the metal reflects: a tall window, a lit wall to the right, dark corners and a warm floor. */
function room(r) {
  const up = -r[1];
  const wall = 0.07 + 0.32 * smooth(-0.15, 0.95, up) + 0.2 * smooth(0.25, 0.9, -up);
  const corner = 1 - 0.75 * exp(-(((up + 0.12) / 0.16) ** 2));
  const glass = 2.7 * smooth(0.8, 0.95, facing(r, pane));
  const right = 1.1 * smooth(0.88, 0.97, facing(r, strip));
  const above = 0.75 * smooth(0.9, 0.995, facing(r, lamp));
  return wall * corner + glass + right + above;
}

// Gold reflects red best and blue least. Bounced twice, it turns deep orange.
const GOLD = [1, 0.47, 0.07];
const film = (v) => clamp((v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14));

/** How much of the window a point can see, past the ornament that stands in the way. */
function lit(x, y, z) {
  let block = 0;
  for (let step = 2; step <= 40; step += 3) {
    const [sx, sy] = [Math.round(x - step * 0.6), Math.round(y - step * 0.8)];
    if (sx < 0 || sy < 0) break;
    block = max(block, cast[sy * N + sx] - z - (step / H) * 0.75);
  }
  return 1 - smooth(0, 0.02, block);
}

const pixels = Buffer.alloc(N * N * 4);
for (let y = 1; y < N - 1; y++) {
  for (let x = 1; x < N - 1; x++) {
    const i = y * N + x;
    if (height[i] <= 0 || inside(x, y) < WINDOW) continue;
    const slope = H * 0.5 * 0.95;
    const n = unit([(soft[i - 1] - soft[i + 1]) * slope, (soft[i - N] - soft[i + N]) * slope, 1]);
    const r = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1];
    // Polished, but not a mirror: blur what it reflects a little.
    let light = room(r) * 0.4;
    for (const [dx, dy] of [[0.13, 0], [-0.13, 0], [0, 0.13], [0, -0.13]]) {
      light += room(unit([r[0] + dx, r[1] + dy, r[2]])) * 0.15;
    }
    const shade = 0.4 + 0.6 * lit(x, y, cast[i]);
    const open = smooth(-0.011, 0.002, cast[i] - close[i]) * 0.55 + smooth(-0.026, 0.008, cast[i] - wide[i]) * 0.45;
    // High points are burnished by handling. Hollows keep a brown patina.
    const burnish = 1 + 0.18 * smooth(0.002, 0.011, cast[i] - close[i]) + 0.05 * wear[i] + 0.025 * fine[i];
    light *= shade * (0.1 + 0.9 * open) * burnish * 1.7;
    const bounce = 1 - open;
    const edge = pow(1 - n[2], 5);
    GOLD.forEach((metal, c) => {
      const color = metal * (1 - bounce * 0.55 * (1 - metal)) + (1 - metal) * edge * 0.3;
      const patina = [0.05, 0.022, 0.006][c] * bounce;
      pixels[i * 4 + c] = 255 * pow(film(light * color + patina), 1 / 2.2);
    });
    pixels[i * 4 + 3] = 255;
  }
}
await sharp(pixels, { raw: { width: N, height: N, channels: 4 } })
  .resize(OUT, OUT, { kernel: "lanczos3" })
  .webp({ quality: 84, alphaQuality: 90, effort: 6 })
  .toFile("app/work/frame.webp");
console.log(`${Math.round(fs.statSync("app/work/frame.webp").size / 1024)} KB`);
