// "Getting around": the map and route rules. Pure functions, no content: the maps and routes live in src/data/directions.ts.
// A map is a small grid of roads. Places stand beside a road. A route is a list of steps (go, turn, stop at a place), and
// `walk` follows it on the map, so the tests can prove that what the Bengali says is what the drawing shows.

export type Dir = "N" | "E" | "S" | "W";
export type Pt = [number, number];
export type Edge = [Pt, Pt];

export type MapPlace = {
  id: string;
  /** Bengali name, one or two lines on the map. */
  label: [string] | [string, string];
  ro: string;
  en: string;
  /** The road it stands beside: its two end points. */
  edge: Edge;
  /** Which side of that road it stands on, on the drawing: N is up. */
  side: Dir;
};
export type RoadMap = {
  id: string;
  title: string;
  bn: string;
  en: string;
  /** Width and height of one block in the drawing. */
  cw: number;
  ch: number;
  roads: Edge[];
  places: MapPlace[];
  start: Pt;
  /** The way you face at the start. */
  heading: Dir;
};

export type Move = { m: "go"; n: number } | { m: "L" } | { m: "R" };
export type RouteStep = {
  bn: string; ro: string; en: string;
  /** What the walker does at this step. The last step has none and says where the place is instead. */
  do?: Move;
  /** Places the step passes (and which hand they are on), said in its text. */
  sees?: { place: string; side: "L" | "R" }[];
  /** The last step: the place you are looking for, and which hand it is on. */
  end?: { place: string; side: "L" | "R" };
};
export type Route = { id: string; map: string; /** The place you end up at. */ to: string; /** What the person asked for, in English. */ asks: string; steps: RouteStep[] };

export const VEC: Record<Dir, Pt> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
export const LEFT: Record<Dir, Dir> = { N: "W", W: "S", S: "E", E: "N" };
export const RIGHT: Record<Dir, Dir> = { N: "E", E: "S", S: "W", W: "N" };

export const PLACE_W = 80;
export const PLACE_H = 36;
const GAP = 10;

const key = (a: Pt, b: Pt) => { const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? [a, b] : [b, a]; return `${p[0]},${p[1]}-${q[0]},${q[1]}`; };
export const edgeKey = (e: Edge) => key(e[0], e[1]);
export const px = (m: RoadMap, p: Pt): Pt => [p[0] * m.cw, p[1] * m.ch];

/** The drawn rectangle of a place. */
export function placeRect(m: RoadMap, p: MapPlace) {
  const [a, b] = p.edge;
  const [ax, ay] = px(m, a); const [bx, by] = px(m, b);
  const mx = (ax + bx) / 2; const my = (ay + by) / 2;
  const vertical = a[0] === b[0];
  let x: number; let y: number;
  if (vertical) { x = p.side === "E" ? ax + GAP : ax - GAP - PLACE_W; y = my - PLACE_H / 2; }
  else { x = mx - PLACE_W / 2; y = p.side === "S" ? ay + GAP : ay - GAP - PLACE_H; }
  return { x, y, w: PLACE_W, h: PLACE_H };
}

/** The side of the walker a place is on, when the walker goes along its road in direction `heading`. */
export function sideOf(p: MapPlace, heading: Dir): "L" | "R" | null {
  if (p.side === LEFT[heading]) return "L";
  if (p.side === RIGHT[heading]) return "R";
  return null;
}

export type Walk = {
  error?: string;
  /** Every point the walker stands on, from the start. */
  points: Pt[];
  /** The roads walked in each step (empty for a turn). */
  stepEdges: { edge: Edge; heading: Dir }[][];
  last?: { edge: Edge; heading: Dir };
};

/** Follow a route on a map. */
export function walk(m: RoadMap, route: Route): Walk {
  const roads = new Set(m.roads.map(edgeKey));
  let pos: Pt = [...m.start]; let h: Dir = m.heading;
  const points: Pt[] = [[...pos]]; const stepEdges: Walk["stepEdges"] = []; let last: Walk["last"];
  for (const [i, s] of route.steps.entries()) {
    const here: { edge: Edge; heading: Dir }[] = [];
    if (s.do?.m === "go") {
      for (let k = 0; k < s.do.n; k++) {
        const next: Pt = [pos[0] + VEC[h][0], pos[1] + VEC[h][1]];
        if (!roads.has(key(pos, next))) return { error: `step ${i + 1}: there is no road from ${pos} heading ${h}`, points, stepEdges, last };
        here.push({ edge: [pos, next], heading: h }); last = { edge: [pos, next], heading: h };
        pos = next; points.push([...pos]);
      }
    } else if (s.do) {
      h = s.do.m === "L" ? LEFT[h] : RIGHT[h];
      const next: Pt = [pos[0] + VEC[h][0], pos[1] + VEC[h][1]];
      if (!roads.has(key(pos, next))) return { error: `step ${i + 1}: after turning ${s.do.m} at ${pos} there is no road heading ${h}`, points, stepEdges, last };
    }
    stepEdges.push(here);
  }
  return { points, stepEdges, last };
}

/** Does a straight road cross a rectangle? (Roads and places must never overlap on the drawing.) */
export function roadHitsRect(m: RoadMap, e: Edge, r: { x: number; y: number; w: number; h: number }) {
  const [ax, ay] = px(m, e[0]); const [bx, by] = px(m, e[1]);
  const x0 = Math.min(ax, bx); const x1 = Math.max(ax, bx); const y0 = Math.min(ay, by); const y1 = Math.max(ay, by);
  const pad = 7; // half the drawn width of a road
  return x1 + pad > r.x && x0 - pad < r.x + r.w && y1 + pad > r.y && y0 - pad < r.y + r.h;
}

export const rectsOverlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The viewBox that holds every road and place with some room. */
export function viewBoxOf(m: RoadMap) {
  const pts: Pt[] = m.roads.flatMap((e) => [px(m, e[0]), px(m, e[1])]);
  let x0 = Math.min(...pts.map((p) => p[0])) - 14; let x1 = Math.max(...pts.map((p) => p[0])) + 14;
  let y0 = Math.min(...pts.map((p) => p[1])) - 14; let y1 = Math.max(...pts.map((p) => p[1])) + 14;
  for (const p of m.places) { const r = placeRect(m, p); x0 = Math.min(x0, r.x - 6); x1 = Math.max(x1, r.x + r.w + 6); y0 = Math.min(y0, r.y - 6); y1 = Math.max(y1, r.y + r.h + 6); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** The whole sentence of directions. */
export const sayRoute = (r: Route) => ({ bn: r.steps.map((s) => s.bn).join(" "), ro: r.steps.map((s) => s.ro).join(" "), en: r.steps.map((s) => s.en).join(" ") });
