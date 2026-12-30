import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function member() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email?.endsWith("@dlsu.edu.ph")) redirect("/");
  return { email, name: session?.user?.name || email.split("@")[0], db: await getDB() };
}

export async function updateWorkspace(data: FormData) {
  "use server";
  const { email, db } = await member();
  const field = (name: string) => String(data.get(name) ?? "").trim();
  const action = field("action");
  const invalid = new Error("Invalid workspace fields");
  try {
    if (action === "profile") {
      const name = field("name");
      const program = field("program");
      const bio = field("bio");
      if (!name || name.length > 60 || program.length > 80 || bio.length > 500) throw invalid;
      await db
        .prepare(
          `INSERT INTO member_profiles (email, display_name, program, bio, listed)
        VALUES (?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET display_name=excluded.display_name,
        program=excluded.program, bio=excluded.bio, listed=excluded.listed`,
        )
        .bind(email, name, program, bio, Number(data.has("listed")))
        .run();
    } else if (action === "add") {
      const course = field("course");
      const title = field("title");
      const due = field("due");
      if (
        !course ||
        !title ||
        course.length > 30 ||
        title.length > 150 ||
        !/^\d{4}-\d\d-\d\d$/.test(due) ||
        !Number.isFinite(Date.parse(due)) ||
        new Date(due).toISOString().slice(0, 10) !== due
      )
        throw invalid;
      await db
        .prepare("INSERT INTO study_tasks (email,course,title,due) VALUES (?,?,?,?)")
        .bind(email, course, title, due)
        .run();
    } else {
      const id = Number(field("id"));
      if (!Number.isSafeInteger(id) || id <= 0 || !["complete", "reopen", "delete"].includes(action))
        throw invalid;
      const result =
        action === "delete"
          ? await db.prepare("DELETE FROM study_tasks WHERE email=? AND id=?").bind(email, id).run()
          : await db
              .prepare("UPDATE study_tasks SET done=? WHERE email=? AND id=?")
              .bind(Number(action === "complete"), email, id)
              .run();
      if (!result.meta.changes) throw invalid;
    }
  } catch (error) {
    if (error === invalid) redirect("/members?error=invalid");
    redirect("/members?error=save");
  }
  revalidatePath("/members");
  if (action === "profile") revalidatePath("/members/directory");
  redirect("/members?saved=" + action + (action === "profile" ? "#profile" : "#planner"));
}
