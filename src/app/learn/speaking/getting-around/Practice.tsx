"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { TRound } from "@/data/sentence-tiles";
import { sayRoute, type RoadMap, type Route } from "@/lib/directions";
import { shuffle } from "@/lib/tiles";
import { speak } from "@/lib/speak";
import { finishDirections } from "../../../actions";
import Icon from "../../Icon";
import { useRoman } from "../../Roman";
import { Round as TilesRound } from "../../grammar/sentence-tiles/TilesRunner";
import MapView, { type Mark } from "./MapView";

type Best = Record<string, { score: number; total: number }>;
type Pick = { route: string; others: [string, string] };

function Directions({ route }: { route: Route }) {
  const { roman } = useRoman();
  const s = sayRoute(route);
  return (
    <div className="ga-say card-static">
      <p className="ga-say-bn" lang="bn">{s.bn}</p>
      {roman && <p className="ga-say-ro">{s.ro}</p>}
      <p className="ga-say-en gloss">{s.en}</p>
      <button type="button" className="btn ghost small" onClick={() => speak(s.bn)}><Icon name="sound" size={18} /> Hear it</button>
    </div>
  );
}

function Done({ score, total, missed, again, next, back }: { score: number; total: number; missed: React.ReactNode; again: () => void; next?: { title: string; go: () => void }; back: () => void }) {
  return (
    <div className="card-static tl-done" role="status">
      <h2>You got {score} of {total} right the first time</h2>
      {missed}
      <div className="sb-actions">
        <button type="button" className="btn" onClick={again}>Do this round again</button>
        {next && <button type="button" className="btn ghost" onClick={next.go}>Next round: {next.title}</button>}
        <button type="button" className="btn ghost" onClick={back}>All rounds</button>
      </div>
    </div>
  );
}

/** Round 1: read or hear the directions, then tap the place where you end up. */
function FollowRound({ items, maps, onFinish, again, next, back }: { items: Route[]; maps: RoadMap[]; onFinish: (s: number, t: number) => void; again: () => void; next?: { title: string; go: () => void }; back: () => void }) {
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [first, setFirst] = useState<Record<string, boolean>>({});
  const reported = useRef(false);
  const { roman } = useRoman();
  const route = items[i];
  if (!route) {
    const score = items.filter((r) => first[r.id]).length;
    if (!reported.current) { reported.current = true; onFinish(score, items.length); }
    const missed = items.filter((r) => !first[r.id]);
    return <Done score={score} total={items.length} again={again} next={next} back={back} missed={missed.length ? (
      <><p>Here are the ones to look at again.</p><ul className="tl-missed">{missed.map((r) => { const m = maps.find((x) => x.id === r.map)!; const p = m.places.find((x) => x.id === r.to)!; return <li key={r.id}><b lang="bn">{sayRoute(r).bn}</b><br /><span className="gloss">{sayRoute(r).en}</span> You end up at the <b>{p.en}</b> (<span lang="bn">{p.label.join(" ")}</span>).</li>; })}</ul></>
    ) : <p>A perfect round.</p>} />;
  }
  const map = maps.find((m) => m.id === route.map)!;
  const place = map.places.find((p) => p.id === route.to)!;
  const marks: Record<string, Mark> = chosen ? (chosen === route.to ? { [route.to]: "right" } : { [chosen]: "wrong", [route.to]: "target" }) : {};
  const pick = (id: string) => {
    if (chosen) return;
    setChosen(id);
    setFirst((f) => ({ ...f, [route.id]: id === route.to }));
  };
  return (
    <div className="ga-round">
      <p className="muted">{i + 1} of {items.length}</p>
      <div className="bar" aria-hidden><div style={{ width: `${(i / items.length) * 100}%` }} /></div>
      <h3 className="tl-prompt">Follow the directions. Tap the place where you end up.</h3>
      <Directions route={route} />
      <figure className="ga-fig">
        <MapView map={map} route={chosen ? route : undefined} marks={marks} onPlace={chosen ? undefined : pick} label={`${map.title}: tap the place where you end up`} />
        <figcaption className="muted"><span className="ga-you" aria-hidden /> You start here, facing the arrow.</figcaption>
      </figure>
      {chosen && (
        <div role="status">
          <p className={"tl-verdict " + (chosen === route.to ? "ok" : "no")}>
            {chosen === route.to ? "Correct!" : "Not quite."} You end up at the <b>{place.en}</b> (<span lang="bn">{place.label.join(" ")}</span>{roman && <>, {place.ro}</>}). The blue line shows the way.
          </p>
          <button type="button" className="btn" onClick={() => { setChosen(null); setI(i + 1); }}>{i + 1 >= items.length ? "See my score" : "Next"}</button>
        </div>
      )}
    </div>
  );
}

/** Round 2: a route is drawn on the map. Pick the directions that match it. */
function PickRound({ items, routes, maps, onFinish, again, next, back }: { items: Pick[]; routes: Route[]; maps: RoadMap[]; onFinish: (s: number, t: number) => void; again: () => void; next?: { title: string; go: () => void }; back: () => void }) {
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [first, setFirst] = useState<Record<string, boolean>>({});
  const reported = useRef(false);
  const { roman } = useRoman();
  const r = (id: string) => routes.find((x) => x.id === id)!;
  const item = items[i];
  const options = useMemo(() => (item ? shuffle([item.route, ...item.others]) : []), [item]);
  if (!item) {
    const score = items.filter((p) => first[p.route]).length;
    if (!reported.current) { reported.current = true; onFinish(score, items.length); }
    const missed = items.filter((p) => !first[p.route]);
    return <Done score={score} total={items.length} again={again} next={next} back={back} missed={missed.length ? (
      <><p>Here are the ones to look at again.</p><ul className="tl-missed">{missed.map((p) => <li key={p.route}><b lang="bn">{sayRoute(r(p.route)).bn}</b>{roman && <> <span className="tl-ro">{sayRoute(r(p.route)).ro}</span></>}<br /><span className="gloss">{sayRoute(r(p.route)).en}</span></li>)}</ul></>
    ) : <p>A perfect round.</p>} />;
  }
  const route = r(item.route);
  const map = maps.find((m) => m.id === route.map)!;
  return (
    <div className="ga-round">
      <p className="muted">{i + 1} of {items.length}</p>
      <div className="bar" aria-hidden><div style={{ width: `${(i / items.length) * 100}%` }} /></div>
      <h3 className="tl-prompt">Which directions match the blue line to the flag?</h3>
      <figure className="ga-fig">
        <MapView map={map} route={route} flag={route.to} label={`${map.title}: a route to the flag`} />
        <figcaption className="muted"><span className="ga-you" aria-hidden /> You start here, facing the arrow.</figcaption>
      </figure>
      <ul className="ga-opts">
        {options.map((id) => {
          const s = sayRoute(r(id));
          const state = !chosen ? "" : id === item.route ? " is-right" : id === chosen ? " is-wrong" : "";
          return (
            <li key={id}>
              <button type="button" className={"ga-opt" + state} disabled={!!chosen} onClick={() => { setChosen(id); setFirst((f) => ({ ...f, [item.route]: id === item.route })); }}>
                <span lang="bn" className="ga-opt-bn">{s.bn}</span>
                {roman && <span className="ga-opt-ro">{s.ro}</span>}
                {chosen && <span className="ga-opt-en">{s.en} <em>(to the {map.places.find((p) => p.id === r(id).to)!.en})</em></span>}
              </button>
            </li>
          );
        })}
      </ul>
      {chosen && (
        <div role="status">
          <p className={"tl-verdict " + (chosen === item.route ? "ok" : "no")}>{chosen === item.route ? "Correct!" : "Not quite. The green one matches the blue line."}</p>
          <button type="button" className="btn" onClick={() => { setChosen(null); setI(i + 1); }}>{i + 1 >= items.length ? "See my score" : "Next"}</button>
        </div>
      )}
    </div>
  );
}

/** The three rounds of the "Getting around" practice. Seventy percent in every round completes the lesson. */
export default function Practice({ maps, routes, follow, pick, build, best: initial, passPct }: {
  maps: RoadMap[]; routes: Route[]; follow: string[]; pick: Pick[]; build: TRound; best: Best; passPct: number;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [best, setBest] = useState(initial);
  const [run, setRun] = useState(0);
  const rounds = [
    { id: "follow", title: "Follow the directions", blurb: "Read or hear the directions, then tap the place where you end up.", total: follow.length, unit: "routes" },
    { id: "pick", title: "Which directions fit?", blurb: "A route is drawn on the map. Pick the directions that describe it.", total: pick.length, unit: "routes" },
    { id: "build", title: "Build the sentence", blurb: "Build a direction or a question from word tiles.", total: build.items.length, unit: "sentences" },
  ];
  const open = rounds.find((r) => r.id === openId) ?? null;
  const finish = useCallback((roundId: string, score: number, total: number) => {
    void finishDirections(roundId, score, total);
    setBest((b) => (!b[roundId] || b[roundId].score < score ? { ...b, [roundId]: { score, total } } : b));
  }, []);

  if (!open) {
    return (
      <div>
        <p className="g-p">Three rounds. Score {passPct} percent or more in every round to complete the lesson.</p>
        <ul className="sb-rounds">
          {rounds.map((r) => {
            const b = best[r.id];
            const ok = b && b.score >= Math.ceil((r.total * passPct) / 100);
            return (
              <li key={r.id}>
                <button type="button" className="sb-round" onClick={() => setOpenId(r.id)}>
                  <b>{r.title}</b><span>{r.blurb}</span>
                  <small>{b ? <>{ok ? "✓ " : ""}Best {b.score} of {b.total}</> : `${r.total} ${r.unit}`}</small>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
  const idx = rounds.findIndex((r) => r.id === open.id);
  const nextRound = rounds[idx + 1];
  const common = {
    onFinish: (s: number, t: number) => finish(open.id, s, t),
    again: () => setRun((n) => n + 1),
    next: nextRound ? { title: nextRound.title, go: () => setOpenId(nextRound.id) } : undefined,
    back: () => setOpenId(null),
  };
  return (
    <div>
      <p><button type="button" className="btn ghost small" onClick={() => setOpenId(null)}>← All rounds</button></p>
      <h3 className="ga-round-title">{open.title}</h3>
      <p className="muted">{open.blurb}</p>
      {open.id === "follow" && <FollowRound key={`f${run}`} items={follow.map((id) => routes.find((r) => r.id === id)!)} maps={maps} {...common} />}
      {open.id === "pick" && <PickRound key={`p${run}`} items={pick} routes={routes} maps={maps} {...common} />}
      {open.id === "build" && <TilesRound key={`b${run}`} round={build} onFinish={common.onFinish} onBack={common.back} />}
    </div>
  );
}
