import { test } from "node:test";
import assert from "node:assert/strict";
import { GRAMMAR } from "../data/grammar";

const topic = GRAMMAR.find((t) => t.id === "commands")!;

test("New commands topic exists with sections and practice", () => {
  assert.ok(topic);
  assert.deepEqual(topic.sections.slice(0, 5).map((s) => s.id), ["intro", "actions", "objects", "phrases", "go"]);
  assert.ok(topic.exercises.length >= 10);
  assert.ok((topic.pool ?? []).length >= 50);
});

test("every exercise has a valid answer and no duplicate options", () => {
  for (const q of [...topic.exercises, ...(topic.pool ?? [])]) {
    assert.ok(q.answer >= 0 && q.answer < q.options.length, q.q);
    const txt = q.options.map((o) => (typeof o === "string" ? o : o.bn));
    assert.equal(new Set(txt).size, txt.length, q.q);
  }
});
