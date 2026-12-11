"use client";

import { useCallback, useRef, useState } from "react";
import type { TItem, TRound } from "@/data/sentence-tiles";
import { speak } from "@/lib/speak";
import { finishTiles } from "../../../actions";
import Icon from "../../Icon";
import { useRoman } from "../../Roman";
import SentenceTiles from "../../SentenceTiles";

type Best = Record<string, { score: number; total: number }>;
const sentence = (a: TItem["answers"][number]) => a.words.map((w) => w.bn).join(" ") + a.mark;

/** The right sentence after Check: Bengali, romanization (follows the switch), English, and a button to hear it. */
function Answer({ item, matched }: { item: TItem; matched: number }) {
  const { roman } = useRoman();
  const a = item.answers[Math.max(0, matched)];
  return (
    <div className="tl-answer">
      <p className="tl-bn" lang="bn">{sentence(a)}</p>
      {roman && <p className="tl-ro">{a.words.map((w) => w.ro).join(" ")}</p>}
      <p className="tl-en gloss">{item.en}</p>
      <button type="button" className="btn ghost small" onClick={() => speak(sentence(a))}><Icon name="sound" size={18} /> Hear it</button>
    </div>
  );
}

export function Round({ round, onFinish, onBack, next }: { round: TRound; onFinish: (score: number, total: number) => void; onBack: () => void; next?: { title: string; go: () => void } }) {
  const [i, setI] = useState(0);
  const [first, setFirst] = useState<Record<string, boolean>>({});   // item id -> built right on the first check
  const [attempt, setAttempt] = useState(0);
  const [verdict, setVerdict] = useState<"right" | "wrong" | "shown" | null>(null);
  const reported = useRef(false);
  const items = round.items;
  const item = items[i];
  const finished = i >= items.length;
  const score = items.filter((it) => first[it.id]).length;

  const result = useCallback((r: { ok: boolean; tries: number; shown: boolean }) => {
    setVerdict(r.shown ? "shown" : r.ok ? "right" : "wrong");
    setFirst((f) => (item.id in f ? f : { ...f, [item.id]: r.ok && r.tries === 1 && !r.shown }));
  }, [item]);

  if (finished) {
    if (!reported.current) { reported.current = true; onFinish(score, items.length); }
    const missed = items.filter((it) => !first[it.id]);
    return (
      <div className="card-static tl-done" role="status">
        <h2>You built {score} of {items.length} right the first time</h2>
        <p>{missed.length ? "Here are the ones to look at again." : "A perfect round."}</p>
        {missed.length > 0 && <ul className="tl-missed">{missed.map((it) => <li key={it.id}><span className="gloss">{it.en}</span><br /><b lang="bn">{sentence(it.answers[0])}</b> <span className="tl-ro">{it.answers[0].words.map((w) => w.ro).join(" ")}</span></li>)}</ul>}
        <div className="sb-actions">
          <button type="button" className="btn" onClick={() => { reported.current = false; setI(0); setFirst({}); setVerdict(null); setAttempt((n) => n + 1); }}>Do this round again</button>
          {next && <button type="button" className="btn ghost" onClick={next.go}>Next round: {next.title}</button>}
          <button type="button" className="btn ghost" onClick={onBack}>All rounds</button>
        </div>
      </div>
    );
  }

  const canon = item.answers[0].words;
  return (
    <div className="tl">
      <p className="muted">{i + 1} of {items.length}</p>
      <div className="bar" aria-hidden><div style={{ width: `${(i / items.length) * 100}%` }} /></div>
      <h3 className="tl-prompt">Build this in Bengali:</h3>
      <p className="tl-q">{item.en}</p>
      <SentenceTiles key={`${item.id}-${attempt}`} words={[...canon, ...item.distractors]} accepted={item.answers.map((a) => a.words.map((w) => w.bn))} showAnswer onResult={result}
        emptyHint="Tap or drag the words here, in order." cls={{ btn: "btn", btnGhost: "btn ghost" }}
        reveal={({ status, matched }) => (
          <>
            <p className={"tl-verdict " + (status === "right" ? "ok" : "no")} role="status">{status === "right" ? "Correct!" : status === "shown" ? "Here is the answer." : "Not quite. Here is the right sentence. You can try again, or go on."}</p>
            <Answer item={item} matched={status === "right" ? matched : 0} />
            <button type="button" className="btn" onClick={() => { setVerdict(null); setI(i + 1); }}>{i + 1 >= items.length ? "See my score" : "Next"}</button>
          </>
        )} />
      <span hidden>{verdict}</span>
    </div>
  );
}

/** The round picker and the rounds of the "Build the sentence" lesson. */
export default function TilesRunner({ rounds, best: initial, passPct }: { rounds: TRound[]; best: Best; passPct: number }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [best, setBest] = useState(initial);
  const open = rounds.find((r) => r.id === openId) ?? null;
  const finish = useCallback((score: number, total: number) => {
    if (!open) return;
    void finishTiles(open.id, score, total);
    setBest((b) => (!b[open.id] || b[open.id].score < score ? { ...b, [open.id]: { score, total } } : b));
  }, [open]);

  if (!open) {
    return (
      <div>
        <p className="lede">Read the English, then build the Bengali from the word tiles. Score {passPct} percent or more in every round to complete the lesson.</p>
        <ul className="sb-rounds">
          {rounds.map((r) => {
            const b = best[r.id];
            const ok = b && b.score >= Math.ceil((r.items.length * passPct) / 100);
            return (
              <li key={r.id}>
                <button type="button" className="sb-round" onClick={() => setOpenId(r.id)}>
                  <b>{r.title}</b><span>{r.blurb}</span>
                  <small>{b ? <>{ok ? "✓ " : ""}Best {b.score} of {b.total}</> : `${r.items.length} sentences`}</small>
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
  return (
    <div>
      <p><button type="button" className="btn ghost small" onClick={() => setOpenId(null)}>← All rounds</button></p>
      <h2>{open.title}</h2>
      <p className="muted">{open.blurb}</p>
      <Round key={open.id} round={open} onFinish={finish} onBack={() => setOpenId(null)} next={nextRound ? { title: nextRound.title, go: () => setOpenId(nextRound.id) } : undefined} />
    </div>
  );
}
