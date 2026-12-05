import { test } from "node:test";
import assert from "node:assert/strict";
import { answerListen, currentQuestion, doItOrder, isListenDone, mixedPool, newListenRound, newMixedRound, nextListen, stepCard } from "./commands-activities";
import { COMMANDS, COMMANDS_2, COMMAND_SECTIONS, resolveSection } from "../data/commands-game";

const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const C1 = COMMANDS.map((c) => c.id), C2 = COMMANDS_2.map((c) => c.id);

test("data: sections, unique ids, the new section's items and paths", () => {
  assert.deepEqual(COMMAND_SECTIONS.map((s) => s.id), ["commands-1", "commands-2"]);
  assert.equal(C1.length, 10); assert.equal(C2.length, 10);
  assert.equal(new Set([...C1, ...C2]).size, 20, "ids are unique across sections");
  assert.deepEqual(C1, ["boso", "darao", "dekho", "shono", "dao", "nao", "lafao", "thamo", "hnato", "bolo"], "Commands 1 is unchanged");
  COMMANDS.forEach((c) => assert.equal(c.section, "commands-1"));
  COMMANDS_2.forEach((c) => assert.equal(c.section, "commands-2"));
  const r2 = resolveSection(COMMAND_SECTIONS[1]);
  assert.equal(r2[0].image, "/assets/commands2/ekhane_esho.webp");
  assert.equal(r2[0].audio, "/assets/audio/ekhane_esho.mp3");
  assert.equal(resolveSection(COMMAND_SECTIONS[0])[0].image, "/assets/commands/boso.webp");
  for (const c of [...COMMANDS, ...COMMANDS_2]) { assert.match(c.bn, /[ঀ-৿]/); assert.ok(c.ro && c.en && c.alt, c.id); }
});

test("Commands 2 has content to learn: when you hear each phrase and how to show it; Learn comes first", () => {
  for (const c of COMMANDS_2) { assert.ok(c.when && c.when.length > 10, c.id + " when"); assert.ok(c.gesture && c.gesture.length > 10, c.id + " gesture"); }
  const sec2 = COMMAND_SECTIONS[1];
  assert.equal(sec2.activities?.[0], "learn");
  assert.deepEqual(sec2.activities, ["learn", "match", "listen", "doit"]);
  assert.ok(sec2.intro);
  assert.deepEqual(COMMAND_SECTIONS[0].activities, ["match"], "Commands 1 is unchanged");
});

test("listen and pick: each question has the right picture among the choices, with no repeats", () => {
  for (const choices of [3, 4]) {
    const r = newListenRound(C2, 10, choices, seeded(choices));
    assert.equal(r.questions.length, 10);
    assert.equal(new Set(r.questions.map((q) => q.id)).size, 10);
    for (const q of r.questions) {
      assert.equal(q.choices.length, choices);
      assert.equal(new Set(q.choices).size, choices);
      assert.ok(q.choices.includes(q.id));
      q.choices.forEach((c) => assert.ok(C2.includes(c)));
    }
  }
  assert.equal(newListenRound(C2, 50).questions.length, 10); // asking for more than exist gives all
});

test("listen and pick: right answer gives one star, a wrong one is marked and costs nothing", () => {
  let s = newListenRound(C2, 5, 3, seeded(3));
  const q = currentQuestion(s)!;
  const wrong = q.choices.find((c) => c !== q.id)!;
  const w = answerListen(s, wrong);
  assert.equal(w.outcome, "wrong");
  assert.deepEqual(w.state.wrong, [wrong]);
  assert.equal(w.state.stars, 0); assert.equal(w.state.tries, 1); assert.equal(w.state.answered, false);
  assert.equal(answerListen(w.state, wrong).outcome, "ignored", "a picture already tried is ignored");
  const ok = answerListen(w.state, q.id);
  assert.equal(ok.outcome, "correct");
  assert.equal(ok.state.stars, 1); assert.equal(ok.state.answered, true);
  assert.equal(answerListen(ok.state, q.id).outcome, "ignored", "no second star for the same question");
  assert.equal(answerListen(s, "not-a-choice").outcome, "ignored");
});

test("listen and pick: you cannot move on before answering, and the round ends after the last right answer", () => {
  let s = newListenRound(C2, 3, 3, seeded(5));
  assert.equal(nextListen(s), s, "next before answering does nothing");
  for (let k = 0; k < 3; k++) {
    const q = currentQuestion(s)!;
    const other = q.choices.find((c) => c !== q.id)!;
    s = answerListen(s, other).state;               // a wrong tap first
    assert.equal(isListenDone(s), false);
    s = answerListen(s, q.id).state;
    assert.equal(isListenDone(s), k === 2);
    s = nextListen(s);
    if (k < 2) { assert.equal(s.index, k + 1); assert.deepEqual(s.wrong, []); assert.equal(s.answered, false); }
  }
  assert.equal(s.stars, 3); assert.equal(s.tries, 3); assert.equal(s.index, 2, "stays on the last question");
});

test("mixed review draws from BOTH sections, with no repeats", () => {
  for (const size of [4, 5, 10]) {
    for (let seed = 1; seed <= 10; seed++) {
      const pool = mixedPool([C1, C2], size, seeded(seed));
      assert.equal(pool.length, size);
      assert.equal(new Set(pool).size, size);
      assert.ok(pool.some((id) => C1.includes(id)) && pool.some((id) => C2.includes(id)), `size ${size} seed ${seed}`);
    }
  }
  const balanced = mixedPool([C1, C2], 10, seeded(2));
  assert.equal(balanced.filter((id) => C1.includes(id)).length, 5);
  assert.equal(mixedPool([C1, C2], 99, seeded(2)).length, 20);
});

test("mixed review round: questions from both sections, choices from the whole pool, and it can be completed", () => {
  let s = newMixedRound([C1, C2], 10, 4, seeded(11));
  assert.equal(s.questions.length, 10);
  const ids = s.questions.map((q) => q.id);
  assert.ok(ids.some((i) => C1.includes(i)) && ids.some((i) => C2.includes(i)));
  assert.ok(s.questions.some((q) => q.choices.some((c) => C1.includes(c)) && q.choices.some((c) => C2.includes(c))), "some choices mix the sections");
  for (const q of s.questions) { assert.equal(q.choices.length, 4); assert.ok(q.choices.includes(q.id)); }
  for (let k = 0; k < 10; k++) { s = answerListen(s, currentQuestion(s)!.id).state; s = nextListen(s); }
  assert.equal(s.stars, 10); assert.equal(isListenDone(s), true);
});

test("do it cards: shuffled or in order, and stepping stops at the ends", () => {
  assert.deepEqual(doItOrder(C2, false), C2);
  const sh = doItOrder(C2, true, seeded(4));
  assert.deepEqual([...sh].sort(), [...C2].sort());
  assert.equal(stepCard(0, 10, -1), 0); assert.equal(stepCard(0, 10, 1), 1); assert.equal(stepCard(9, 10, 1), 9); assert.equal(stepCard(5, 10, -1), 4);
});
