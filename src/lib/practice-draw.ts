// Draws one round of practice from a lesson's questions: its own exercises plus its question bank, mixed across the kinds of question.
// Pure functions (tested in practice-draw.test.ts). `Math.random` is only used when no random source is given.
import type { Exercise } from "@/data/grammar";

export const MIXED = "Mixed review";
export type Rng = () => number;

function shuffle<T>(a: T[], rng: Rng): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

/** Every question the lesson can ask, each with a kind (the questions that came with the lesson are "Mixed review"). */
export function questionBank(exercises: Exercise[], pool?: Exercise[]): Exercise[] {
  return [...exercises.map((e) => ({ ...e, tag: e.tag ?? MIXED })), ...(pool ?? [])];
}
/** The kinds of question in the bank, in the order they first appear, with how many there are of each. */
export function kinds(bank: Exercise[]): { tag: string; count: number }[] {
  const m = new Map<string, number>();
  for (const q of bank) { const t = q.tag ?? MIXED; m.set(t, (m.get(t) ?? 0) + 1); }
  return [...m].map(([tag, count]) => ({ tag, count }));
}
/** `size` questions of the chosen kinds (all kinds when `tags` is empty), taking turns between the kinds so every chosen kind shows up, then shuffled. No question appears twice. */
export function drawRound(bank: Exercise[], tags: string[], size: number, rng: Rng = Math.random): Exercise[] {
  const chosen = tags.length ? bank.filter((q) => tags.includes(q.tag ?? MIXED)) : bank;
  const groups = new Map<string, Exercise[]>();
  for (const q of chosen) { const t = q.tag ?? MIXED; groups.set(t, [...(groups.get(t) ?? []), q]); }
  const queues = shuffle([...groups.values()].map((g) => shuffle(g, rng)), rng);
  const out: Exercise[] = [];
  while (out.length < size && queues.some((q) => q.length)) {
    for (const q of queues) { if (out.length >= size) break; const next = q.shift(); if (next) out.push(next); }
  }
  return shuffle(out, rng);
}
