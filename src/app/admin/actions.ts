"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser, normalizeEmail, validEmail } from "@/lib/auth";
import { appBase } from "@/lib/base-url";
import { query } from "@/lib/db";
import { sendInviteEmail, sendTrialEmail } from "@/lib/email";
import { cleanLessonIds } from "@/lib/lesson-files";
import { deleteObject } from "@/lib/storage";

async function requireAdmin() {
  const user = await getUser();
  if (!user?.isAdmin) throw new Error("Forbidden");
}

/** Goes back to the admin tab the action came from, with a short confirmation shown as a toast. */
function done(fd: FormData, fallbackTab: string, notice: string): never {
  const t = String(fd.get("tab") ?? fallbackTab);
  const tab = ["overview", "students", "feedback", "payments"].includes(t) ? t : fallbackTab;
  redirect(`/admin?tab=${tab}&notice=${encodeURIComponent(notice)}`);
}

const emailOf = (fd: FormData) => normalizeEmail(String(fd.get("email") ?? ""));

export async function addStudent(fd: FormData) {
  await requireAdmin();
  const email = emailOf(fd);
  if (!validEmail(email)) done(fd, "students", "That email address doesn't look right.");
  const note = String(fd.get("note") ?? "").slice(0, 200);
  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  const grant = fd.get("grant") === "on";
  await query(
    `INSERT INTO students (email, note, name, access_expires_at)
     VALUES ($1, $2, $4, CASE WHEN $3 THEN now() + interval '12 months' END)
     ON CONFLICT (email) DO NOTHING`,
    [email, note, grant, name],
  );
  done(fd, "students", `${email} added${grant ? " with 12 months of access" : ""}.`);
}

/** Sets or changes the name shown in the greeting. Only the first word is shown to other students. */
export async function setStudentName(fd: FormData) {
  await requireAdmin();
  const email = emailOf(fd);
  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  await query("UPDATE students SET name = $2 WHERE email = $1", [email, name]);
  done(fd, "students", name ? `Name for ${email} saved: ${name}.` : `Name for ${email} cleared.`);
}

/** Adds 12 months, counted from today or from the current expiry if that is later. */
export async function grantYear(fd: FormData) {
  await requireAdmin();
  await query(
    `UPDATE students SET access_expires_at = GREATEST(now(), COALESCE(access_expires_at, now())) + interval '12 months'
     WHERE email = $1`,
    [emailOf(fd)],
  );
  done(fd, "students", `12 months added for ${emailOf(fd)}.`);
}

/** A short trial: gives access for a number of days from now (or from the current expiry if that is later), and adds the person if they are new. */
export async function grantTrial(fd: FormData) {
  await requireAdmin();
  const email = emailOf(fd);
  if (!validEmail(email)) done(fd, "students", "That email address doesn't look right.");
  const days = [1, 3, 7, 14].includes(Number(fd.get("days"))) ? Number(fd.get("days")) : 1;
  await query(
    `INSERT INTO students (email, note, access_expires_at) VALUES ($1, $2, now() + make_interval(days => $3))
     ON CONFLICT (email) DO UPDATE SET access_expires_at = GREATEST(now(), COALESCE(students.access_expires_at, now())) + make_interval(days => $3)`,
    [email, `${days}-day trial`, days],
  );
  let mailed = "";
  if (fd.get("notify") === "on") {
    try {
      await sendTrialEmail(email, days, `${await appBase()}/login`);
      mailed = " The welcome email was sent.";
    } catch (e) {
      console.error("trial email failed", e);
      mailed = " The welcome email could not be sent.";
    }
  }
  done(fd, "students", `${email} has ${days} day${days === 1 ? "" : "s"} of access from now.${mailed}`);
}

export async function revokeAccess(fd: FormData) {
  await requireAdmin();
  await query("UPDATE students SET access_expires_at = NULL WHERE email = $1", [emailOf(fd)]);
  done(fd, "students", `Access removed for ${emailOf(fd)}.`);
}

export async function removeStudent(fd: FormData) {
  await requireAdmin();
  const email = emailOf(fd);
  await query("DELETE FROM students WHERE email = $1", [email]);
  await query("DELETE FROM progress WHERE email = $1", [email]);
  done(fd, "students", `${email} removed.`);
}

/** Emails the person a link to the site. Nothing is stored and no access is granted: they pay like anyone else. */
export async function inviteSomeone(fd: FormData) {
  await requireAdmin();
  const email = emailOf(fd);
  if (!validEmail(email)) redirect("/admin?tab=students&invite=invalid");
  let result = "sent";
  try {
    await sendInviteEmail(email, `${await appBase()}/buy`);
  } catch (e) {
    console.error("invite email failed", e);
    result = "failed";
  }
  redirect(`/admin?tab=students&invite=${result}&to=${encodeURIComponent(email)}&notice=${encodeURIComponent(result === "sent" ? `Invite sent to ${email}.` : "The invite could not be sent.")}`);
}

export async function resolveFeedback(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  if (!Number.isInteger(id)) return;
  await query("UPDATE feedback SET resolved = NOT resolved WHERE id = $1", [id]);
  done(fd, "feedback", "Feedback updated.");
}

export async function setBuddies(fd: FormData) {
  await requireAdmin();
  const value = fd.get("on") === "1" ? "on" : "off";
  await query("INSERT INTO app_flags (key, value) VALUES ('buddies', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [value]);
  revalidatePath("/learn/leaderboard");
  done(fd, "overview", value === "on" ? "Practice buddies are on." : "Practice buddies are off.");
}

/** Remove a lesson PDF: the file, and everywhere it was shown. */
export async function deleteLessonFile(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  if (!Number.isInteger(id)) return;
  const [row] = await query<{ storage_key: string }>("DELETE FROM lesson_files WHERE id = $1 RETURNING storage_key", [id]);
  if (row) await deleteObject(row.storage_key).catch(() => undefined);
  revalidatePath("/admin/files");
  redirect("/admin/files?notice=" + encodeURIComponent("PDF removed."));
}

/** Change the lessons a PDF appears in. */
export async function retagFile(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const lessons = cleanLessonIds(fd.getAll("lesson"));
  if (!Number.isInteger(id) || !lessons.length) redirect("/admin/files?notice=" + encodeURIComponent("Choose at least one lesson."));
  await query("DELETE FROM lesson_file_links WHERE file_id = $1", [id]);
  for (const l of lessons) await query("INSERT INTO lesson_file_links (file_id, lesson_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [id, l]);
  revalidatePath("/admin/files");
  redirect("/admin/files?notice=" + encodeURIComponent("Lessons updated."));
}
