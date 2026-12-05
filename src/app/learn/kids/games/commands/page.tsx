import { COMMAND_SECTIONS, resolveSection } from "@/data/commands-game";
import { requireAccess } from "@/lib/access";
import CommandsHub from "../../wizard/CommandsHub";

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string; a?: string }> }) {
  await requireAccess();
  const { s, a } = await searchParams;
  const sections = COMMAND_SECTIONS.map((sec) => ({
    id: sec.id, title: sec.title, blurb: sec.blurb, progressId: sec.progressId, activities: sec.activities ?? (["match", "listen", "doit"] as const).slice(), notes: sec.notes,
    items: resolveSection(sec),
  }));
  return (
    <main className="wide" data-seg="kids">
      <CommandsHub sections={sections} initialSection={s} initialActivity={a} />
    </main>
  );
}
