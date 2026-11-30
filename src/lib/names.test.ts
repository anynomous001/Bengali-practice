import { test } from "node:test";
import assert from "node:assert/strict";
import { boardName, firstName } from "./names";

test("first name: the first word only", () => {
  assert.equal(firstName("Pritam Chakraborty"), "Pritam");
  assert.equal(firstName("  Rahul   Sen "), "Rahul");
  assert.equal(firstName("Anita"), "Anita");
});
test("first name: empty, missing and email-like text give nothing", () => {
  for (const x of ["", "   ", null, undefined, "pritam@example.com", "a@b.c Smith"]) assert.equal(firstName(x as string | null | undefined), null, String(x));
});
test("first name: very long words are cut", () => {
  assert.equal(firstName("A".repeat(60))!.length, 24);
});
test("board name: own display name first, then the teacher's name, then the fallback, always one word", () => {
  assert.equal(boardName("Pri Chak", "Pritam Chakraborty", "Student 123"), "Pri");
  assert.equal(boardName(null, "Pritam Chakraborty", "Student 123"), "Pritam");
  assert.equal(boardName("  ", "", "Student 123"), "Student 123");
  assert.equal(boardName(undefined, undefined, "Student 123"), "Student 123");
});
