// The rules of the Commands listening activities, with no React in it so they can be tested on their own.
// Listen and pick: a phrase is played, the child taps the matching picture out of 3 or 4. A wrong tap is gentle (no penalty, the picture is only
// marked so it is not tapped again); a star is given for each question answered. Mixed review draws from several sections.
// "Do it!" cards have no score: just an order and a way to step through them.
import { shuffle } from "./match-game";

export type Rand = () => number;

// ---------------------------------------------------------------- Listen and pick
export type ListenQuestion = { id: string; choices: string[] };
export type ListenState = {
  questions: ListenQuestion[];
  index: number;          // the current question
  wrong: string[];        // choices already tapped wrong on this question
  answered: boolean;      // the current question has been answered right
  stars: number;          // one per question answered right
  tries: number;          // wrong taps, for the tutor to see only
};
export type ListenOutcome = "correct" | "wrong" | "ignored";

/** Each question: the phrase (an id) and `choices` pictures (the right one and distractors from the pool), shuffled. */
export function newListenRound(pool: string[], size: number, choices = 3, rand: Rand = Math.random): ListenState {
  const ids = [...new Set(pool)];
  const n = Math.max(1, Math.min(Math.floor(size) || 1, ids.length));
  const per = Math.max(2, Math.min(choices, ids.length));
  const picked = shuffle(ids, rand).slice(0, n);
  const questions = picked.map((id) => ({ id, choices: shuffle([id, ...shuffle(ids.filter((x) => x !== id), rand).slice(0, per - 1)], rand) }));
  return { questions, index: 0, wrong: [], answered: false, stars: 0, tries: 0 };
}
export const currentQuestion = (s: ListenState): ListenQuestion | null => s.questions[s.index] ?? null;
/** The round is finished once the last question has been answered right. */
export const isListenDone = (s: ListenState) => s.index >= s.questions.length - 1 && s.answered;

/** The child tapped a picture. Right: a star (once). Wrong: marked, no penalty. A tap after the answer, on a picture already tried, or on a picture that is not a choice does nothing. */
export function answerListen(s: ListenState, tapped: string): { state: ListenState; outcome: ListenOutcome } {
  const q = currentQuestion(s);
  if (!q || s.answered || !q.choices.includes(tapped) || s.wrong.includes(tapped)) return { state: s, outcome: "ignored" };
  if (tapped === q.id) return { state: { ...s, answered: true, stars: s.stars + 1 }, outcome: "correct" };
  return { state: { ...s, wrong: [...s.wrong, tapped], tries: s.tries + 1 }, outcome: "wrong" };
}
/** Go to the next question. Only possible after the current one is answered. */
export function nextListen(s: ListenState): ListenState {
  if (!s.answered || s.index >= s.questions.length - 1) return s;
  return { ...s, index: s.index + 1, wrong: [], answered: false };
}

// ---------------------------------------------------------------- Mixed review
/** Ids for a mixed review: taken in turns from each section (so every section is in it, when there is room), then shuffled. Never the same id twice. */
export function mixedPool(sections: string[][], size: number, rand: Rand = Math.random): string[] {
  const queues = sections.map((ids) => shuffle([...new Set(ids)], rand)).filter((q) => q.length);
  const out: string[] = [];
  while (out.length < size && queues.some((q) => q.length)) {
    for (const q of queues) { if (out.length >= size) break; const next = q.shift(); if (next && !out.includes(next)) out.push(next); }
  }
  return shuffle(out, rand);
}
/** A mixed listen-and-pick round: the questions come from every section, and the wrong pictures can come from any of them too. */
export function newMixedRound(sections: string[][], size: number, choices = 3, rand: Rand = Math.random): ListenState {
  const all = sections.flat();
  const asked = mixedPool(sections, size, rand);
  const round = newListenRound(all, all.length, choices, rand);
  const questions = asked.map((id) => round.questions.find((q) => q.id === id)!);
  return { ...round, questions };
}

// ---------------------------------------------------------------- "Do it!" cards (no scoring)
/** The cards in a shuffled (or the given) order. */
export function doItOrder(ids: string[], shuffleThem: boolean, rand: Rand = Math.random): string[] { return shuffleThem ? shuffle(ids, rand) : [...ids]; }
/** Step through the cards; going past either end stays on the first or last card. */
export function stepCard(index: number, count: number, by: 1 | -1): number { return Math.max(0, Math.min(count - 1, index + by)); }
