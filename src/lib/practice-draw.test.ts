import { test } from "node:test";
import assert from "node:assert/strict";
import { GRAMMAR } from "../data/grammar";
import { drawRound, kinds, MIXED, questionBank } from "./practice-draw";

const purush = GRAMMAR.find((t) => t.id === "purush")!;
const bank = questionBank(purush.exercises, purush.pool);
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

test("pronoun bank: many questions in several kinds, each with a right answer and a reason for every wrong option", () => {
  assert.ok((purush.pool?.length ?? 0) >= 100);
  assert.ok(kinds(bank).length >= 10);
  for (const q of purush.pool!) {
    assert.ok(q.answer >= 0 && q.answer < q.options.length && q.tag && q.why, q.q);
    assert.equal(q.wrong?.length, q.options.length, q.q);
    q.options.forEach((_, i) => { if (i === q.answer) assert.equal(q.wrong![i], ""); else assert.ok(q.wrong![i].length > 10, `${q.q} option ${i}`); });
    const texts = q.options.map((o) => (typeof o === "string" ? o : o.bn));
    assert.equal(new Set(texts).size, texts.length, `${q.q}: duplicate options`);
  }
});
test("a round has the right size, no repeats, and mixes the kinds", () => {
  const r = drawRound(bank, [], 15, seeded(1));
  assert.equal(r.length, 15);
  assert.equal(new Set(r.map((q) => q.q + JSON.stringify(q.sentence) + JSON.stringify(q.options))).size, 15);
  assert.ok(new Set(r.map((q) => q.tag)).size >= 10, "every kind turns up in a round of 15");
});
test("rounds rotate: different seeds give different questions", () => {
  const key = (r: typeof bank) => r.map((q) => q.q + (q.sentence?.bn ?? "")).join("|");
  const seen = new Set([1, 2, 3, 4, 5, 6].map((s) => key(drawRound(bank, [], 15, seeded(s)))));
  assert.ok(seen.size >= 5);
});
test("choosing kinds: only those kinds are asked", () => {
  const r = drawRound(bank, ["Which person?", "Verb ending"], 12, seeded(9));
  assert.equal(r.length, 12);
  assert.ok(r.every((q) => q.tag === "Which person?" || q.tag === "Verb ending"));
  assert.ok(r.some((q) => q.tag === "Which person?") && r.some((q) => q.tag === "Verb ending"));
});
test("a small kind runs out gracefully, and an unknown kind gives an empty round", () => {
  const few = drawRound(bank, ["Which 'you'?"], 25, seeded(2));
  assert.equal(few.length, 9);
  assert.equal(drawRound(bank, ["No such kind"], 10, seeded(2)).length, 0);
});
test("questions that came with a lesson are 'Mixed review'; a lesson without a bank still draws from its own exercises", () => {
  assert.ok(bank.some((q) => q.tag === MIXED));
  const kriya = GRAMMAR.find((t) => t.id === "kriya")!;
  const own = drawRound(questionBank(kriya.exercises, kriya.pool), [], 10, seeded(3));
  assert.equal(own.length, 10);
});

test("helper verbs lesson: base questions and a bank in several kinds, all with reasons for wrong options", () => {
  const h = GRAMMAR.find((t) => t.id === "helper")!;
  assert.ok(h.exercises.length >= 20 && (h.pool?.length ?? 0) >= 100);
  assert.ok(kinds(questionBank(h.exercises, h.pool)).length >= 10);
  for (const q of h.pool!) {
    assert.equal(q.wrong?.length, q.options.length, q.q);
    q.options.forEach((_, i) => { if (i !== q.answer) assert.ok(q.wrong![i].length > 10, `${q.q} option ${i}`); });
  }
  for (const q of h.exercises) if (q.wrong) q.options.forEach((_, i) => { if (i !== q.answer) assert.ok(q.wrong![i].length > 5, `${q.q} option ${i}`); });
  const r = drawRound(questionBank(h.exercises, h.pool), [], 15, seeded(5));
  assert.equal(r.length, 15);
});
