import { test } from "node:test";
import assert from "node:assert/strict";
import { generateExam, KIDS_EXAM_TOPICS, toPublic } from "./examgen";
import { getExam } from "../data/exams";
import { getKidTopic } from "../data/kids-topics";

const cellBn = (o: unknown) => (typeof o === "string" ? o : (o as { bn: string }).bn);
const days = getKidTopic("days")!.words;

test("the kids exam is 50 questions in 40 minutes, one mark each, and the answers stay on the server", () => {
  const def = getExam("kids")!;
  assert.equal(def.count, 50); assert.equal(def.minutes, 40);
  const qs = generateExam("kids", def.count);
  assert.equal(qs.length, 50);
  for (const q of toPublic(qs)) assert.ok(!("answer" in q) && !("why" in q));
});

for (let run = 0; run < 25; run++) {
  test(`kids exam paper ${run + 1}: four different choices, a right answer that really is right, no repeated question`, () => {
    const qs = generateExam("kids", 50);
    const seen = new Set<string>();
    for (const q of qs) {
      assert.equal(q.options.length, 4, q.id);
      assert.equal(new Set(q.options.map((o) => JSON.stringify(o))).size, 4, `${q.id}: choices differ`);
      assert.ok(q.answer >= 0 && q.answer < 4, q.id);
      const key = JSON.stringify([q.q, q.pic, q.audio, q.sentence]);
      assert.ok(!seen.has(key), `${q.id}: the same question twice`); seen.add(key);
      // a picture question: the right choice is the word that picture belongs to
      if (q.pic) {
        const t = KIDS_EXAM_TOPICS.find((x) => x.label === q.topic)!;
        const word = getKidTopic(t.id)!.words.find((w) => JSON.stringify(w.pic) === JSON.stringify(q.pic));
        assert.ok(word, `${q.id}: the picture belongs to a word of ${t.id}`);
        assert.equal(cellBn(q.options[q.answer]), word!.bn, `${q.id}: the answer matches the picture`);
      }
      // order-of-the-days questions
      const m = /^Which day comes (after|before) (\w+)\?$/.exec(q.q);
      if (m) {
        const i = days.findIndex((d) => d.en === m[2]);
        const want = days[(i + (m[1] === "after" ? 1 : -1) + 7) % 7].bn;
        assert.equal(cellBn(q.options[q.answer]), want, q.q);
      }
      const b = /^Which day comes between (\w+) and (\w+)\?$/.exec(q.q);
      if (b) {
        const i = days.findIndex((d) => d.en === b[1]);
        assert.equal(days[(i + 2) % 7].en, b[2], "between: the two days are two apart");
        assert.equal(cellBn(q.options[q.answer]), days[(i + 1) % 7].bn);
      }
    }
    const counts = Object.fromEntries([...new Set(qs.map((q) => q.topic))].map((t) => [t, qs.filter((q) => q.topic === t).length]));
    assert.equal(counts["Question words"], 4);
    for (const t of KIDS_EXAM_TOPICS) assert.ok(counts[t.label] >= 9 && counts[t.label] <= 10, `${t.label}: ${counts[t.label]}`);
  });
}
