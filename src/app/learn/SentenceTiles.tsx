"use client";

import { useEffect, useRef, useState } from "react";
import { checkTiles, makeBank, whichAccepted, type Tile, type TileCheck, type TileWord } from "@/lib/tiles";
import { useRoman } from "./Roman";

export type TilesResult = { ok: boolean; tries: number; shown: boolean; matched: number };
type Status = "idle" | "right" | "wrong" | "shown";

/** The one "build the sentence from word tiles" component (Duolingo-style). The learner taps or drags tiles from a word bank into the answer line,
 *  and taps a placed tile to send it back. The bank holds the words the answer needs plus distractors. `accepted` lists every right answer.
 *  mode "check": a Check button judges it, then `reveal` shows the right sentence. mode "auto": it judges by itself once enough tiles are placed. */
export default function SentenceTiles({
  words, accepted, mode = "check", reveal, onResult, wrongNote, showAnswer = false, emptyHint = "Tap or drag the words in order.", labels, cls = {}, renderTile,
}: {
  words: TileWord[];
  accepted: string[][];
  mode?: "check" | "auto";
  /** Shown under the tiles after Check (right or wrong) or Show answer. `matched` is the index of the accepted answer that was built (-1 if none). */
  reveal?: (r: { status: "right" | "wrong" | "shown"; matched: number }) => React.ReactNode;
  onResult?: (r: TilesResult) => void;
  /** Mode auto: the line shown when the sentence is complete but wrong. */
  wrongNote?: string;
  showAnswer?: boolean;
  emptyHint?: string;
  labels?: Partial<Record<"check" | "retry" | "clear" | "show", string>>;
  /** Class names, so a lesson can keep its own look: root, answer, bank, tile, placed, hint, actions, btn, btnGhost, note. */
  cls?: Partial<Record<"root" | "answer" | "bank" | "tile" | "placed" | "hint" | "actions" | "btn" | "btnGhost" | "note", string>>;
  renderTile?: (w: TileWord, roman: boolean) => React.ReactNode;
}) {
  const { roman } = useRoman();
  const [bank, setBank] = useState<Tile[] | null>(null);     // shuffled after mount, so the server and browser agree
  const [placed, setPlaced] = useState<string[]>([]);        // tile keys, in order
  const [status, setStatus] = useState<Status>("idle");
  const [tries, setTries] = useState(0);
  const [matched, setMatched] = useState(-1);
  const drag = useRef<string | null>(null);
  const byKey = new Map((bank ?? []).map((t) => [t.key, t]));
  const text = (keys: string[]) => keys.map((k) => byKey.get(k)!.word.bn);
  const minLen = Math.min(...accepted.map((a) => a.length));

  // The bank is shuffled after mount. A new item gets a new component (give it a key), so this runs once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setBank(makeBank(words, accepted)); }, []);
  if (!bank) return <div className={cls.root} aria-busy="true">Getting the words ready…</div>;

  const locked = status === "right" || status === "shown";
  const L = { check: "Check", retry: "Try again", clear: "Clear", show: "Show answer", ...labels };

  function judge(keys: string[], explicit: boolean) {
    const seq = text(keys);
    const r: TileCheck = checkTiles(seq, accepted);
    if (mode === "auto") {
      if (r === "correct") { const m = whichAccepted(seq, accepted); setStatus("right"); setMatched(m); setTries((t) => t + 1); onResult?.({ ok: true, tries: tries + 1, shown: false, matched: m }); }
      else if (r === "wrong" && keys.length >= minLen) { setStatus("wrong"); setTries((t) => t + 1); onResult?.({ ok: false, tries: tries + 1, shown: false, matched: -1 }); }
      else setStatus("idle");
      return;
    }
    if (!explicit) { setStatus("idle"); return; }
    const ok = r === "correct"; const m = ok ? whichAccepted(seq, accepted) : -1;
    setStatus(ok ? "right" : "wrong"); setMatched(m); setTries((t) => t + 1);
    onResult?.({ ok, tries: tries + 1, shown: false, matched: m });
  }
  function place(key: string, at?: number) {
    if (locked || placed.includes(key)) return;
    const next = placed.slice(); next.splice(at ?? next.length, 0, key);
    setPlaced(next); if (status === "wrong") setStatus("idle"); judge(next, false);
  }
  function unplace(key: string) {
    if (locked) return;
    const next = placed.filter((k) => k !== key);
    setPlaced(next); if (status === "wrong") setStatus("idle"); judge(next, false);
  }
  const clear = () => { if (!locked) { setPlaced([]); setStatus("idle"); } };
  const retry = () => { setPlaced([]); setStatus("idle"); };
  const show = () => { setStatus("shown"); onResult?.({ ok: false, tries, shown: true, matched: 0 }); };

  const face = (w: TileWord) => renderTile ? renderTile(w, roman) : (
    <><span lang="bn" className="st-bn">{w.bn}</span>{roman && w.ro && <span className="st-ro">{w.ro}</span>}</>
  );
  const tileCls = (extra = "") => `st-tile ${cls.tile ?? ""} ${extra}`.trim();
  const inBank = bank.filter((t) => !placed.includes(t.key));
  const btn = cls.btn ?? "btn small", ghost = cls.btnGhost ?? "btn ghost small";

  return (
    <div className={"st " + (cls.root ?? "")}>
      <div className={`st-answer ${cls.answer ?? ""} ${status === "right" ? "good" : status === "wrong" ? "bad" : ""}`} role="group" aria-label="Your sentence" aria-live="polite"
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const k = drag.current; drag.current = null; if (k && !placed.includes(k)) place(k); }}>
        {placed.length === 0 && <span className={`st-hint ${cls.hint ?? ""}`}>{emptyHint}</span>}
        {placed.map((k, n) => (
          <button key={k} type="button" disabled={locked} className={tileCls(`st-placed ${cls.placed ?? ""}`)} draggable={!locked}
            aria-label={`${byKey.get(k)!.word.bn}. Tap to move it back.`} onClick={() => unplace(k)}
            onDragStart={() => { drag.current = k; }} onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); const d = drag.current; drag.current = null; if (!d) return; if (placed.includes(d)) { const rest = placed.filter((x) => x !== d); rest.splice(n, 0, d); setPlaced(rest); judge(rest, false); } else place(d, n); }}>
            {face(byKey.get(k)!.word)}
          </button>
        ))}
      </div>
      <div className={`st-bank ${cls.bank ?? ""}`} role="group" aria-label="Words to choose from"
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const k = drag.current; drag.current = null; if (k && placed.includes(k)) unplace(k); }}>
        {inBank.map((t) => (
          <button key={t.key} type="button" disabled={locked} className={tileCls()} draggable={!locked} onClick={() => place(t.key)} onDragStart={() => { drag.current = t.key; }}>{face(t.word)}</button>
        ))}
        {inBank.length === 0 && <span className={`st-hint ${cls.hint ?? ""}`}>All the words are in your sentence.</span>}
      </div>
      {mode === "auto" && status === "wrong" && wrongNote && <p className={`st-note ${cls.note ?? ""}`} role="status">{wrongNote}</p>}
      <div className={`st-actions ${cls.actions ?? ""}`}>
        {mode === "check" && status === "idle" && <button type="button" className={btn} disabled={placed.length === 0} onClick={() => judge(placed, true)}>{L.check}</button>}
        {status === "wrong" && mode === "check" && <button type="button" className={btn} onClick={retry}>{L.retry}</button>}
        {!locked && (status !== "wrong" || mode === "auto") && placed.length > 0 && <button type="button" className={ghost} onClick={clear}>{L.clear}</button>}
        {showAnswer && !locked && <button type="button" className={ghost} onClick={show}>{L.show}</button>}
      </div>
      {reveal && status !== "idle" && (status !== "wrong" || mode === "check") && reveal({ status: status as "right" | "wrong" | "shown", matched })}
    </div>
  );
}
