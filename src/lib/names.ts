// Student names. The teacher can give each student a name (admin page) and a student can choose a display name on My progress.
// Other students only ever see a FIRST name, so the whole name is never shown on the leaderboard.

/** The first name from whatever was typed: the first word, trimmed and limited in length. Email addresses and empty text give null. */
export function firstName(text: string | null | undefined): string | null {
  const word = (text ?? "").trim().split(/\s+/)[0] ?? "";
  if (!word || word.includes("@")) return null;
  return word.slice(0, 24);
}

/** The name shown on the leaderboard: the student's own display name, else the name the teacher gave, else a stable "Student 123". Always one word. */
export function boardName(displayName: string | null | undefined, teacherName: string | null | undefined, fallback: string): string {
  return firstName(displayName) ?? firstName(teacherName) ?? fallback;
}
