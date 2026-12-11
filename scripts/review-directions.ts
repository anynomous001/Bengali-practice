/** Writes content-drafts/review-directions.md: every Bengali line of "Getting around" with romanization and English, the routes with the place each one ends at.
 *  Run: npx tsx scripts/review-directions.ts */
import { writeFileSync } from "node:fs";
import { GA_AFTER_PLACE, GA_ASK, GA_BUILD, GA_MAPS, GA_POLITE, GA_REPLY, GA_ROUTES, GA_WORDS, GA_WORKED } from "../src/data/directions";
import { sayRoute } from "../src/lib/directions";

const out: string[] = [
  "# Review: Getting around (speaking/getting-around)",
  "",
  "Generated from `src/data/directions.ts` by `scripts/review-directions.ts`. All Bengali here needs the teacher's review.",
  "Please check: the spelling of ডান দিকে / বাঁ দিকে and the romanization (ba dike, shamne, pichhone), the polite forms (যান, ঘুরুন, থামুন; যাবেন, ঘুরবেন),",
  "the forms of address for strangers (দাদা, দিদি, কাকু), place names (চৌমাথা was left out on purpose), and every sentence below.",
  "Every route was walked on its map by a test, so the turns and sides in the Bengali match the drawings.",
  "",
];
const table = (rows: string[][], head: string[]) => { out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`); for (const r of rows) out.push(`| ${r.join(" | ")} |`); out.push(""); };
out.push("## Words", "");
for (const g of GA_WORDS) { out.push(`### ${g.title}`, ""); table(g.items.map(([b, r, e]) => [b, r, e]), ["Bengali", "Romanization", "English"]); }
out.push("### Words that follow a place", ""); table(GA_AFTER_PLACE.map(([b, r, e]) => [b, r, e]), ["Bengali", "Romanization", "English"]);
for (const [title, groups] of [["How to ask", GA_ASK], ["What people say back", GA_REPLY], ["Polite words for a stranger", GA_POLITE]] as const) {
  out.push(`## ${title}`, "");
  for (const g of groups) { out.push(`### ${g.title}`, ""); if (g.note) out.push(g.note, ""); table(g.items.map(([b, r, e]) => [b, r, e]), ["Bengali", "Romanization", "English"]); }
}
out.push("## Maps and places", "");
for (const m of GA_MAPS) { out.push(`### ${m.bn} (${m.title})`, ""); table(m.places.map((p) => [p.label.join(" "), p.ro, p.en]), ["Place", "Romanization", "English"]); }
out.push("## Routes", "", "Each route starts at the dot on its map. “Reading” routes are worked in the lesson; “practice” routes are used in the follow-the-directions round.", "");
for (const r of GA_ROUTES) {
  const m = GA_MAPS.find((x) => x.id === r.map)!; const say = sayRoute(r); const end = m.places.find((p) => p.id === r.to)!;
  out.push(`### ${m.title}: ${r.asks} (${GA_WORKED.includes(r.id) ? "reading" : "practice"})`, "", `- Bengali: ${say.bn}`, `- Romanization: ${say.ro}`, `- English: ${say.en}`, `- Answer: ${end.label.join(" ")} (${end.en})`, "");
}
out.push("## Build the sentence (tiles)", "");
table(GA_BUILD.map((i) => [i.answers.map((a) => a.words.map((w) => w.bn).join(" ") + a.mark).join("<br>"), i.answers[0].words.map((w) => w.ro).join(" "), i.en, i.distractors.map((d) => d.bn).join(", ")]), ["Bengali (accepted orders)", "Romanization", "English", "Wrong tiles"]);
writeFileSync("content-drafts/review-directions.md", out.join("\n"));
console.log("wrote content-drafts/review-directions.md");
