"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTheme } from "next-themes";
import * as THREE from "three";
import { portrait } from "@/lib/portrait";
import { createLine, emblems, spotOn, WIDTH } from "@/lib/shapes";
import { act, atRest, LIVELY, type Moves } from "./moves";

const vertexShader = /* glsl */ `
  // Each instance is one short piece of the line, from point 0 to point 1.
  attribute vec4 face0;
  attribute vec4 face1;
  attribute vec4 second0;
  attribute vec4 second1;
  attribute vec4 third0;
  attribute vec4 third1;
  attribute vec4 fourth0;
  attribute vec4 fourth1;
  attribute float worn;
  attribute vec2 pen;
  attribute float along;

  uniform float uProgress;
  uniform float uIntro;
  uniform float uAwake;
  uniform float uTime;
  uniform float uStep;
  uniform float uNib;
  uniform vec2 uScreen;
  uniform float uPixel;
  uniform float uLine;
  uniform float uSwim;
  uniform vec3 uSpots[3];
  uniform float uWornOn;
  uniform vec3 uTurn;
  uniform vec2 uGaze;
  uniform float uBlink;
  uniform vec3 uFace;

  // The moving parts, see moves.ts.
  uniform vec2 uStars[15];
  uniform float uTwinkle;
  uniform float uSail;
  uniform vec4 uBoat;
  uniform float uDashes;
  uniform float uLanded;
  uniform vec2 uJaws;
  uniform vec2 uBurst;
  uniform vec3 uEye;
  uniform float uWritten;
  uniform float uPuff;

  varying vec2 vAt;
  varying float vLength;
  varying float vRadius;
  varying float vAlpha;

  // The start of the line leaves first and the rest follows, and every picture holds for a while.
  float stepTo(float index, float hold, float t) {
    float start = index + hold + t * 0.25;
    return smoothstep(start, start + 0.35, uProgress);
  }

  // The iris follows the gaze, and the whole eye closes on a blink.
  vec2 eye(vec2 at, vec2 center) {
    vec2 from = at - center;
    float iris = 1.0 - smoothstep(0.015, 0.021, length(from));
    float lids = 1.0 - smoothstep(0.75, 1.0, length(from / vec2(0.045, 0.026)));
    vec2 look = uGaze * iris;
    return vec2(look.x, mix(look.y, -from.y * 0.88 - 0.005, uBlink * lids));
  }

  vec3 portrait(vec3 at) {
    vec3 f = vec3(at.xy, at.z * uAwake);
    f.xy += eye(at.xy, vec2(-0.113, 0.086)) + eye(at.xy, vec2(0.051, 0.114));
    // The head turns on the neck, so the collar mostly stays where it is.
    vec3 turn = uTurn * mix(0.12, 1.0, smoothstep(-0.34, -0.18, at.y));
    f.y += 0.2;
    f.xy = mat2(cos(turn.z), sin(turn.z), -sin(turn.z), cos(turn.z)) * f.xy;
    f.yz = mat2(cos(turn.y), -sin(turn.y), sin(turn.y), cos(turn.y)) * f.yz;
    f.xz = mat2(cos(turn.x), -sin(turn.x), sin(turn.x), cos(turn.x)) * f.xz;
    f.y -= 0.2;
    return vec3(uFace.xy, 0.0) + f * uFace.z;
  }

  // While the line travels it swims, in waves long enough to stay one line.
  vec3 swim(float t) {
    return vec3(
      sin(t * 47.0 + uTime * 1.1) + 0.5 * sin(t * 113.0 - uTime * 1.7),
      cos(t * 39.0 - uTime * 0.9) + 0.5 * cos(t * 127.0 + uTime * 1.3),
      sin(t * 31.0 + uTime)
    ) * uSwim;
  }

  vec2 spin(vec2 at, vec2 around, float angle) {
    vec2 from = at - around;
    return around + vec2(from.x * cos(angle) - from.y * sin(angle), from.x * sin(angle) + from.y * cos(angle));
  }

  // A point of one of the later pictures: where it is now, and how much of it shows.
  vec3 act(vec4 point, int picture) {
    vec2 at = point.xy;
    float does = floor(point.z + 0.0001);
    float part = point.z - does;
    float shows = 1.0;
    if (does == 1.0) {
      int star = int(part * 16.0 + 0.5);
      vec2 middle = uStars[picture * 5 + star];
      float phase = float(star) * 2.1 + float(picture);
      float glow = mix(1.0, 0.5 + 0.5 * sin(uTime * (1.6 + 0.35 * float(star)) + phase), uTwinkle);
      float grown = 0.55 + 0.45 * glow;
      shows = 0.3 + 0.7 * glow;
      if (picture == 0 && star == 0) {
        grown = uLanded * (0.9 + 0.1 * glow);
        shows = min(1.0, uLanded);
      }
      at = middle + (at - middle) * grown;
    } else if (does == 2.0) {
      // Swell runs along the water, a little out of step from wave to wave.
      float phase = part * 14.0;
      at.x += sin(uTime * 0.9 + phase) * 0.006 * uTwinkle;
      at.y += sin(at.x * 42.0 - uTime * 2.2 + phase) * 0.0045 * uTwinkle;
    } else if (does == 3.0) {
      at *= 0.9 + 0.1 * uBurst.x;
      shows = uBurst.y;
    } else if (does == 4.0) {
      at = spin(at, vec2(-0.233, -0.05), uJaws.x * part);
    } else if (does == 5.0) {
      at = spin(at, vec2(-0.1, 0.06), uJaws.y * part);
    } else if (does == 6.0 || does == 7.0) {
      if (does == 6.0) at += uEye.xy;
      at.y = mix(at.y, 0.128 - (at.x + 0.133) * 0.1 + (at.y - 0.128) * 0.16, uEye.z);
    } else if (does == 8.0) {
      shows = smoothstep(part - 0.005, part + 0.02, uSail) * uDashes;
    } else if (does == 9.0) {
      at = spin(at, vec2(0.0), uBoat.z) + uBoat.xy;
      shows = uBoat.w;
    } else if (does == 10.0) {
      shows = step(part, uWritten);
    }
    if (picture == 2 && does != 10.0) {
      at *= mix(0.84, 1.0, uPuff);
      shows *= mix(0.3, 1.0, clamp(uPuff, 0.0, 1.0));
    }
    return vec3(at * uSpots[picture].z + uSpots[picture].xy, shows);
  }

  vec3 place(vec4 a, vec4 b, vec4 c, vec4 d, float t) {
    float toB = stepTo(0.0, 0.2, t);
    float toC = stepTo(1.0, 0.2, t);
    float toD = stepTo(2.0, 0.2, t);
    vec3 p = vec3(mix(mix(act(b, 0).xy, act(c, 1).xy, toC), act(d, 2).xy, toD), 0.0);
    p += swim(t) * (sin(toC * 3.14159) + sin(toD * 3.14159));
    return mix(portrait(a.xyz), p, toB) + swim(t) * sin(toB * 3.14159);
  }

  void main() {
    float b = stepTo(0.0, 0.2, along);
    float c = stepTo(1.0, 0.2, along);
    float d = stepTo(2.0, 0.2, along);
    float down = mix(
      mix(mix(face0.w, second0.w * act(second0, 0).z, b), third0.w * act(third0, 1).z, c),
      fourth0.w * act(fourth0, 2).z,
      d
    );
    // Fainter on the move, so the words it passes behind stay readable.
    float travel = sin(b * 3.14159) + sin(c * 3.14159) + sin(d * 3.14159);

    vec4 from = projectionMatrix * viewMatrix * vec4(place(face0, second0, third0, fourth0, along), 1.0);
    vec4 to = projectionMatrix * viewMatrix * vec4(place(face1, second1, third1, fourth1, along + uStep), 1.0);
    vec2 p0 = from.xy / from.w * uScreen * 0.5;
    vec2 p1 = to.xy / to.w * uScreen * 0.5;
    vec2 span = p1 - p0;
    vLength = length(span);
    vec2 dir = vLength > 0.0001 ? span / vLength : vec2(1.0, 0.0);

    float width = mix(pen.x * uFace.z * uNib, uLine, b) * uPixel;
    // Rubbed lines thin out and crumble, a few flakes at a time. A line that moves on is whole again.
    float rubbed = worn * (1.0 - min(1.0, abs(b + c + d - uWornOn) * 2.0));
    float flake = 0.7 * fract(sin(floor(along / uStep / 4.0) * 12.9898) * 43758.5453);
    float left = 1.0 - smoothstep(flake, flake + 0.3, rubbed);
    vRadius = max(width, 1.1) * 0.5 * (1.0 - 0.4 * rubbed);

    // A box around the piece, with room for round ends and a soft edge.
    float room = vRadius + 1.0;
    vAt = vec2(mix(-room, vLength + room, position.x), position.y * room);
    vec2 at = p0 + dir * vAt.x + vec2(-dir.y, dir.x) * vAt.y;
    gl_Position = vec4(at / (uScreen * 0.5), 0.0, 1.0);
    if (down * left < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vAlpha = mix(pen.y, 1.0, b) * down * left * uIntro * (1.0 - 0.6 * travel);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk;

  varying vec2 vAt;
  varying float vLength;
  varying float vRadius;
  varying float vAlpha;

  void main() {
    float away = length(vec2(vAt.x - clamp(vAt.x, 0.0, vLength), vAt.y));
    float ink = 1.0 - smoothstep(vRadius - 0.6, vRadius + 0.6, away);
    if (ink < 0.01) discard;
    gl_FragColor = vec4(uInk, ink * vAlpha);
    #include <colorspace_fragment>
  }
`;

const inks = { dark: "#f1f2f3", light: "#17181a" };

type Point = { x: number; y: number };
type Place = (picture: Float32Array, i: number) => Point;

/** The size of the eraser in pixels, and how much one pass takes off. */
const ERASER = 28;
const RUB = 0.13;

/** Remembers how worn every point of the line is. It takes many passes to rub one out. */
class Eraser {
  readonly worn: Float32Array;
  /** Which picture the wear belongs to. */
  on = 0;

  constructor(private readonly pictures: Float32Array[]) {
    this.worn = new Float32Array(pictures[0].length / 4);
  }

  /** Every picture starts out whole. */
  open(picture: number) {
    if (picture === this.on) return false;
    this.on = picture;
    this.worn.fill(0);
    return true;
  }

  rub(from: Point, to: Point, radius: number, place: Place) {
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const travel = Math.hypot(dx, dy);
    if (!travel) return false;
    const force = (RUB * Math.min(travel, radius * 2)) / radius;
    for (let i = 0; i < this.worn.length; i++) {
      const at = place(this.pictures[this.on], i);
      const t = ((at.x - from.x) * dx + (at.y - from.y) * dy) / (travel * travel);
      const near = Math.min(1, Math.max(0, t));
      const away = Math.hypot(at.x - from.x - dx * near, at.y - from.y - dy * near) / radius;
      if (away < 1) this.worn[i] = Math.min(1, this.worn[i] + force * (1 - away * away));
    }
    return true;
  }
}

/** Where a point of the portrait is on screen, following the head as the shader turns it. */
function onFace(line: Float32Array, i: number, face: THREE.Vector3, turn: THREE.Vector3) {
  let [x, y, z] = [line[i * 4], line[i * 4 + 1], line[i * 4 + 2]];
  const share = 0.12 + 0.88 * THREE.MathUtils.smoothstep(y, -0.34, -0.18);
  y += 0.2;
  const spin = (a: number, b: number, angle: number) => {
    const [cos, sin] = [Math.cos(angle * share), Math.sin(angle * share)];
    return [a * cos + b * sin, b * cos - a * sin];
  };
  [y, x] = spin(y, x, turn.z);
  [y, z] = spin(y, z, turn.y);
  [x, z] = spin(x, z, turn.x);
  y -= 0.2;
  return { x: face.x + x * face.z, y: face.y + y * face.z };
}

/** The picture on show, or null while the line is on its way to another one. */
function settledOn(progress: number) {
  if (progress < 0.3) return 0;
  const picture = Math.round(progress);
  return progress > picture - 0.22 && progress < picture + 0.22 ? picture : null;
}

/** Every piece of the line, as one instanced shape. Each piece shares its end with the next one. */
function buildLine(count: number) {
  const { pen, pictures } = createLine(count);
  const eraser = new Eraser(pictures);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.instanceCount = count - 1;
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0]), 3)
  );
  const addPair = (name: string, data: Float32Array, size: number) => {
    const buffer = new THREE.InstancedInterleavedBuffer(data, size, 1);
    geometry.setAttribute(`${name}0`, new THREE.InterleavedBufferAttribute(buffer, size, 0));
    // The same numbers, read one point further on.
    const next = new THREE.InstancedInterleavedBuffer(data.subarray(size), size, 1);
    geometry.setAttribute(`${name}1`, new THREE.InterleavedBufferAttribute(next, size, 0));
  };
  ["face", "second", "third", "fourth"].forEach((name, i) => addPair(name, pictures[i], 4));
  const wear = new THREE.InstancedBufferAttribute(eraser.worn, 1);
  wear.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("worn", wear);
  geometry.setAttribute("pen", new THREE.InstancedBufferAttribute(pen, 2));
  const along = Float32Array.from({ length: count }, (_, i) => i / count);
  geometry.setAttribute("along", new THREE.InstancedBufferAttribute(along, 1));
  const rewear = () => {
    wear.needsUpdate = true;
  };
  return { geometry, eraser, rewear };
}

interface DoodleProps {
  progress: RefObject<number>;
  /** Where the drawing sits on the page, so the line can start on top of it. */
  frame: RefObject<HTMLElement | null>;
  root: RefObject<HTMLElement | null>;
  /** True once the drawing is finished and should come to life. */
  loose: boolean;
  active: boolean;
  still: boolean;
  onReady: () => void;
}

interface LineProps extends Omit<DoodleProps, "active"> {
  count: number;
}

function Line({ progress, frame, root, loose, count, still, onReady }: LineProps) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef<{ from: Point; to: Point } | null>(null);
  const face = useRef(new THREE.Vector3(0, 0, 1));
  /** Where the other pictures sit: the middle of each, and its scale. */
  const spots = useRef([1, 2, 3].map(() => new THREE.Vector3()));
  const clock = useRef(0);
  /** How long each picture has been on show. */
  const shown = useRef([0, 0, 0, 0]);
  const moves = useRef<Moves>(atRest());
  /** Where the mouse is, for the gator to look at. */
  const seen = useRef<Point | null>(null);
  const announced = useRef(false);
  const mind = useRef({ x: 0, y: 0, tilt: 0, next: 0, blinkAt: 1.5 });
  const { resolvedTheme } = useTheme();
  const canvas = useThree((s) => s.gl.domElement);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const setDpr = useThree((s) => s.setDpr);

  // Sharp on dense screens, within what a phone can fill on every frame.
  useEffect(() => {
    const most = window.innerWidth < 768 ? 5e6 : 9e6;
    setDpr(Math.min(window.devicePixelRatio, 2, Math.sqrt(most / (size.width * size.height))));
  }, [setDpr, size]);

  const { geometry, eraser, rewear } = useMemo(() => buildLine(count), [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uIntro: { value: 0 },
      uAwake: { value: 0 },
      uTime: { value: 0 },
      uStep: { value: 0 },
      uNib: { value: 1 },
      uScreen: { value: new THREE.Vector2(1, 1) },
      uPixel: { value: 1 },
      uLine: { value: 2 },
      uSwim: { value: 20 },
      uSpots: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
      uWornOn: { value: 0 },
      uTurn: { value: new THREE.Vector3() },
      uGaze: { value: new THREE.Vector2() },
      uBlink: { value: 0 },
      uFace: { value: new THREE.Vector3(0, 0, 1) },
      uStars: {
        value: emblems.flatMap((emblem) =>
          Array.from({ length: 5 }, (_, i) => {
            const [x, y] = emblem.stars[i] ?? [0, 0];
            const at = spotOn(emblem, x, y);
            return new THREE.Vector2(at.x, at.y);
          })
        ),
      },
      uTwinkle: { value: still ? 0 : 1 },
      uSail: { value: 1 },
      uBoat: { value: new THREE.Vector4() },
      uDashes: { value: 1 },
      uLanded: { value: 1 },
      uJaws: { value: new THREE.Vector2() },
      uBurst: { value: new THREE.Vector2(1, 1) },
      uEye: { value: new THREE.Vector3() },
      uWritten: { value: 1 },
      uPuff: { value: 1 },
      uInk: { value: new THREE.Color(inks.dark) },
    }),
    [still]
  );

  useEffect(() => {
    material.current?.uniforms.uInk.value.set(resolvedTheme === "light" ? inks.light : inks.dark);
    invalidate();
  }, [resolvedTheme, invalidate]);

  // With reduced motion nothing runs on its own: only scrolling asks for a new frame.
  useEffect(() => {
    if (!still) return;
    const onScroll = () => invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [still, invalidate]);

  // Line up with the drawing, wherever the page has put it.
  useEffect(() => {
    const element = frame.current;
    if (!element || !root.current) return;
    const [, , width, height] = portrait.viewBox.split(" ").map(Number);
    const measure = () => {
      if (!root.current) return;
      const box = element.getBoundingClientRect();
      const view = canvas.getBoundingClientRect();
      face.current.set(
        box.left + box.width / 2 - view.left - view.width / 2,
        view.height / 2 - (box.top - view.top) - box.height / 2,
        Math.min(box.height, (box.width * height) / width)
      );
      // In the lower part of its chapter, clear of the statement, and to the right when there is room.
      const wide = view.width > window.innerHeight * 0.9;
      root.current.querySelectorAll("section").forEach((section, i) => {
        if (i === 0) return;
        const chapter = section.getBoundingClientRect();
        spots.current[i - 1]?.set(
          wide ? view.width * 0.12 : 0,
          view.height / 2 - (chapter.top - view.top) - chapter.height * 0.7,
          Math.min(view.width * 0.94, (chapter.height * 0.54 * WIDTH) / emblems[i - 1].height)
        );
      });
      invalidate();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [frame, root, canvas, size, invalidate]);

  // The canvas sits behind the text, so follow the pointer from the window.
  useEffect(() => {
    if (still) return;
    // A finger that is about to scroll should not leave a mark.
    let start: Point | null = null;
    const place = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return {
        x: event.clientX - box.left - box.width / 2,
        y: box.height / 2 - (event.clientY - box.top),
      };
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") start = place(event);
    };
    const onMove = (event: PointerEvent) => {
      const to = place(event);
      if (event.pointerType === "mouse") seen.current = to;
      if (start && Math.hypot(to.x - start.x, to.y - start.y) < 24) return;
      start = null;
      pointer.current = { from: pointer.current?.from ?? to, to };
    };
    const onGone = () => {
      pointer.current = null;
    };
    const onLift = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") onGone();
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onGone, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onLift);
    window.addEventListener("pointercancel", onGone);
    document.documentElement.addEventListener("pointerleave", onGone);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onGone);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onLift);
      window.removeEventListener("pointercancel", onGone);
      document.documentElement.removeEventListener("pointerleave", onGone);
    };
  }, [still, canvas]);

  useFrame((state, rawDelta) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    const delta = Math.min(rawDelta, 0.05);
    state.gl.getDrawingBufferSize(u.uScreen.value);
    u.uStep.value = 1 / count;
    // The same nib as the drawing it takes over from.
    u.uNib.value = window.innerWidth < 768 ? 1.7 : 1.15;
    u.uPixel.value = u.uScreen.value.x / state.size.width;
    u.uLine.value = window.innerWidth < 768 ? 1.3 : 2.1;
    u.uSwim.value = Math.min(36, state.size.width * 0.045);
    spots.current.forEach((spot, i) => u.uSpots.value[i].copy(spot));
    u.uFace.value.copy(face.current);
    if (!announced.current) {
      announced.current = true;
      onReady();
    }

    const show = () => {
      const m = moves.current;
      u.uSail.value = m.sail;
      u.uBoat.value.set(m.boat.x, m.boat.y, m.boat.tilt, m.boat.shows);
      u.uDashes.value = m.dashes;
      u.uLanded.value = m.landed;
      u.uJaws.value.set(m.jaw, m.snout);
      u.uBurst.value.set(m.burst, m.burstShows);
      u.uWritten.value = m.written;
      u.uPuff.value = m.puff;
    };

    if (still) {
      show();
      // The drawing itself stands in for the first shape.
      u.uProgress.value = Math.round(progress.current);
      u.uIntro.value = u.uProgress.value > 0 ? 1 : 0;
      return;
    }

    u.uTime.value += delta;
    if (loose) {
      // Take over from the drawing, exactly on top of it, and then come to life.
      clock.current += delta;
      u.uIntro.value = THREE.MathUtils.smoothstep(clock.current, 0, 0.3);
      u.uAwake.value = THREE.MathUtils.smoothstep(clock.current, 0.8, 2);
      if (clock.current > 0.9) {
        // Look somewhere for a while, then somewhere else. The eyes get there before the head.
        const now = clock.current;
        const look = mind.current;
        if (now > look.next) {
          const atReader = Math.random() < 0.3;
          look.x = atReader ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.55);
          look.y = atReader ? 0 : Math.random() * 1.5 - 0.8;
          look.tilt = (Math.random() - 0.5) * 0.16;
          look.next = now + 1.3 + Math.random() * 2.2;
          if (Math.random() < 0.5) look.blinkAt = now;
        }
        const { damp } = THREE.MathUtils;
        const turn = u.uTurn.value;
        turn.x = damp(turn.x, look.x * 0.38 + Math.sin(now * 0.9) * 0.03, 2.4, delta);
        turn.y = damp(turn.y, look.y * 0.24 + Math.sin(now * 1.3) * 0.015, 2.4, delta);
        turn.z = damp(turn.z, look.tilt, 1.8, delta);
        u.uGaze.value.x = damp(u.uGaze.value.x, look.x * 0.012, 14, delta);
        u.uGaze.value.y = damp(u.uGaze.value.y, look.y * 0.005, 14, delta);
        const blink = (now - look.blinkAt) / 0.24;
        u.uBlink.value = blink > 0 && blink < 1 ? Math.sin(blink * Math.PI) : 0;
        if (blink >= 1) look.blinkAt = now + 1.5 + Math.random() * 3.5;
      }
    }
    u.uProgress.value = THREE.MathUtils.damp(u.uProgress.value, progress.current, 6, delta);

    // Each picture starts over once the line has moved well away from it.
    shown.current.forEach((time, i) => {
      const away = Math.abs(u.uProgress.value - i);
      if (away > 0.62) shown.current[i] = 0;
      else if (away < LIVELY) shown.current[i] = time + delta;
    });
    act(moves.current, shown.current);
    show();
    if (shown.current[2] > 0) {
      // Watch the mouse. With no mouse, glance around.
      const spot = spots.current[1];
      const eye = { x: spot.x - 0.133 * spot.z, y: spot.y + 0.137 * spot.z };
      const now = shown.current[2];
      const goal = seen.current
        ? { x: seen.current.x - eye.x, y: seen.current.y - eye.y }
        : { x: Math.sin(Math.floor(now / 1.7) * 2.4) * 200, y: Math.cos(Math.floor(now / 1.7) * 1.7) * 120 };
      const far = Math.max(140, Math.hypot(goal.x, goal.y));
      u.uEye.value.x = THREE.MathUtils.damp(u.uEye.value.x, (goal.x / far) * 0.011, 12, delta);
      u.uEye.value.y = THREE.MathUtils.damp(u.uEye.value.y, (goal.y / far) * 0.008, 12, delta);
      const blink = ((now + 1.2) % 3.7) / 0.22;
      u.uEye.value.z = blink < 1 ? Math.sin(blink * Math.PI) : 0;
    }

    const picture = settledOn(u.uProgress.value);
    const path = pointer.current;
    if (picture !== null && clock.current > 0.3) {
      if (eraser.open(picture)) rewear();
      u.uWornOn.value = picture;
      const spot = spots.current[picture - 1];
      const place: Place = (points, i) =>
        picture === 0
          ? onFace(points, i, face.current, u.uTurn.value)
          : { x: spot.x + points[i * 4] * spot.z, y: spot.y + points[i * 4 + 1] * spot.z };
      if (path && eraser.rub(path.from, path.to, ERASER, place)) rewear();
    }
    if (path) path.from = path.to;
  });

  return (
    <mesh frustumCulled={false} geometry={geometry}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function Doodle({ active, still, ...line }: DoodleProps) {
  const small = window.innerWidth < 768;
  return (
    // One unit is one CSS pixel. The canvas is as tall as the story and scrolls with it,
    // so the drawings stay in step with the text however fast the page moves.
    <Canvas
      orthographic
      camera={{ position: [0, 0, 10], zoom: 1 }}
      resize={{ scroll: false }}
      gl={{ antialias: false, alpha: true }}
      frameloop={still ? "demand" : active ? "always" : "never"}
      style={{ pointerEvents: "none" }}
      fallback={null}
    >
      <Line {...line} count={small ? 7000 : 11000} still={still} />
    </Canvas>
  );
}
