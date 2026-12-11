/** Writes content-drafts/review-pronoun-sorter.md: every Bengali line of the "Apni, tumi or tui?" sorter with romanization, English and the answer,
 *  and the cards where family custom varies. Run: npx tsx scripts/review-sorter.ts */
import { writeFileSync } from "node:fs";
import { PRONOUN_SORTER, varyingCards } from "../src/data/pronoun-sorter";

const set = PRONOUN_SORTER;
const out: string[] = [
  `# Review: ${set.title} (grammar/apni-tumi-tui)`,
  "",
  "Generated from `src/data/pronoun-sorter.ts` by `scripts/review-sorter.ts`. All Bengali here needs the teacher's review.",
  "Please check: the person words, the Bengali situation phrases (they have no verbs, so they never give the answer away), and the answer for every card.",
  "",
  "Lesson title line (page heading): আপনি, তুমি না তুই? (apni, tumi na tui?) = Apni, tumi or tui?",
  "",
  "## Columns",
  "",
  "| id | Bengali | Romanized | Meaning |", "|---|---|---|---|",
  ...[...set.rounds[0].columns, ...set.rounds[4].columns].map((c) => `| ${c.id} | ${c.bn} | ${c.ro} | ${c.en} |`),
  "",
];
for (const r of set.rounds) {
  if (r.mixed) { out.push(`## Round: ${r.title}`, "", `Draws ${r.mixed} cards at random from the family, out and about, and friends rounds (same cards, listed there).`, ""); continue; }
  out.push(`## Round: ${r.title}`, "", r.blurb, "", "| Person (Bengali) | Romanized | Person (English) | Situation (Bengali) | Romanized | Situation (English) | Answer | Why (shown after a wrong drop) | Families differ? |", "|---|---|---|---|---|---|---|---|---|");
  for (const c of r.cards) out.push(`| ${c.person.bn} | ${c.person.ro} | ${c.person.en} | ${c.situation.bn} | ${c.situation.ro} | ${c.situation.en} | **${r.columns.find((x) => x.id === c.answer)!.bn}** (${c.answer}) | ${c.why} | ${c.varies ? "**yes**" : ""} |`);
  out.push("");
}
const v = varyingCards();
out.push(`## Cards where usage differs between families (${v.length}): please decide the default`, "", "| Round | Person | Default answer | What differs |", "|---|---|---|---|");
for (const { round, card } of v) out.push(`| ${round} | ${card.person.bn} ${card.person.ro} (${card.person.en}) | ${card.answer} | ${card.varies} |`);
out.push("");
writeFileSync("content-drafts/review-pronoun-sorter.md", out.join("\n"));
console.log(`written: ${set.rounds.reduce((n, r) => n + (r.mixed ? 0 : r.cards.length), 0)} cards, ${v.length} marked as varying`);
