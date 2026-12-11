import { requireAccess } from "@/lib/access";
import { loadGrammarProgress } from "@/lib/progress";
import { PRONOUN_SORTER } from "@/data/pronoun-sorter";
import LessonFrame from "../../LessonFrame";
import SorterRunner from "./SorterRunner";

export default async function Page() {
  await requireAccess();
  const set = PRONOUN_SORTER;
  const prog = await loadGrammarProgress();
  const best = Object.fromEntries(set.rounds.flatMap((r) => (prog[`sorter:${set.id}:${r.id}`] ? [[r.id, { score: prog[`sorter:${set.id}:${r.id}`].score, total: prog[`sorter:${set.id}:${r.id}`].total }]] : [])));
  return (
    <LessonFrame lessonId={set.lessonId}>
      <h1>{set.title} <span lang="bn">আপনি, তুমি না তুই?</span></h1>
      <p className="lede">{set.blurb}</p>
      <SorterRunner rounds={set.rounds} best={best} passPct={set.passPct} />
    </LessonFrame>
  );
}
