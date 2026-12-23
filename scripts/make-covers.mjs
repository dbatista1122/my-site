/**
 * Draws the pictures in public/covers. Swap any of them for a real picture by
 * changing `image` in lib/projects.ts.
 *
 *   node scripts/make-covers.mjs
 */
import fs from "node:fs";
import { portrait } from "../lib/portrait.ts";

const [red, blue, yellow, white, ink] = ["#c8141b", "#1d44c4", "#f0b400", "#f1f2f3", "#17181a"];
const save = (name, ground, art) =>
  fs.writeFileSync(
    `public/covers/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><path fill="${ground}" d="M0 0h1000v1000H0z"/>${art}</svg>\n`
  );
fs.mkdirSync("public/covers", { recursive: true });

// My portrait, close up, in front of a sun.
const [left, top, width, height] = portrait.viewBox.split(" ").map(Number);
const zoom = 1500 / height;
const lines = portrait.strokes
  .map(({ d, width: nib, opacity }) => `<path d="${d}" stroke-width="${(nib * 1.5).toFixed(1)}" opacity="${opacity}"/>`)
  .join("");
save(
  "diego-abc",
  red,
  `<circle cx="500" cy="470" r="395" fill="${yellow}"/>` +
    `<g transform="translate(${(500 - (left + width / 2) * zoom).toFixed(1)} ${(-90 - top * zoom).toFixed(1)}) scale(${zoom.toFixed(4)})" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${lines}</g>`
);

// Stand-in: stacked blocks.
const levels = [4, 7, 5, 9, 6, 10, 8, 5];
save(
  "project-two",
  blue,
  levels
    .flatMap((level, x) =>
      Array.from({ length: level }, (_, y) => {
        const color = y === level - 1 ? yellow : (x + y) % 5 === 0 ? red : white;
        return `<path fill="${color}" d="M${x * 125 + 12} ${1000 - y * 88 - 76}h101v64h-101z"/>`;
      })
    )
    .join("")
);

// Stand-in: dots swelling around a red one.
let dots = "";
for (let x = 0; x < 13; x++) {
  for (let y = 0; y < 13; y++) {
    const away = Math.hypot(x - 8, y - 5);
    if (away < 2.6) continue;
    dots += `<circle cx="${x * 80 + 20}" cy="${y * 80 + 20}" r="${Math.max(5, 38 - away * 3.6).toFixed(1)}"/>`;
  }
}
save("project-three", yellow, `<g fill="${ink}">${dots}</g><circle cx="660" cy="420" r="165" fill="${red}"/>`);
