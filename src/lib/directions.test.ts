import { test } from "node:test";
import assert from "node:assert/strict";
import { edgeKey, placeRect, rectsOverlap, roadHitsRect, sayRoute, sideOf, walk } from "./directions";
import { GA_BUILD, GA_FOLLOW, GA_MAPS, GA_PICK, GA_ROUTES, GA_WORKED } from "../data/directions";

const mapOf = (id: string) => GA_MAPS.find((m) => m.id === id)!;
const routeOf = (id: string) => GA_ROUTES.find((r) => r.id === id)!;

test("every place stands beside a real road, and nothing on a map overlaps", () => {
  for (const m of GA_MAPS) {
    const roads = new Set(m.roads.map(edgeKey));
    assert.ok(m.roads.some((e) => e.some((p) => p[0] === m.start[0] && p[1] === m.start[1])), `${m.id}: the start is on a road`);
    assert.equal(new Set(m.places.map((p) => p.id)).size, m.places.length, `${m.id}: place ids are unique`);
    for (const p of m.places) {
      assert.ok(roads.has(edgeKey(p.edge)), `${m.id}/${p.id}: its road exists`);
      const r = placeRect(m, p);
      for (const e of m.roads) assert.ok(!roadHitsRect(m, e, r), `${m.id}/${p.id} overlaps a road`);
      for (const q of m.places) if (q.id < p.id) assert.ok(!rectsOverlap(r, placeRect(m, q)), `${m.id}: ${p.id} overlaps ${q.id}`);
    }
  }
});

test("every route can be walked on its map and ends beside its place, on the hand the Bengali says", () => {
  assert.ok(GA_ROUTES.length >= 12);
  assert.equal(new Set(GA_ROUTES.map((r) => r.id)).size, GA_ROUTES.length);
  for (const r of GA_ROUTES) {
    const m = mapOf(r.map);
    const wk = walk(m, r);
    assert.equal(wk.error, undefined, `${r.id}: ${wk.error}`);
    const end = r.steps[r.steps.length - 1];
    assert.ok(end.end && !end.do, `${r.id}: the last step says where the place is`);
    assert.ok(r.steps.slice(0, -1).every((s) => s.do && !s.end), `${r.id}: every step before the last one moves`);
    assert.equal(end.end!.place, r.to, `${r.id}: it ends at its place`);
    const place = m.places.find((p) => p.id === r.to)!;
    assert.ok(place, `${r.id}: the place exists`);
    assert.equal(edgeKey(wk.last!.edge), edgeKey(place.edge), `${r.id}: the last road walked is the place's road`);
    assert.equal(sideOf(place, wk.last!.heading), end.end!.side, `${r.id}: the place is on the hand the text says`);
    assert.ok(end.bn.includes(end.end!.side === "R" ? "ডান" : "বাঁ") && !end.bn.includes(end.end!.side === "R" ? "বাঁ" : "ডান"), `${r.id}: end text names the right hand`);
    r.steps.forEach((s, i) => {
      if (s.do?.m === "L") assert.ok(s.bn.includes("বাঁ") && !s.bn.includes("ডান"), `${r.id} step ${i + 1}: left turn`);
      if (s.do?.m === "R") assert.ok(s.bn.includes("ডান") && !s.bn.includes("বাঁ"), `${r.id} step ${i + 1}: right turn`);
      if (s.do?.m === "go") {
        const seen = s.sees ?? [];
        assert.equal(s.bn.includes("ডান"), seen.some((x) => x.side === "R"), `${r.id} step ${i + 1}: mentions right only if it sees something on the right`);
        assert.equal(s.bn.includes("বাঁ"), seen.some((x) => x.side === "L"), `${r.id} step ${i + 1}: mentions left only if it sees something on the left`);
        for (const x of seen) {
          const p = m.places.find((q) => q.id === x.place)!;
          assert.ok(p, `${r.id}: ${x.place} exists`);
          const hit = wk.stepEdges[i].find((e) => edgeKey(e.edge) === edgeKey(p.edge));
          assert.ok(hit, `${r.id} step ${i + 1}: walks past ${x.place}`);
          assert.equal(sideOf(p, hit!.heading), x.side, `${r.id} step ${i + 1}: ${x.place} is on the ${x.side}`);
          assert.ok(s.bn.includes(p.label.join(" ")) , `${r.id} step ${i + 1}: names ${x.place}`);
        }
        const ord = /(প্রথম|দ্বিতীয়|তৃতীয়) মোড় পর্যন্ত/.exec(s.bn);
        if (ord && i === 0) assert.equal(s.do.n, ["প্রথম", "দ্বিতীয়", "তৃতীয়"].indexOf(ord[1]) + 1, `${r.id}: the counted junction matches the blocks walked`);
      }
    });
  }
});

test("on each map the routes end at different places, and the lists of routes agree", () => {
  for (const m of GA_MAPS) {
    const rs = GA_ROUTES.filter((r) => r.map === m.id);
    assert.equal(new Set(rs.map((r) => r.to)).size, rs.length, `${m.id}: different places`);
    assert.equal(new Set(rs.map((r) => sayRoute(r).bn)).size, rs.length, `${m.id}: different sentences`);
  }
  assert.equal([...GA_WORKED, ...GA_FOLLOW].length, GA_ROUTES.length);
  assert.equal(new Set([...GA_WORKED, ...GA_FOLLOW]).size, GA_ROUTES.length);
  for (const p of GA_PICK) {
    const r = routeOf(p.route);
    assert.ok(GA_WORKED.includes(p.route));
    for (const o of p.others) { const x = routeOf(o); assert.equal(x.map, r.map, "wrong choices come from the same map"); assert.notEqual(x.to, r.to); }
    assert.notEqual(p.others[0], p.others[1]);
  }
});

test("the tile sentences hold their own words and the wrong tiles are not in the answer", () => {
  assert.equal(new Set(GA_BUILD.map((i) => i.id)).size, GA_BUILD.length);
  for (const it of GA_BUILD) {
    const key = (a: { words: { bn: string }[] }) => a.words.map((x) => x.bn).sort().join("|");
    assert.ok(it.answers.every((a) => key(a) === key(it.answers[0])), `${it.id}: other orders use the same words`);
    const own = new Set(it.answers.flatMap((a) => a.words.map((x) => x.bn)));
    assert.ok(it.distractors.every((d) => !own.has(d.bn)), `${it.id}: a wrong tile is not part of the answer`);
    assert.ok(it.answers[0].words.length >= 3);
  }
});
