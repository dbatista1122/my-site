/** Turns ink into pen strokes: thins it to center lines and joins those into long lines. */

/** on marks inked pixels and is consumed. depth is how dark each one is. */
export function follow({ on, depth, W, H }) {
  /** Distance to the edge of the ink, for line weight. */
  const edge = new Float32Array(W * H);
  for (let i = 0; i < edge.length; i++) edge[i] = on[i] ? 1e4 : 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    edge[i] = Math.min(edge[i], edge[i - 1] + 1, edge[i - W] + 1, edge[i - W - 1] + 1.41, edge[i - W + 1] + 1.41);
  }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) {
    const i = y * W + x;
    edge[i] = Math.min(edge[i], edge[i + 1] + 1, edge[i + W] + 1, edge[i + W + 1] + 1.41, edge[i + W - 1] + 1.41);
  }

  // Zhang-Suen thinning.
  const ring = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
  let live = [];
  for (let i = 0; i < on.length; i++) if (on[i]) live.push(i);
  for (let changed = true; changed; ) {
    changed = false;
    for (const pass of [0, 1]) {
      const drop = [];
      for (const i of live) {
        const p = ring.map((o) => on[i + o]);
        const count = p.reduce((a, b) => a + b, 0);
        if (count < 2 || count > 6) continue;
        let turns = 0;
        for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) turns++;
        if (turns !== 1) continue;
        const [n, , e, , s, , w] = p;
        if (pass ? n * e * w || n * s * w : n * e * s || e * s * w) continue;
        drop.push(i);
      }
      for (const i of drop) on[i] = 0;
      if (drop.length) changed = true;
      live = live.filter((i) => on[i]);
    }
  }

  // Walk the center lines. At a crossing, carry on in the straightest direction, as a pen would.
  const used = new Uint8Array(W * H);
  const xy = (i) => [i % W, Math.floor(i / W)];
  const next = (i) => ring.map((o) => i + o).filter((n) => on[n] && !used[n]);
  const degree = (i) => ring.reduce((sum, o) => sum + on[i + o], 0);
  function walk(start) {
    const path = [start];
    used[start] = 1;
    for (let at = start; ; ) {
      let options = next(at);
      if (!options.length) {
        // Hop over pixels already used by a line being crossed.
        if (path.length < 8) break;
        const [x, y] = xy(at);
        const [bx, by] = xy(path[Math.max(0, path.length - 9)]);
        const l = Math.hypot(x - bx, y - by) || 1;
        let best = null;
        let score = 0.8;
        for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
          const n = (y + dy) * W + x + dx;
          const d = Math.hypot(dx, dy);
          if (d < 2 || !on[n] || used[n]) continue;
          const s = (dx * (x - bx) + dy * (y - by)) / (l * d);
          if (s > score) [score, best] = [s, n];
        }
        if (best === null) break;
        options = [best];
      }
      const [x, y] = xy(at);
      const [bx, by] = xy(path[Math.max(0, path.length - 9)]);
      const ahead = (n) => {
        const [nx, ny] = xy(n);
        return ((nx - x) * (x - bx) + (ny - y) * (y - by)) / Math.hypot(nx - x, ny - y);
      };
      options.sort((a, b) => ahead(b) - ahead(a));
      at = options[0];
      used[at] = 1;
      path.push(at);
    }
    return path;
  }
  const paths = [];
  const starts = live.filter((i) => degree(i) === 1);
  for (const i of [...starts, ...live]) {
    if (used[i]) continue;
    const back = walk(i);
    // From the middle of a line, go the other way too.
    const rest = next(i).length ? walk(next(i)[0]) : [];
    paths.push([...rest.reverse(), ...back]);
  }

  /** Evens out pixel steps, then keeps only the points the curve needs. */
  function clean(path) {
    let points = path.map(xy);
    for (let round = 0; round < 3; round++) {
      points = points.map((p, i) => {
        const r = Math.min(4, i, points.length - 1 - i);
        let [sx, sy] = [0, 0];
        for (let k = -r; k <= r; k++) {
          sx += points[i + k][0];
          sy += points[i + k][1];
        }
        return [sx / (2 * r + 1), sy / (2 * r + 1)];
      });
    }
    const keep = (from, to) => {
      let far = 0;
      let index = 0;
      const [ax, ay] = points[from];
      const [bx, by] = points[to];
      const l = Math.hypot(bx - ax, by - ay) || 1;
      for (let i = from + 1; i < to; i++) {
        const d = Math.abs((bx - ax) * (ay - points[i][1]) - (ax - points[i][0]) * (by - ay)) / l;
        if (d > far) [far, index] = [d, i];
      }
      return far > 0.55 ? [...keep(from, index), ...keep(index, to).slice(1)] : [points[from], points[to]];
    };
    return keep(0, points.length - 1);
  }

  return paths
    .filter((path) => path.length > 13)
    .map((path) => {
      const weights = path.map((i) => edge[i]).sort((a, b) => a - b);
      const ink = path.reduce((sum, i) => sum + depth[i], 0) / path.length;
      return { points: clean(path), size: path.length, weight: weights[Math.floor(weights.length * 0.5)] * 2, ink };
    });
}

const ends = (s) => [s.points[0], s.points.at(-1)];

/** Puts strokes in drawing order, starting at the top left and always moving on to the closest line. */
export function inOrder(strokes) {
  strokes = [...strokes];
  const ordered = [];
  let hand = [0, 0];
  while (strokes.length) {
    let best = { cost: Infinity };
    strokes.forEach((s, index) => {
      ends(s).forEach((p, end) => {
        const cost = Math.hypot(p[0] - hand[0], p[1] - hand[1]) + 0.1 * p[1] - Math.min(60, s.size * 0.12);
        if (cost < best.cost) best = { cost, index, end };
      });
    });
    const [s] = strokes.splice(best.index, 1);
    if (best.end) s.points.reverse();
    ordered.push(s);
    hand = s.points.at(-1);
  }
  return ordered;
}
