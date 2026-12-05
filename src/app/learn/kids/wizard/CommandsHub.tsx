"use client";

import { useState } from "react";
import CommandMatch, { type Command } from "./CommandMatch";
import ListenPick from "./ListenPick";
import DoIt from "./DoIt";
import CommandLearn, { type LearnCommand } from "./CommandLearn";
import "./wizard.css";
import "./commands.css";

type Activity = "learn" | "match" | "listen" | "doit";
export type HubSection = {
  id: string; title: string; blurb: string; progressId: string; activities: Activity[];
  items: LearnCommand[]; intro?: string; cardsHref?: string; notes?: { heading: string; points: string[] };
};
const REVIEW = "review";
const ACTIVITY_LABEL: Record<Activity, string> = { learn: "Learn", match: "Drag & match", listen: "Listen & pick", doit: "Do it!" };
const ACTIVITY_HINT: Record<Activity, string> = { learn: "Read each command, hear it, see how to act it.", match: "Drag each picture onto its Bengali command.", listen: "Hear the command, tap the picture. No reading.", doit: "Act it out with a grown-up." };

/** The Commands screen: a switcher for the sections, a Mixed review across all of them, and the activities of each section. */
export default function CommandsHub({ sections, initialSection, initialActivity }: { sections: HubSection[]; initialSection?: string; initialActivity?: string }) {
  const hasReview = sections.length > 1;
  const valid = (id?: string) => id === REVIEW ? hasReview : sections.some((s) => s.id === id);
  const [sectionId, setSectionId] = useState<string>(valid(initialSection) ? initialSection! : sections[0].id);
  const section = sections.find((s) => s.id === sectionId);
  const [activity, setActivity] = useState<Activity>((section?.activities as string[] | undefined)?.includes(initialActivity ?? "") ? (initialActivity as Activity) : section?.activities[0] ?? "match");

  function show(id: string, act?: Activity) {
    const sec = sections.find((s) => s.id === id);
    const a = act ?? sec?.activities[0] ?? "match";
    setSectionId(id); setActivity(a);
    try { history.replaceState(null, "", `?s=${id}${id === REVIEW ? "" : `&a=${a}`}`); } catch { /* the address bar is only a convenience */ }
  }
  const all = sections.flatMap((s) => s.items);

  return (
    <div className="wiz cm cx-hub">
      <div className="wiz-head">
        <div>
          <a className="wiz-back" href="/learn/kids/games">← Spell School</a>
          <h1>Commands <small lang="bn">আদেশ</small></h1>
          <p className="wz-lede">Listen to what is said, show you understood, say it later.</p>
        </div>
      </div>

      <div className="wz-tabs cx-sections" role="tablist" aria-label="Command sections">
        {sections.map((s) => (
          <button key={s.id} type="button" role="tab" className="wz-tab" aria-selected={sectionId === s.id} onClick={() => show(s.id)}>{s.title}</button>
        ))}
        {hasReview && <button type="button" role="tab" className="wz-tab" aria-selected={sectionId === REVIEW} onClick={() => show(REVIEW)}>Mixed review</button>}
      </div>

      {section && (
        <>
          <p className="cx-blurb">{section.blurb}</p>
          {section.activities.length > 1 && (
            <div className="cx-acts" role="group" aria-label="Activities">
              {section.activities.map((a) => (
                <button key={a} type="button" className="cx-act" aria-pressed={activity === a} onClick={() => show(section.id, a)}>
                  <b>{ACTIVITY_LABEL[a]}</b><small>{ACTIVITY_HINT[a]}</small>
                </button>
              ))}
            </div>
          )}
          {/* the key restarts an activity when the section changes */}
          {activity === "learn" && section.activities.includes("learn") && <CommandLearn key={section.id} commands={section.items} intro={section.intro} cardsHref={section.cardsHref} />}
          {activity === "match" && section.activities.includes("match") && <CommandMatch key={section.id} commands={section.items} gameId={section.progressId} embedded />}
          {activity === "listen" && section.activities.includes("listen") && (
            <ListenPick key={section.id} commands={section.items} sections={[section.items.map((c) => c.id)]} gameId={`${section.progressId}-listen`} title="Listen & pick" lede="The app says a command out loud. Tap the picture that matches. Tap the speaker to hear it again." />
          )}
          {activity === "doit" && section.activities.includes("doit") && <DoIt key={section.id} commands={section.items} />}
          {section.notes && (
            <details className="cx-notes">
              <summary>{section.notes.heading}</summary>
              <ul>{section.notes.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </details>
          )}
        </>
      )}

      {sectionId === REVIEW && hasReview && (
        <>
          <p className="cx-blurb">Words from every section, mixed up, so the older words keep coming back.</p>
          <ListenPick key="review" commands={all} sections={sections.map((s) => s.items.map((c) => c.id))} gameId="commands-review" title="Mixed review" lede="The app says a command from Commands 1 or Commands 2. Tap the picture that matches." />
        </>
      )}
    </div>
  );
}
