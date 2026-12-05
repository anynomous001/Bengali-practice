"use client";

import { useEffect, useMemo, useState } from "react";
import { doItOrder, stepCard } from "@/lib/commands-activities";
import { sayItem } from "@/lib/say-item";
import { GameButton, Toggle } from "./Wizard";
import CommandPic from "./CommandPic";
import type { Command } from "./CommandMatch";
import Icon from "../../Icon";
import "./wizard.css";
import "./commands.css";

/** "Do it!" action cards for tutor-led or parent-led movement play. There is no score and nothing to get wrong. */
export default function DoIt({ commands }: { commands: Command[] }) {
  const byId = useMemo(() => new Map(commands.map((c) => [c.id, c])), [commands]);
  const [order, setOrder] = useState<string[]>(() => commands.map((c) => c.id)); // in the list's order first, so the server and browser agree
  const [shuffleOn, setShuffleOn] = useState(false);
  const [i, setI] = useState(0);
  const [words, setWords] = useState(true);
  const count = order.length;
  const cmd = byId.get(order[i])!;
  const say = () => sayItem(cmd.id, cmd.bn, cmd.audio);
  const go = (by: 1 | -1) => setI((n) => stepCard(n, count, by));
  const reorder = (on: boolean) => { setShuffleOn(on); setOrder(doItOrder(commands.map((c) => c.id), on)); setI(0); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea, select")) return;
      if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [count]);

  return (
    <div className="wiz cm cx">
      <h2 className="cx-h">Do it!</h2>
      <p className="wz-lede">For a grown-up and a child together. Say the command in Bengali, show it with your body, and let the child do it. Then swap: the child says it and you do it.</p>
      <div className="wz-toggles">
        <Toggle label="Shuffle the cards" checked={shuffleOn} onChange={reorder} />
        <Toggle label="Show the words" checked={words} onChange={setWords} />
      </div>
      <article className="cx-do" aria-label={`Action card ${i + 1} of ${count}`}>
        <div className="cx-do-pic"><CommandPic cmd={cmd} /></div>
        <div className="cx-do-text">
          {words && (
            <>
              <p className="cx-do-bn" lang="bn">{cmd.bn}</p>
              <p className="cx-do-ro">{cmd.ro}</p>
              <p className="cx-do-en">{cmd.en}</p>
            </>
          )}
          <button type="button" className="cx-hear-btn" onClick={say} aria-label={`Hear: ${cmd.en}`}><Icon name="sound" size={36} /><span>Hear it</span></button>
          <p className="cx-now" role="status">Now do it!</p>
        </div>
      </article>
      <div className="cx-nav">
        <GameButton kind="ghost" onClick={() => go(-1)} disabled={i === 0}>← Back</GameButton>
        <span className="cx-count">{i + 1} of {count}</span>
        <GameButton kind="primary" onClick={() => go(1)} disabled={i === count - 1}>Next →</GameButton>
      </div>
      {i === count - 1 && <p className="wz-lede">That was the last card. <button type="button" className="wz-link" onClick={() => setI(0)}>Start again</button></p>}
    </div>
  );
}
