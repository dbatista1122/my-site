/**
 * Makes the paper grain behind every page (public/paper.webp): a tile that repeats without a seam.
 * Light flecks show on the dark theme and dark flecks on the light one, so both share the file.
 *
 *   node scripts/make-paper.mjs
 */
import fs from "node:fs";
import sharp from "sharp";

const N = 512;
const STRENGTH = 9;
const wrap = (v) => ((v % N) + N) % N;

// The same paper every time.
let seed = 7;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const noise = () => Float32Array.from({ length: N * N }, () => random() - 0.5);

/** Box blur that wraps around the edges, run twice to soften it. */
function blur(src, r) {
  for (let pass = 0; pass < 2; pass++) {
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      src = src.map((_, i) => {
        let sum = 0;
        for (let k = -r; k <= r; k++) sum += src[wrap(Math.floor(i / N) + k * dy) * N + wrap((i % N) + k * dx)];
        return sum / (2 * r + 1);
      });
    }
  }
  return src;
}
const even = (a) => {
  const spread = Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
  return a.map((v) => v / spread);
};

// Pulp: small bumps, with short fibers pressed into it.
const [bumps, lumps, grain] = [even(blur(noise(), 1)), even(blur(noise(), 3)), even(noise())];
const fibers = new Float32Array(N * N);
for (let f = 0; f < 260; f++) {
  let [x, y, angle] = [random() * N, random() * N, random() * Math.PI * 2];
  const bend = (random() - 0.5) * 0.09;
  for (let s = 0, length = 14 + random() * 34; s < length; s++) {
    fibers[wrap(Math.round(y)) * N + wrap(Math.round(x))] = 1;
    x += Math.cos(angle);
    y += Math.sin(angle);
    angle += bend;
  }
}
const pressed = blur(fibers, 1);
const height = bumps.map((v, i) => v + lumps[i] * 0.25 + pressed[i] * 4);

// Light it from the top left.
const relief = even(height.map((_, i) => {
  const [x, y] = [i % N, Math.floor(i / N)];
  return height[wrap(y + 1) * N + wrap(x + 1)] - height[wrap(y - 1) * N + wrap(x - 1)];
}));
const tone = relief.map((v, i) => v * 0.55 + grain[i] * 0.8);

const pixels = Buffer.alloc(N * N * 4);
tone.forEach((v, i) => {
  pixels.fill(v > 0 ? 255 : 0, i * 4, i * 4 + 3);
  pixels[i * 4 + 3] = Math.min(60, Math.abs(v) * STRENGTH);
});
await sharp(pixels, { raw: { width: N, height: N, channels: 4 } })
  .webp({ quality: 40, alphaQuality: 30, effort: 6 })
  .toFile("public/paper.webp");
console.log(`${Math.round(fs.statSync("public/paper.webp").size / 1024)} KB`);
