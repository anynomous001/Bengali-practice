import { test } from "node:test";
import assert from "node:assert/strict";
import { checkTiles, makeBank, shuffledWords, whichAccepted, wordsOf, type TileWord } from "./tiles";

const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const W = (...bn: string[]): TileWord[] => bn.map((x) => ({ bn: x }));

test("a bank holds every word once, including the distractors, and never starts in the right order", () => {
  const words = W("তুমি", "কোথায়", "যাচ্ছ", "যাচ্ছি", "আপনি");
  const accepted = [["তুমি", "কোথায়", "যাচ্ছ"], ["কোথায়", "তুমি", "যাচ্ছ"]];
  for (let s = 1; s <= 12; s++) {
    const bank = makeBank(words, accepted, seeded(s));
    assert.deepEqual(bank.map((t) => t.word.bn).sort(), words.map((w) => w.bn).sort());
    assert.equal(new Set(bank.map((t) => t.key)).size, bank.length, "keys are unique");
  }
});

test("a bank of only identical words cannot loop forever, and two same words get two keys", () => {
  const bank = makeBank(W("না", "না"), [["না", "না"]], seeded(3));
  assert.equal(bank.length, 2); assert.notEqual(bank[0].key, bank[1].key);
});

test("check: right, wrong, a different word order, and too few words", () => {
  const acc = [["আমি", "গতকাল", "গিয়েছিলাম"], ["গতকাল", "আমি", "গিয়েছিলাম"]];
  assert.equal(checkTiles(["আমি", "গতকাল", "গিয়েছিলাম"], acc), "correct");
  assert.equal(checkTiles(["গতকাল", "আমি", "গিয়েছিলাম"], acc), "correct", "the second accepted order");
  assert.equal(checkTiles(["আমি", "গিয়েছিলাম", "গতকাল"], acc), "wrong");
  assert.equal(checkTiles(["আমি", "গতকাল", "গিয়েছিলেন"], acc), "wrong", "the wrong verb ending is a wrong answer");
  assert.equal(checkTiles(["আমি", "গতকাল", "গিয়েছিলাম", "যাব"], acc), "wrong", "an extra tile is wrong");
  assert.equal(checkTiles(["আমি"], acc), "incomplete");
  assert.equal(checkTiles([], acc), "empty");
});

test("which accepted answer was built", () => {
  const acc = [["ক", "খ"], ["খ", "ক"]];
  assert.equal(whichAccepted(["খ", "ক"], acc), 1); assert.equal(whichAccepted(["ক", "খ"], acc), 0); assert.equal(whichAccepted(["ক"], acc), -1);
});

test("the Kitchen helpers still work through the shared rules", async () => {
  const { checkBuild, tilesFor } = await import("./kitchen-exercises");
  assert.ok(checkBuild(["আমি", "যাই"], "আমি যাই")); assert.ok(!checkBuild(["যাই", "আমি"], "আমি যাই"));
  const t = tilesFor("আমি যাই", ["যাও"], () => 0.2);
  assert.deepEqual([...t].sort(), ["আমি", "যাই", "যাও"].sort());
  assert.deepEqual(shuffledWords("এক দুই", [], () => 0.4).sort(), ["এক", "দুই"].sort());
  assert.deepEqual(wordsOf("এক  দুই "), ["এক", "দুই"]);
});

// ---- the Grammar "Build the sentence" content
test("sentence tiles content: every item can be built, alternatives use the same words, and the bank holds wrong tiles", async () => {
  const { SENTENCE_TILES } = await import("../data/sentence-tiles");
  assert.deepEqual(SENTENCE_TILES.rounds.map((r) => r.id).slice(0, 4), ["pronoun", "present", "past-future", "polite"]);
  const ids = new Set<string>();
  for (const r of SENTENCE_TILES.rounds) for (const it of r.items) {
    assert.ok(!ids.has(it.id), "unique id " + it.id); ids.add(it.id);
    const accepted = it.answers.map((a) => a.words.map((w) => w.bn));
    for (const a of accepted) assert.equal(checkTiles(a, accepted), "correct", it.id);
    const canon = [...accepted[0]].sort().join("|");
    for (const a of accepted) assert.equal([...a].sort().join("|"), canon, it.id + ": alternatives use the same words");
    assert.ok(it.distractors.length >= 1, it.id + " has wrong tiles");
    for (const d of it.distractors) { assert.ok(!accepted[0].includes(d.bn), `${it.id}: ${d.bn} is a distractor but also in the answer`); assert.match(d.bn, /[ঀ-৿]/); assert.ok(d.ro); }
    for (const a of it.answers) for (const w of a.words) { assert.match(w.bn, /[ঀ-৿]/); assert.ok(w.ro, it.id); }
    if (accepted[0].length > 1 && new Set(accepted[0]).size > 1) assert.equal(checkTiles([...accepted[0]].reverse(), accepted), accepted.some((a) => a.join() === [...accepted[0]].reverse().join()) ? "correct" : "wrong", it.id);
    // the wrong verb ending in the bank must not be accepted in place of the right one
    const swapped = accepted[0].map((w, i) => (i === accepted[0].length - 1 ? it.distractors[0].bn : w));
    assert.notEqual(checkTiles(swapped, accepted), "correct", it.id + ": a distractor must not make a right answer");
  }
  assert.ok(ids.size >= 30);
});
