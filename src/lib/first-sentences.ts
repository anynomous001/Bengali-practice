// The answer checking for the "First Sentences" practice (Kids). Pure functions, so they are easy to test and the screens stay thin.
// The screens never show an answer before the child has answered; they only ask these functions "is this right?".
import type { FixItem, MeaningItem, Word } from "@/data/kids-first-sentences";

/** A random number in [0, 1). Tests pass a fixed one. */
export type Rng = () => number;

const norm = (s: string) => s.trim().toLowerCase().replace(/[.,!?।'’"]/g, "");

/** Fisher-Yates shuffle that never changes the input. */
export function shuffled<T>(items: T[], rng: Rng = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------- A. Fix it!
/** Which word in the sentence does not match the English? */
export function wrongIndex(item: FixItem): number {
  return item.sentence.findIndex((w) => norm(w.roman) === norm(item.wrong));
}
/** The child tapped a word: was it the wrong one? */
export function checkFixTap(item: FixItem, tapped: number): boolean {
  return tapped === wrongIndex(item);
}
/** The child chose a replacement: is it the right word? */
export function checkFixChoice(item: FixItem, chosen: Word): boolean {
  return norm(chosen.roman) === norm(item.fix.roman);
}
/** The sentence with the wrong word replaced by the right one. */
export function fixedSentence(item: FixItem): Word[] {
  return item.sentence.map((w, i) => (i === wrongIndex(item) ? item.fix : w));
}

// ---------------------------------------------------------------- B. Build the sentence: the tiles and their checking are the shared ones in lib/tiles.ts

// ---------------------------------------------------------------- C. What does it mean?
/** Make "I'm" and "I am" the same, and ignore capitals, spaces and punctuation, so a typed answer is judged kindly. */
export function normalizeMeaning(s: string): string {
  return norm(s.replace(/’/g, "'").replace(/\bi'm\b/gi, "i am").replace(/\bdon't\b/gi, "do not"))
    .replace(/\s+/g, " ")
    .trim();
}
/** A typed answer: right if it matches the meaning (or one of the accepted spellings) after normalising. */
export function checkMeaningTyped(item: MeaningItem, typed: string): boolean {
  const t = normalizeMeaning(typed);
  if (!t) return false;
  return [item.meaning, ...(item.accept ?? [])].some((m) => normalizeMeaning(m) === t);
}
/** The choices for one item: its meaning and (count - 1) other, different meanings. Shuffled. */
export function meaningOptions(items: MeaningItem[], index: number, count = 3, rng: Rng = Math.random): string[] {
  const right = items[index].meaning;
  const others = shuffled(items.filter((_, i) => i !== index).map((m) => m.meaning).filter((m) => normalizeMeaning(m) !== normalizeMeaning(right)), rng);
  const picked = [...new Set(others)].slice(0, Math.max(1, count - 1));
  return shuffled([right, ...picked], rng);
}
export function checkMeaningChoice(item: MeaningItem, chosen: string): boolean {
  return normalizeMeaning(chosen) === normalizeMeaning(item.meaning);
}
