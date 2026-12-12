/** Writes content-drafts/review-kids-exam.md: what the Kids exam covers, every word it can ask about, and one sample paper with the answers.
 *  Every attempt in the app draws a new paper from these words. Run: npx tsx scripts/review-kids-exam.ts */
import { writeFileSync } from "node:fs";
import { generateExam, KIDS_EXAM_TOPICS } from "../src/lib/examgen";
import { getExam } from "../src/data/exams";
import { getKidTopic } from "../src/data/kids-topics";

const def = getExam("kids")!;
const cell = (o: unknown) => (typeof o === "string" ? o : `${(o as { bn: string }).bn} (${(o as { ro: string }).ro})`);
const out: string[] = [
  "# Review: Kids exam (kids/exam)",
  "",
  `${def.count} multiple choice questions, one mark each, ${def.count} marks in all, ${def.minutes} minutes. Pass mark ${def.pass}% (${Math.ceil((def.count * def.pass) / 100)} of ${def.count}).`,
  "Four choices per question. Each attempt draws a new paper from the words below, so students sitting it again do not see the same questions.",
  "Order: colours (10), animals (9), body parts (9), commands (9), days of the week (9), then what the question words mean (4).",
  "Question types: a picture and the Bengali word for it; Bengali to English; English to Bengali; listening (press Play); and, for the days, which day comes after, before or between.",
  "Commands 2 (Around the House) and the number, fruit and family topics are not included. All Bengali here needs the teacher's review.",
  "",
  "## Words the exam can ask about",
  "",
];
for (const t of KIDS_EXAM_TOPICS) {
  const topic = getKidTopic(t.id)!;
  out.push(`### ${t.label} (${topic.words.length} words)`, "", "| Bengali | Romanization | English |", "|---|---|---|", ...topic.words.map((w) => `| ${w.bn} | ${w.ro} | ${w.en} |`), "");
}
out.push("## One sample paper, with the answers", "", "A picture question shows the picture in the app; here it is described by its answer in brackets.", "");
const qs = generateExam("kids", def.count);
qs.forEach((q, i) => {
  out.push(`**${i + 1}. [${q.topic}] ${q.inst}**`, "", `${q.pic ? "(picture) " : ""}${q.audio ? `(audio: ${q.audio}) ` : ""}${q.q}${q.sentence ? `  ${q.sentence.bn}` : ""}`, "");
  q.options.forEach((o, k) => out.push(`- ${"ABCD"[k]}. ${cell(o)}${k === q.answer ? "  ✔" : ""}`));
  out.push("");
});
writeFileSync("content-drafts/review-kids-exam.md", out.join("\n"));
console.log("wrote content-drafts/review-kids-exam.md");
