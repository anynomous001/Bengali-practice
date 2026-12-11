import { requireAccess } from "@/lib/access";
import { loadGrammarProgress } from "@/lib/progress";
import { GA_AFTER_PLACE, GA_ASK, GA_BUILD_ROUND, GA_FOLLOW, GA_LESSON_ID, GA_MAPS, GA_PASS_PCT, GA_PICK, GA_POLITE, GA_REPLY, GA_ROUTES, GA_WORDS, GA_WORKED } from "@/data/directions";
import LessonFrame from "../../LessonFrame";
import Reader from "./Reader";
import Practice from "./Practice";

export default async function Page() {
  await requireAccess();
  const prog = await loadGrammarProgress();
  const best = Object.fromEntries(["follow", "pick", "build"].flatMap((id) => { const p = prog[`directions:getting-around:${id}`]; return p ? [[id, { score: p.score, total: p.total }]] : []; }));
  const toc = [
    { id: "sec-words", label: "The words you need" },
    { id: "sec-ask", label: "How to ask" },
    { id: "sec-reply", label: "What people say back" },
    { id: "sec-polite", label: "Polite words for a stranger" },
    { id: "sec-maps", label: "Three maps, worked through" },
    { id: "sec-roleplay", label: "Try it in a conversation" },
    { id: "sec-practice", label: "Practice" },
  ];
  return (
    <LessonFrame lessonId={GA_LESSON_ID} toc={toc}>
      <Reader words={GA_WORDS} afterPlace={GA_AFTER_PLACE} ask={GA_ASK} reply={GA_REPLY} polite={GA_POLITE} maps={GA_MAPS} routes={GA_ROUTES} worked={GA_WORKED} />
      <section id="sec-practice" className="g-sec">
        <h2>Practice</h2>
        <div className="g-section">
          <Practice maps={GA_MAPS} routes={GA_ROUTES} follow={GA_FOLLOW} pick={GA_PICK} build={GA_BUILD_ROUND} best={best} passPct={GA_PASS_PCT} />
        </div>
      </section>
    </LessonFrame>
  );
}
