"use client";

import { sayItem } from "@/lib/say-item";
import CommandPic from "./CommandPic";
import type { Command } from "./CommandMatch";
import Icon from "../../Icon";
import "./wizard.css";
import "./commands.css";

export type LearnCommand = Command & { when?: string; gesture?: string };

/** The content of a section to read and learn: each command with its picture, the Bengali, Banglish and English together,
 *  when a child hears it, and how to show it with the body. Tap a card to hear it. This comes before the games. */
export default function CommandLearn({ commands, intro, cardsHref }: { commands: LearnCommand[]; intro?: string; cardsHref?: string }) {
  return (
    <div className="wiz cm cx">
      <h2 className="cx-h">Learn the commands</h2>
      {intro && <p className="wz-lede">{intro}</p>}
      <ol className="cx-learn">
        {commands.map((c, n) => (
          <li key={c.id} className="cx-lcard">
            <div className="cx-lpic"><CommandPic cmd={c} /></div>
            <div className="cx-ltext">
              <p className="cx-lnum" aria-hidden>{n + 1}</p>
              <p className="cx-do-bn" lang="bn">{c.bn}</p>
              <p className="cx-do-ro">{c.ro}</p>
              <p className="cx-do-en">{c.en}</p>
              {c.when && <p className="cx-lwhen"><b>You hear it:</b> {c.when}</p>}
              {c.gesture && <p className="cx-lwhen"><b>Show it:</b> {c.gesture}</p>}
              <button type="button" className="cx-hear-btn" onClick={() => sayItem(c.id, c.bn, c.audio)} aria-label={`Hear: ${c.bn}, ${c.en}`}><Icon name="sound" size={30} /><span>Hear it</span></button>
            </div>
          </li>
        ))}
      </ol>
      <p className="wz-lede">Ready? Try <b>Drag &amp; match</b>, <b>Listen &amp; pick</b> and <b>Do it!</b> next.{cardsHref && <> Or open the <a href={cardsHref}>command cards</a> and the <b>What do I say?</b> quiz.</>}</p>
    </div>
  );
}
