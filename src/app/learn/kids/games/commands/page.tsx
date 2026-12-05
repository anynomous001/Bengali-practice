import { COMMAND_SECTIONS, resolveSection } from "@/data/commands-game";
import { requireAccess } from "@/lib/access";
import CommandsHub from "../../wizard/CommandsHub";

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string; a?: string }> }) {
  await requireAccess();
  const { s, a } = await searchParams;
  const sections = COMMAND_SECTIONS.map((sec) => ({
    id: sec.id, title: sec.title, blurb: sec.blurb, progressId: sec.progressId, activities: sec.activities ?? (["learn", "match", "listen", "doit"] as const).slice(), intro: sec.intro, notes: sec.notes,
    cardsHref: sec.id === "commands-2" ? "/learn/kids/commands-2/learn" : undefined,
    items: resolveSection(sec),
  }));
  return (
    <main className="wide" data-seg="kids">
      <CommandsHub sections={sections} initialSection={s} initialActivity={a} />
    </main>
  );
}
