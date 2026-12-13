import { test } from "node:test";
import assert from "node:assert/strict";
import { GRAMMAR, type Cell } from "../data/grammar";

const topic = GRAMMAR.find((t) => t.id === "questions")!;

// Every (Bengali, romanization) pair in the lesson: examples, rules, table cells, mistakes, exercises.
function pairs(): [string, string][] {
  const out: [string, string][] = [];
  const cell = (c: Cell) => { if (typeof c !== "string") out.push([c.bn, c.ro]); };
  for (const s of topic.sections) for (const b of s.blocks) {
    if (b.t === "ex" || b.t === "rule") b.items.forEach((i) => out.push([i[0], i[1]]));
    if (b.t === "table") b.rows.forEach((r) => r.forEach(cell));
    if (b.t === "mistakes") b.items.forEach((i) => { out.push([i[0], i[1]], [i[2], i[3]]); });
  }
  for (const q of [...topic.exercises, ...(topic.pool ?? [])]) {
    if (q.sentence) out.push([q.sentence.bn, q.sentence.ro]);
    q.options.forEach(cell);
  }
  return out;
}
const tokens = (s: string) => s.split(/[\s,.?!।'()/-]+/).filter(Boolean);

test("the lesson exists and is big enough", () => {
  assert.ok(topic);
  assert.ok(topic.sections.length >= 10);
  assert.ok((topic.pool?.length ?? 0) >= 100);
  assert.equal(topic.draw, 10);
});

test("every question mark in Bengali matches one in the romanization", () => {
  for (const [bn, ro] of pairs()) assert.equal(bn.includes("?"), ro.includes("?"), `${bn} | ${ro}`);
});

test("the short কি is written ki and the long কী is written kī, never swapped", () => {
  for (const [bn, ro] of pairs()) {
    const b = tokens(bn), r = tokens(ro);
    assert.equal(b.filter((t) => t === "কি").length, r.filter((t) => t === "ki").length, `short কি vs ki in: ${bn} | ${ro}`);
    assert.equal(b.filter((t) => t === "কী").length, r.filter((t) => t === "kī").length, `long কী vs kī in: ${bn} | ${ro}`);
  }
});

test("every exercise has a valid answer, a reason, and a note for every wrong option", () => {
  for (const q of [...topic.exercises, ...(topic.pool ?? [])]) {
    assert.ok(q.answer >= 0 && q.answer < q.options.length, q.q);
    assert.ok(q.why.length > 20, q.q);
    if (q.wrong) {
      assert.equal(q.wrong.length, q.options.length, q.q);
      q.wrong.forEach((w, i) => assert.equal(w === "", i === q.answer, `${q.q}: note ${i}`));
    }
    const texts = q.options.map((o) => (typeof o === "string" ? o : o.bn));
    assert.equal(new Set(texts).size, texts.length, `duplicate options in ${q.q}`);
  }
});

test("the pool covers every kind of exercise asked for", () => {
  const tags = new Set((topic.pool ?? []).map((q) => q.tag));
  for (const t of ["Statement → question", "কি or কী?", "Question word", "Match question to answer", "Translate: English to Bengali", "Translate: Bengali to English", "Respect switch"]) assert.ok(tags.has(t), t);
});

test("the respect switch never marks a mixed pronoun and verb ending as right", () => {
  for (const q of topic.pool ?? []) {
    if (q.tag !== "Respect switch") continue;
    const right = q.options[q.answer];
    const bn = typeof right === "string" ? right : right.bn;
    const toApni = bn.startsWith("আপনি");
    const verb = bn.replace("?", "").split(" ").pop()!;
    // every আপনি verb ends in ন (খান, যাচ্ছেন, করেছিলেন, আসবেন); no তুমি verb in these questions does
    assert.equal(verb.endsWith("ন"), toApni, bn);
  }
});
