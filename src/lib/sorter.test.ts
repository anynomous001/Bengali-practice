import { test } from "node:test";
import assert from "node:assert/strict";
import { dropCard, inTray, isSorted, newSort, passed, scoreSort, shuffle } from "./sorter";
import { PRONOUN_SORTER, varyingCards } from "../data/pronoun-sorter";

const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const KEYS = [{ id: "a", answer: "apni" }, { id: "b", answer: "tumi" }, { id: "c", answer: "tui" }, { id: "d", answer: "apni" }];
const COLS = ["apni", "tumi", "tui"];
const fresh = () => newSort(KEYS.map((k) => k.id), undefined, seeded(3));

test("a new round holds every card once, or a drawn number of them", () => {
  const s = fresh();
  assert.deepEqual([...s.order].sort(), ["a", "b", "c", "d"]);
  assert.deepEqual(s.placed, {}); assert.equal(s.tries, 0);
  const some = newSort(KEYS.map((k) => k.id), 2, seeded(5));
  assert.equal(some.order.length, 2); assert.equal(new Set(some.order).size, 2);
  assert.equal(newSort(["a"], 9).order.length, 1, "asking for more than there are gives all");
});

test("a right drop keeps the card in its column and removes it from the tray", () => {
  const r = dropCard(fresh(), KEYS, COLS, "a", "apni");
  assert.equal(r.outcome, "correct");
  assert.equal(r.state.placed.a, "apni");
  assert.ok(!inTray(r.state).includes("a"));
  assert.equal(r.state.tries, 0);
});

test("a wrong drop sends the card back, counts a try, and remembers the first pick", () => {
  const r = dropCard(fresh(), KEYS, COLS, "a", "tui");
  assert.equal(r.outcome, "wrong");
  assert.equal(r.state.placed.a, undefined);
  assert.ok(inTray(r.state).includes("a"));
  assert.equal(r.state.tries, 1);
  assert.equal(r.state.first.a, "tui");
  const again = dropCard(r.state, KEYS, COLS, "a", "apni");
  assert.equal(again.outcome, "correct");
  assert.equal(again.state.first.a, "tui", "the first pick stays: the score is right the first time");
});

test("a double drop, an unknown card or an unknown column is ignored", () => {
  const once = dropCard(fresh(), KEYS, COLS, "a", "apni").state;
  assert.equal(dropCard(once, KEYS, COLS, "a", "apni").outcome, "ignored");
  assert.equal(dropCard(once, KEYS, COLS, "a", "tumi").outcome, "ignored");
  assert.equal(dropCard(fresh(), KEYS, COLS, "zzz", "apni").outcome, "ignored");
  assert.equal(dropCard(fresh(), KEYS, COLS, "a", "nope").outcome, "ignored");
  assert.equal(dropCard(newSort(["a", "b"], undefined, seeded(1)), KEYS, COLS, "c", "tui").outcome, "ignored", "a card not in this round");
});

test("the round is sorted when every card is placed, and the score counts first tries", () => {
  let s = fresh();
  assert.equal(isSorted(s), false);
  for (const k of KEYS) {
    if (k.id === "b") s = dropCard(s, KEYS, COLS, "b", "apni").state; // wrong first
    s = dropCard(s, KEYS, COLS, k.id, k.answer).state;
  }
  assert.equal(isSorted(s), true);
  const score = scoreSort(s, KEYS, COLS);
  assert.equal(score.total, 4); assert.equal(score.correct, 3); assert.deepEqual(score.wrong, ["b"]);
  assert.equal(s.tries, 1);
});

test("a card never dropped counts as wrong, and a perfect round scores full marks", () => {
  const empty = scoreSort(fresh(), KEYS, COLS);
  assert.equal(empty.correct, 0); assert.equal(empty.wrong.length, 4);
  let s = fresh();
  for (const k of KEYS) s = dropCard(s, KEYS, COLS, k.id, k.answer).state;
  const full = scoreSort(s, KEYS, COLS);
  assert.equal(full.correct, 4); assert.deepEqual(full.wrong, []);
});

test("passing needs 70 percent", () => {
  assert.equal(passed(7, 10, 70), true); assert.equal(passed(6, 10, 70), false); assert.equal(passed(9, 12, 70), true); assert.equal(passed(8, 12, 70), false); assert.equal(passed(0, 0, 70), false);
});

test("shuffle keeps every item and does not change its input", () => {
  const a = [1, 2, 3, 4, 5]; const s = shuffle(a, seeded(2));
  assert.deepEqual(a, [1, 2, 3, 4, 5]); assert.deepEqual([...s].sort(), a);
});

// ---- the content
test("content: five rounds, every card answers with one of its round's columns, and has a one-line reason", () => {
  const set = PRONOUN_SORTER;
  assert.deepEqual(set.rounds.map((r) => r.id), ["family", "out", "friends", "mixed", "someone"]);
  const ids = new Set<string>();
  for (const r of set.rounds) {
    const cols = r.columns.map((c) => c.id);
    for (const c of r.cards) {
      assert.ok(cols.includes(c.answer), `${r.id}/${c.id}`);
      assert.ok(c.why.length > 10 && !c.why.includes("\n"), `${c.id} why`);
      for (const x of [c.person, c.situation]) { assert.match(x.bn, /[ঀ-৿]/, c.id); assert.ok(x.ro && x.en, c.id); }
      assert.doesNotMatch(c.situation.bn, /আপনি|তুমি|তুই|আপনা|তোমা|তোকে/, `${c.id}: the situation must not give the answer away`);
      if (!r.mixed) { assert.ok(!ids.has(c.id), `duplicate id ${c.id}`); ids.add(c.id); }
    }
  }
  assert.deepEqual(set.rounds[4].columns.map((c) => c.id), ["she", "tini"]);
});

test("content: each round has cards in more than one column, and the mixed round can draw its size", () => {
  for (const r of PRONOUN_SORTER.rounds) {
    assert.ok(new Set(r.cards.map((c) => c.answer)).size >= 2, r.id);
    const size = r.mixed ?? r.cards.length;
    assert.ok(r.cards.length >= size, r.id);
    const s = newSort(r.cards.map((c) => c.id), r.mixed, seeded(4));
    assert.equal(s.order.length, size);
  }
});

test("content: cards where usage differs between families are marked, and the review list finds them", () => {
  const v = varyingCards();
  assert.ok(v.length >= 12);
  assert.ok(v.every(({ card }) => card.varies!.length > 20));
  const names = v.map((x) => x.card.id);
  for (const must of ["shashuri", "shoshur", "thakuma", "dada", "didi", "chhoto-bhai", "shongi", "taxiwala"]) assert.ok(names.includes(must), must);
});
