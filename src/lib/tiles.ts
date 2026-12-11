// The shared rules for "build the sentence from word tiles" exercises, with no React in it so they can be tested on their own.
// Used by the SentenceTiles component, the Kitchen Bengali builder, the Kids First Sentences builder and the Grammar tiles lesson.
// A bank has the words the answer needs plus distractor tiles (wrong verb endings, the wrong pronoun). An item may list more than
// one accepted answer when the word order can change. Words are compared by their Bengali text.

export type Rand = () => number;
export type TileWord = { bn: string; ro?: string };
export type Tile = { key: string; word: TileWord };
export type TileCheck = "empty" | "incomplete" | "correct" | "wrong";

export function shuffle<T>(items: T[], rand: Rand = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** The words for a bank: the answer's words and the extra words, in a random order (the Kitchen builder's tilesFor). */
export const shuffledWords = (answer: string, extra: string[], rand: Rand = Math.random): string[] => shuffle([...answer.split(" "), ...extra], rand);

/** A bank of keyed tiles in a random order. The order is never left as the first accepted answer when the bank has several different words.
 *  Two tiles can show the same word; they get different keys. */
export function makeBank(words: TileWord[], accepted: string[][] = [], rand: Rand = Math.random): Tile[] {
  const tiles = words.map((word, i) => ({ key: `t${i}`, word }));
  const same = (t: Tile[]) => accepted.some((a) => a.length === t.length && a.every((w, i) => w === t[i].word.bn));
  let out = shuffle(tiles, rand);
  for (let n = 0; n < 20 && same(out) && new Set(words.map((w) => w.bn)).size > 1; n++) out = shuffle(tiles, rand);
  if (same(out) && out.length > 1 && new Set(words.map((w) => w.bn)).size > 1) out = [...out.slice(1), out[0]];
  return out;
}

/** Is this the right sentence? `placed` are the Bengali words in the order the learner put them; `accepted` lists every right answer.
 *  "incomplete" means fewer words than the shortest right answer, so there is nothing to judge yet. */
export function checkTiles(placed: string[], accepted: string[][]): TileCheck {
  if (!placed.length) return "empty";
  if (accepted.some((a) => a.length === placed.length && a.every((w, i) => w === placed[i]))) return "correct";
  const shortest = Math.min(...accepted.map((a) => a.length));
  return placed.length < shortest ? "incomplete" : "wrong";
}

/** Which accepted answer was built, as an index (or -1). */
export const whichAccepted = (placed: string[], accepted: string[][]) => accepted.findIndex((a) => a.length === placed.length && a.every((w, i) => w === placed[i]));

/** Split a sentence written with spaces into the words for an answer. */
export const wordsOf = (sentence: string) => sentence.split(" ").filter(Boolean);
