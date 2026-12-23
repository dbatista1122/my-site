import { MathUtils } from "three";
import { cuba, route } from "@/lib/emblems";
import { spotOn } from "@/lib/shapes";

/** What the pictures do once they are drawn. Angles are in radians, the rest goes from 0 to 1. */
export interface Moves {
  /** How far the boat is on its way to Miami, and how much of the dashed line behind it shows. */
  sail: number;
  boat: { x: number; y: number; tilt: number; shows: number };
  dashes: number;
  /** The star over Miami. */
  landed: number;
  jaw: number;
  snout: number;
  /** The marks around the gator: how far they have flown, and how much they show. */
  burst: number;
  burstShows: number;
  written: number;
  puff: number;
}

/** A picture comes to life this close to its place in the story. */
export const LIVELY = 0.36;

const { smoothstep, lerp } = MathUtils;
const between = (time: number, from: number, to: number) => smoothstep(time, from, to);

const way = Array.from({ length: route.length / 2 }, (_, i) => spotOn(cuba, route[i * 2], route[i * 2 + 1]));
const passed = [0];
for (let i = 1; i < way.length; i++) {
  passed.push(passed[i - 1] + Math.hypot(way[i].x - way[i - 1].x, way[i].y - way[i - 1].y));
}

function along(t: number) {
  const goal = t * passed[passed.length - 1];
  let i = 1;
  while (i < way.length - 1 && passed[i] < goal) i++;
  const part = Math.min(1, (goal - passed[i - 1]) / (passed[i] - passed[i - 1]));
  return { x: lerp(way[i - 1].x, way[i].x, part), y: lerp(way[i - 1].y, way[i].y, part) };
}

/** Everything drawn and in place, for people who prefer no motion. */
export const atRest = (): Moves => ({
  sail: 1,
  boat: { ...along(1), tilt: 0, shows: 1 },
  dashes: 1,
  landed: 1,
  jaw: 0,
  snout: 0,
  burst: 1,
  burstShows: 1,
  written: 1,
  puff: 1,
});

/** Goes a little past the end and settles back. */
function spring(t: number) {
  const left = Math.min(1, Math.max(0, t)) - 1;
  return 1 + 2.7 * left ** 3 + 1.7 * left ** 2;
}

/** `shown` is how many seconds each picture has been on show, the portrait first. */
export function act(moves: Moves, shown: number[]) {
  const [, cubaTime, gatorTime, cloudTime] = shown;

  // Sail for seven seconds, light the star, stay a while, and set off again.
  const trip = cubaTime % 13;
  moves.sail = between(trip, 0.5, 7.5);
  const fade = 1 - between(trip, 12, 12.7);
  Object.assign(moves.boat, along(moves.sail));
  moves.boat.y += Math.sin(cubaTime * 2.6) * 0.0025;
  moves.boat.tilt = Math.sin(cubaTime * 2) * 0.09;
  moves.boat.shows = between(trip, 0.1, 0.5) * fade;
  moves.dashes = fade;
  moves.landed = spring((trip - 7.4) / 0.6) * fade;

  // Open slowly, snap shut, let go.
  const bite = gatorTime % 5;
  const open = between(bite, 0.7, 1.7) * (1 - between(bite, 1.7, 1.78));
  const shut = between(bite, 1.7, 1.8) * (1 - between(bite, 2, 2.8));
  moves.snout = 0.085 * open - 0.01 * shut;
  moves.jaw = -0.03 * open + 0.062 * shut;
  moves.burst = 1 - (1 - Math.min(1, Math.max(0, (bite - 1.78) / 0.5))) ** 3;
  moves.burstShows = between(bite, 1.78, 1.84) * (1 - between(bite, 3, 4));

  // Write the word at an even pace, then let the cloud puff up around it.
  moves.written = Math.min(1, cloudTime / 2.8);
  moves.puff = spring((cloudTime - 2.4) / 0.9);
}
