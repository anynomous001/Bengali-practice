"use client";

import { useCallback, useState } from "react";
import type { SortRound } from "@/data/pronoun-sorter";
import { finishSorter } from "../../../actions";
import SortBoard from "../../SortBoard";

type Best = Record<string, { score: number; total: number }>;

/** The round picker and the sorter for the "Apni, tumi or tui?" lesson. */
export default function SorterRunner({ rounds, best: initial, passPct }: { rounds: SortRound[]; best: Best; passPct: number }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [best, setBest] = useState(initial);
  const open = rounds.find((r) => r.id === openId) ?? null;
  const finish = useCallback((score: number, total: number) => {
    if (!open) return;
    void finishSorter(open.id, score, total);
    setBest((b) => (!b[open.id] || b[open.id].score < score ? { ...b, [open.id]: { score, total } } : b));
  }, [open]);

  if (!open) {
    return (
      <div>
        <p className="lede">Five rounds. Score {passPct} percent or more in every round to complete the lesson.</p>
        <ul className="sb-rounds">
          {rounds.map((r) => {
            const b = best[r.id]; const total = r.mixed ?? r.cards.length;
            const ok = b && b.score >= Math.ceil((total * passPct) / 100);
            return (
              <li key={r.id}>
                <button type="button" className="sb-round" onClick={() => setOpenId(r.id)}>
                  <b>{r.title}</b><span>{r.blurb}</span>
                  <small>{b ? <>{ok ? "✓ " : ""}Best {b.score} of {b.total}</> : `${total} cards`}</small>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
  const idx = rounds.findIndex((r) => r.id === open.id);
  const next = rounds[idx + 1];
  return (
    <div>
      <p><button type="button" className="btn ghost small" onClick={() => setOpenId(null)}>← All rounds</button></p>
      <h2>{open.title}</h2>
      <p className="muted">{open.blurb}</p>
      <SortBoard key={open.id} cards={open.cards} columns={open.columns} size={open.mixed} onFinish={finish}
        extraActions={<>{next && <button type="button" className="btn ghost" onClick={() => setOpenId(next.id)}>Next round: {next.title}</button>}<button type="button" className="btn ghost" onClick={() => setOpenId(null)}>All rounds</button></>} />
    </div>
  );
}
