"use client";

import { useEffect, useRef, useState } from "react";
import type { Say } from "@/data/pronoun-sorter";
import { dropCard, inTray, isSorted, newSort, scoreSort, type SortState } from "@/lib/sorter";
import BnText from "./BnText";
import Icon from "./Icon";
import { useRoman } from "./Roman";

export type BoardColumn = { id: string; bn: string; ro: string; en: string };
export type BoardCard = { id: string; person: Say; situation?: Say; answer: string; why: string; varies?: string };

/** A card sorter: drag a card into a column, or tap the card and then the column (phones and keyboards). A wrong drop explains why in one line.
 *  At the end it shows the score (right the first time) and the cards that were wrong. Reused by the pronoun sorter and by the helper-verb sort. */
export default function SortBoard({ cards, columns, size, onFinish, restartLabel = "Do this round again", extraActions }: {
  cards: BoardCard[]; columns: BoardColumn[]; size?: number;
  onFinish: (score: number, total: number) => void;
  restartLabel?: string; extraActions?: React.ReactNode;
}) {
  const { roman } = useRoman();
  const keys = cards.map((c) => ({ id: c.id, answer: c.answer }));
  const colIds = columns.map((c) => c.id);
  const byId = new Map(cards.map((c) => [c.id, c]));
  const [state, setState] = useState<SortState | null>(null);   // made after mount (random order), so the server and browser agree
  const [selected, setSelected] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [round, setRound] = useState(0);
  const dragId = useRef<string | null>(null);
  const reported = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setState(newSort(cards.map((c) => c.id), size)); setSelected(null); setMsg(null); reported.current = false; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [round]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const colName = (id: string) => columns.find((c) => c.id === id)!;
  const done = !!state && isSorted(state);
  const score = state ? scoreSort(state, keys, colIds) : null;
  useEffect(() => {
    if (done && score && !reported.current) { reported.current = true; onFinish(score.correct, score.total); }
  }, [done, score, onFinish]);

  function drop(cardId: string, columnId: string) {
    if (!state) return;
    const res = dropCard(state, keys, colIds, cardId, columnId);
    if (res.outcome === "ignored") return;
    setState(res.state); setSelected(null);
    const card = byId.get(cardId)!;
    if (res.outcome === "correct") {
      setMsg({ ok: true, text: `Yes: ${card.person.en} → ${colName(columnId).bn} (${colName(columnId).ro}).` });
    } else {
      setMsg({ ok: false, text: `Not ${colName(columnId).bn} (${colName(columnId).ro}). ${card.why}` });
      setShake(cardId);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setShake(null), 500);
    }
  }
  const pick = (id: string) => setSelected((s) => (s === id ? null : id));
  const colClick = (columnId: string) => { if (selected) drop(selected, columnId); };

  if (!state) return <p className="muted" aria-busy="true">Getting the cards ready…</p>;

  const tray = inTray(state);
  const placedIn = (colId: string) => state.order.filter((id) => state.placed[id] === colId);
  const sel = selected ? byId.get(selected) : null;

  function Face({ c }: { c: BoardCard }) {
    return (
      <>
        <span className="sb-person"><span lang="bn" className="sb-bn">{c.person.bn}</span>{roman && <span className="sb-ro">{c.person.ro}</span>}<span className="sb-en gloss">{c.person.en}</span></span>
        {c.situation && (
          <span className="sb-sit">
            <span lang="bn" className="sb-sit-bn">{c.situation.bn}</span>
            {roman && <span className="sb-ro">{c.situation.ro}</span>}
            <span className="sb-en gloss">{c.situation.en}</span>
          </span>
        )}
      </>
    );
  }

  if (done && score) {
    const missed = score.wrong.map((id) => byId.get(id)!).filter(Boolean);
    return (
      <div className="sb-done card-static" role="status">
        <h2>You got {score.correct} of {score.total} right the first time</h2>
        <p>{score.correct === score.total ? "A perfect round." : "Here are the ones to look at again."}</p>
        {missed.length > 0 && (
          <ul className="sb-missed">
            {missed.map((c) => {
              const first = state.first[c.id];
              return (
                <li key={c.id}>
                  <b lang="bn">{c.person.bn}</b>{roman && <span className="sb-ro"> {c.person.ro}</span>} <span className="gloss">({c.person.en})</span>
                  <span className="sb-fix"> You put it under <b lang="bn">{colName(first).bn}</b>. It goes under <b lang="bn">{colName(c.answer).bn}</b>{roman && <> ({colName(c.answer).ro})</>}.</span>
                  <span className="sb-why"> <BnText text={c.why} /></span>
                  {c.varies && <span className="sb-varies"> <b>Families differ:</b> <BnText text={c.varies} /></span>}
                </li>
              );
            })}
          </ul>
        )}
        <div className="sb-actions">
          <button type="button" className="btn" onClick={() => setRound((r) => r + 1)}>{restartLabel}</button>
          {extraActions}
        </div>
      </div>
    );
  }

  return (
    <div className="sb">
      <p className="sb-help">Drag each card under the right word, or tap a card and then tap the word. <b>{state.order.length - tray.length}</b> of {state.order.length} placed.</p>

      <div className="sb-layout">
      <section className="sb-tray" aria-label="Cards to sort">
        {tray.map((id) => {
          const c = byId.get(id)!;
          return (
            <button key={id} type="button" draggable aria-pressed={selected === id}
              className={"sb-card" + (selected === id ? " on" : "") + (shake === id ? " shake" : "")}
              onClick={() => pick(id)} onDragStart={(e) => { dragId.current = id; e.dataTransfer.setData("text/plain", id); setSelected(null); }} onDragEnd={() => { dragId.current = null; }}>
              <Face c={c} />
            </button>
          );
        })}
        {tray.length === 0 && <p className="muted">All the cards are placed.</p>}
      </section>

        <div className="sb-side">
        <div className="sb-dock">
          <p className="sb-status" role="status" aria-live="polite">
          {msg ? <span className={msg.ok ? "sb-ok" : "sb-no"}>{msg.ok ? <Icon name="check" size={16} /> : <Icon name="close" size={16} />} <BnText text={msg.text} /></span> : sel ? <>Placing <b lang="bn">{sel.person.bn}</b>. Now tap a word below.</> : "Choose a card."}
          </p>
          {sel && (
          <div className="sb-quick" role="group" aria-label={`Where does ${sel.person.en} go?`}>
            <span className="sb-quick-who"><b lang="bn">{sel.person.bn}</b> goes under:</span>
            {columns.map((col) => <button key={col.id} type="button" className="btn small" onClick={() => colClick(col.id)}><span lang="bn">{col.bn}</span>{roman && <small> {col.ro}</small>}</button>)}
          </div>
        )}
        </div>
      <div className="sb-cols" style={{ ["--cols" as string]: columns.length }}>
        {columns.map((col) => (
          <section key={col.id} className={"sb-col" + (selected ? " ready" : "")} aria-label={`${col.bn} ${col.en}`}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const id = dragId.current ?? e.dataTransfer.getData("text/plain"); if (id) drop(id, col.id); dragId.current = null; }}>
            <header>
              <h3 lang="bn">{col.bn}</h3>{roman && <span className="sb-ro">{col.ro}</span>}<span className="sb-en gloss">{col.en}</span>
            </header>
            <button type="button" className="sb-put" disabled={!selected} onClick={() => colClick(col.id)}
              aria-label={selected ? `Put ${sel?.person.en} under ${col.bn}` : `Choose a card first, then put it under ${col.bn}`}>
              {selected ? "Put it here" : "Drop a card here"}
            </button>
            <ul className="sb-placed">
              {placedIn(col.id).map((id) => <li key={id}><span lang="bn">{byId.get(id)!.person.bn}</span> <span className="gloss">{byId.get(id)!.person.en}</span></li>)}
            </ul>
          </section>
        ))}
      </div>
        </div>
      </div>
    </div>
  );
}
