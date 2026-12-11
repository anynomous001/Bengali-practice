// The rules of the card sorter ("Apni, tumi or tui?"), with no React in it so they can be tested on their own.
// A card is dropped into a column. Right: it stays there. Wrong: it goes back to the tray with no penalty, and the wrong try is remembered, because the
// score is "right the first time". `checkCategories` (the kitchen exercises' checker) does the scoring.
import { checkCategories } from "./kitchen-exercises";

export type SortKey = { id: string; answer: string };
export type SortState = {
  order: string[];                 // card ids in the order they are shown in the tray
  placed: Record<string, string>;  // card id -> the column it is in (only right ones)
  first: Record<string, string>;   // card id -> the column picked FIRST, right or wrong
  tries: number;                   // wrong drops
};
export type DropOutcome = "correct" | "wrong" | "ignored";
export type Rand = () => number;

export function shuffle<T>(items: T[], rand: Rand = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** A fresh round: the given cards (or `size` of them, drawn at random) in a shuffled order. */
export function newSort(ids: string[], size?: number, rand: Rand = Math.random): SortState {
  const pick = size && size < ids.length ? shuffle(ids, rand).slice(0, size) : shuffle(ids, rand);
  return { order: pick, placed: {}, first: {}, tries: 0 };
}

/** Drop a card on a column. Cards not in the round, columns that do not exist and cards already placed are ignored, so a double drop can never break the round. */
export function dropCard(state: SortState, keys: SortKey[], columnIds: string[], cardId: string, columnId: string): { state: SortState; outcome: DropOutcome } {
  const key = keys.find((k) => k.id === cardId);
  if (!key || !state.order.includes(cardId) || !columnIds.includes(columnId) || cardId in state.placed) return { state, outcome: "ignored" };
  const first = cardId in state.first ? state.first : { ...state.first, [cardId]: columnId };
  if (key.answer === columnId) return { state: { ...state, first, placed: { ...state.placed, [cardId]: columnId } }, outcome: "correct" };
  return { state: { ...state, first, tries: state.tries + 1 }, outcome: "wrong" };
}

export const isSorted = (s: SortState) => s.order.length > 0 && s.order.every((id) => id in s.placed);
export const inTray = (s: SortState) => s.order.filter((id) => !(id in s.placed));

/** How many cards were right the first time, and which were not. */
export function scoreSort(state: SortState, keys: SortKey[], columnIds: string[]) {
  const inRound = keys.filter((k) => state.order.includes(k.id));
  const categories = columnIds.map((c) => ({ name: c, words: inRound.filter((k) => k.answer === c).map((k) => k.id) }));
  return checkCategories(state.first, categories);
}

/** A passing score: at least `pct` percent. */
export const passed = (score: number, total: number, pct: number) => total > 0 && score >= Math.ceil((total * pct) / 100);
