"use client";

import Link from "next/link";
import { useState } from "react";
import type { PhraseGroup, Say, WordGroup } from "@/data/directions";
import { sayRoute, type RoadMap, type Route } from "@/lib/directions";
import { speak } from "@/lib/speak";
import Icon from "../../Icon";
import { useRoman } from "../../Roman";
import MapView from "./MapView";

function Lines({ items, cls = "" }: { items: Say[]; cls?: string }) {
  const { roman } = useRoman();
  return (
    <ul className={"g-exlist " + cls}>
      {items.map(([bn, ro, en]) => (
        <li key={bn}>
          <span lang="bn" className="g-ex-bn">{bn}</span>
          {roman && <span className="g-ro-line">{ro}</span>}
          <span className="g-en gloss">{en}</span>
        </li>
      ))}
    </ul>
  );
}

function Groups({ groups, cls }: { groups: (WordGroup | PhraseGroup)[]; cls?: string }) {
  return (
    <>
      {groups.map((g) => (
        <div key={g.title} className="g-ex">
          <h3>{g.title}</h3>
          {g.note && <p className="g-p ga-note">{g.note}</p>}
          <Lines items={g.items} cls={cls} />
        </div>
      ))}
    </>
  );
}

/** One map with its worked routes: pick a question, see the route drawn and the directions step by step. */
function WorkedMap({ map, routes }: { map: RoadMap; routes: Route[] }) {
  const { roman } = useRoman();
  const [id, setId] = useState(routes[0].id);
  const route = routes.find((r) => r.id === id) ?? routes[0];
  const all = sayRoute(route);
  return (
    <div className="ga-map card-static" id={`map-${map.id}`}>
      <h3 className="ga-map-title"><span lang="bn">{map.bn}</span> <span className="muted">{roman ? `${map.title} · ` : ""}{map.en}</span></h3>
      <div className="ga-asks" role="tablist" aria-label={`Questions on ${map.title}`}>
        {routes.map((r) => (
          <button key={r.id} type="button" role="tab" aria-selected={r.id === id} className={"ga-ask" + (r.id === id ? " on" : "")} onClick={() => setId(r.id)}>{r.asks}</button>
        ))}
      </div>
      <figure className="ga-fig">
        <MapView map={map} route={route} flag={route.to} label={`${map.title}: the way to ${route.to}`} />
        <figcaption className="muted"><span className="ga-you" aria-hidden /> You are here. The arrow shows the way you face. The blue line is the route.</figcaption>
      </figure>
      <ol className="ga-steps">
        {route.steps.map((s, i) => (
          <li key={i}>
            <span lang="bn" className="g-ex-bn">{s.bn}</span>
            {roman && <span className="g-ro-line">{s.ro}</span>}
            <span className="g-en gloss">{s.en}</span>
          </li>
        ))}
      </ol>
      <p><button type="button" className="btn ghost small" onClick={() => speak(all.bn)}><Icon name="sound" size={18} /> Hear all the directions</button></p>
      <details className="ga-legend">
        <summary>Places on this map</summary>
        <Lines items={map.places.map((p): Say => [p.label.join(" "), p.ro, p.en])} cls="ga-wordlist" />
      </details>
    </div>
  );
}

/** The reading part of "Getting around": words, how to ask, what people say, polite phrases, and three worked maps. */
export default function Reader({ words, afterPlace, ask, reply, polite, maps, routes, worked }: {
  words: WordGroup[]; afterPlace: Say[]; ask: PhraseGroup[]; reply: PhraseGroup[]; polite: PhraseGroup[];
  maps: RoadMap[]; routes: Route[]; worked: string[];
}) {
  const { roman } = useRoman();
  return (
    <>
      <header className="lesson-head">
        <h1 lang="bn" className="story-h1">পথ চলা</h1>
        <p className="muted">{roman ? "poth chola · " : ""}Getting around</p>
        <p className="lede">Ask the way, understand what people tell you, and follow a route on a map. You will use these words on a Kolkata street, in a market and at a railway station. Read each part, then practice at the bottom.</p>
      </header>

      <section id="sec-words" className="g-sec">
        <h2>The words you need</h2>
        <div className="g-section">
          <p className="g-p">In Bengali the direction comes first and the word for side comes after it: ডান দিকে (dan dike) is literally “right side-at”. A turn is a মোড় (mor): it is the word for a corner, a junction or a turning, all at once.</p>
          <Groups groups={words} cls="ga-wordlist" />
          <div className="g-ex">
            <h3>Words that follow a place</h3>
            <p className="g-p ga-note">Put the place first, add -এর (or -র), then the position word. After a place, থেকে and পর্যন্ত need nothing added.</p>
            <Lines items={afterPlace} />
          </div>
        </div>
      </section>

      <section id="sec-ask" className="g-sec">
        <h2>How to ask</h2>
        <div className="g-section"><Groups groups={ask} /></div>
      </section>

      <section id="sec-reply" className="g-sec">
        <h2>What people say back</h2>
        <div className="g-section"><Groups groups={reply} /></div>
      </section>

      <section id="sec-polite" className="g-sec">
        <h2>Polite words for a stranger</h2>
        <div className="g-section">
          <Groups groups={polite} />
          <p className="g-p">With a stranger always use <b>আপনি</b> (apni) and the polite ending <b>-ন</b>: যান, ঘুরুন, থামুন. To a friend of your own age you would say যাও (jao) and ঘোরো (ghoro). <Link href="/learn/grammar/apni-tumi-tui">Apni, tumi or tui?</Link> sorts out who gets which.</p>
        </div>
      </section>

      <section id="sec-maps" className="g-sec">
        <h2>Three maps, worked through</h2>
        <div className="g-section">
          <p className="g-p">On every map you stand at the round dot and face the way the arrow points. “Right” and “left” are always <b>your</b> right and left, as you walk. Pick a question to see the route drawn and the answer, one step at a time.</p>
          {maps.map((m) => <WorkedMap key={m.id} map={m} routes={routes.filter((r) => r.map === m.id && worked.includes(r.id))} />)}
        </div>
      </section>

      <section id="sec-roleplay" className="g-sec">
        <h2>Try it in a conversation</h2>
        <div className="g-section">
          <p className="g-p">When the words feel familiar, say them out loud in the role play <Link href="/learn/speaking/roleplay/directions">Asking the way</Link>: you stop a stranger, ask for the pharmacy, and check what you heard.</p>
        </div>
      </section>
    </>
  );
}
