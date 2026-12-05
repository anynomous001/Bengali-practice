"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { recordKidsSession } from "../../../actions";
import { answerListen, currentQuestion, isListenDone, newMixedRound, nextListen, type ListenState } from "@/lib/commands-activities";
import { sayItem } from "@/lib/say-item";
import { chime, nope } from "@/lib/sfx";
import { GameButton, Toggle } from "./Wizard";
import CommandPic from "./CommandPic";
import type { Command } from "./CommandMatch";
import Icon from "../../Icon";
import "./wizard.css";
import "./commands.css";

type Phase = "setup" | "run";
const say = (c: Command) => sayItem(c.id, c.bn, c.audio);

/** Listen and pick: the app says a command, the child taps the matching picture. No reading needed.
 *  `sections` are the ids of each section in the pool: one section for "Commands 2", both for "Mixed review". */
export default function ListenPick({ commands, sections, gameId, title, lede }: { commands: Command[]; sections: string[][]; gameId: string; title: string; lede: string }) {
  const byId = useMemo(() => new Map(commands.map((c) => [c.id, c])), [commands]);
  const total = new Set(sections.flat()).size;
  const sizes = [5, 10].filter((n) => n <= total);
  const [phase, setPhase] = useState<Phase>("setup");
  const [size, setSize] = useState(Math.min(5, total));
  const [four, setFour] = useState(false);
  const [showWords, setShowWords] = useState(false);
  const [sound, setSound] = useState(true);
  const [game, setGame] = useState<ListenState | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [note, setNote] = useState("");
  const saved = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  function start() {
    saved.current = false; setCelebrate(false); setNote(""); setShake(null);
    setGame(newMixedRound(sections, size, four ? 4 : 3));
    setPhase("run");
  }
  const q = game ? currentQuestion(game) : null;
  const cmd = q ? byId.get(q.id)! : null;

  // the phrase plays by itself when a question appears (the child has just tapped Start or Next, so the browser allows it)
  useEffect(() => { if (phase === "run" && cmd && !game?.answered) say(cmd); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [phase, game?.index, cmd?.id]);

  function tap(id: string) {
    if (!game) return;
    const res = answerListen(game, id);
    if (res.outcome === "ignored") return;
    setGame(res.state);
    if (res.outcome === "correct") {
      if (sound) chime();
      setNote(`Right! ${byId.get(id)!.en}.`);
      if (isListenDone(res.state)) {
        timers.current.push(setTimeout(() => setCelebrate(true), 900));
        if (!saved.current && res.state.questions.length >= 5) { saved.current = true; void recordKidsSession(gameId, res.state.questions.length); }
      }
    } else {
      if (sound) nope();
      setNote("Not that one. Listen again and try another picture.");
      setShake(id);
      timers.current.push(setTimeout(() => setShake((s) => (s === id ? null : s)), 500));
    }
  }
  const next = () => { if (game) { setGame(nextListen(game)); setNote(""); } };

  if (phase === "setup" || !game || !q || !cmd) {
    return (
      <div className="wiz cm cx">
        <h2 className="cx-h">{title}</h2>
        <p className="wz-lede">{lede}</p>
        <div className="cm-controls">
          <div className="cm-sizes" role="group" aria-label="Questions in a round">
            {sizes.map((n) => <button key={n} type="button" className="wz-tab" aria-pressed={size === n} onClick={() => setSize(n)}>{n} questions</button>)}
          </div>
          <div className="wz-toggles">
            <Toggle label="Four pictures to choose from (harder)" checked={four} onChange={setFour} />
            <Toggle label="Show the words after each answer" checked={showWords} onChange={setShowWords} />
            <Toggle label="Sounds" checked={sound} onChange={setSound} />
          </div>
        </div>
        <GameButton kind="primary" onClick={start}>Start listening</GameButton>
      </div>
    );
  }

  const done = isListenDone(game);
  return (
    <div className="wiz cm cx">
      <div className="wiz-head">
        <div>
          <h2 className="cx-h">{title}</h2>
          <p className="wz-lede">Listen, then tap the picture that matches.</p>
        </div>
        <p className="cm-score cx-stars" aria-label={`${game.stars} of ${game.questions.length} stars`}>
          {game.questions.map((_, i) => <span key={i} className={i < game.stars ? "on" : ""} aria-hidden>★</span>)}
        </p>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{note}</p>

      <div className="cx-hear">
        <button type="button" className="cx-hear-btn" onClick={() => say(cmd)} aria-label="Hear it again">
          <Icon name="sound" size={40} /><span>Hear it again</span>
        </button>
        <p className="cx-count">{game.index + 1} of {game.questions.length}</p>
      </div>

      <div className={"cx-choices n" + q.choices.length} role="group" aria-label="Pictures to choose from">
        {q.choices.map((id) => {
          const c = byId.get(id)!;
          const tried = game.wrong.includes(id);
          const right = game.answered && id === q.id;
          return (
            <button key={id} type="button" disabled={tried || game.answered}
              className={"cx-choice" + (shake === id ? " cm-shake" : "") + (tried ? " tried" : "") + (right ? " right" : "")}
              aria-label={`Picture: ${c.alt}${tried ? " (not this one)" : ""}`} onClick={() => tap(id)}>
              <CommandPic cmd={c} />
            </button>
          );
        })}
      </div>

      {game.answered && (
        <div className="cx-reward" role="status">
          <p className="cx-cheer"><Icon name="medal" size={26} /> <b>Shabash!</b> <span lang="bn">শাবাশ!</span></p>
          {showWords && (
            <p className="cx-phrase"><span className="cm-bn" lang="bn">{cmd.bn}</span> <span className="cm-ro">{cmd.ro}</span> <span className="cm-en">{cmd.en}</span></p>
          )}
          {!done && <GameButton kind="primary" onClick={next}>Next</GameButton>}
        </div>
      )}

      {celebrate && (
        <div className="wz-celebrate" role="dialog" aria-label="Round complete">
          <div className="wz-confetti" aria-hidden>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.18}s`, background: ["#ffd54a", "#7cf29a", "#ff8fa3", "#7ab8ff", "#c79bff", "#ffb066"][i % 6] }} />)}</div>
          <div className="wz-celebrate-box">
            <p className="wz-celebrate-bn" lang="bn">শাবাশ!</p>
            <p className="wz-celebrate-ro">shabash!</p>
            <p className="wz-celebrate-en">{game.stars} of {game.questions.length} stars.</p>
            <GameButton kind="primary" onClick={start}>New round</GameButton>
            <GameButton kind="ghost" onClick={() => setCelebrate(false)}>Look at the board</GameButton>
            <GameButton kind="ghost" onClick={() => { setCelebrate(false); setPhase("setup"); }}>Change settings</GameButton>
          </div>
        </div>
      )}
    </div>
  );
}
