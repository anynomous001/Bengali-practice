import { requireAccess } from "@/lib/access";
import { loadGrammarProgress } from "@/lib/progress";
import { SENTENCE_TILES } from "@/data/sentence-tiles";
import LessonFrame from "../../LessonFrame";
import TilesRunner from "./TilesRunner";

export default async function Page() {
  await requireAccess();
  const set = SENTENCE_TILES;
  const prog = await loadGrammarProgress();
  const best = Object.fromEntries(set.rounds.flatMap((r) => { const p = prog[`tiles:${set.id}:${r.id}`]; return p ? [[r.id, { score: p.score, total: p.total }]] : []; }));
  return (
    <LessonFrame lessonId={set.lessonId}>
      <h1>{set.title} <span lang="bn">বাক্য গড়ো</span></h1>
      <p className="lede">{set.blurb}</p>
      <TilesRunner rounds={set.rounds} best={best} passPct={set.passPct} />
    </LessonFrame>
  );
}
