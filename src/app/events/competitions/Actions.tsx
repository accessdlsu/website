"use client";

import { useState, type ReactNode } from "react";
import { signIn } from "next-auth/react";
import pixel from "@/components/site/PixelControls.module.css";
import s from "./Challenges.module.css";

export function SignIn() {
  return <button className={pixel.primary} onClick={() => signIn("google")}>Sign in with DLSU</button>;
}

export function Print() {
  return <button className={pixel.primary} onClick={() => window.print()}>Print certificate</button>;
}

export function Action({ action, id, label, children }: {
  action: "submit" | "create" | "close" | "approve" | "return";
  id?: string | number;
  label: string;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form aria-busy={busy} className={s.form} onSubmit={async event => {
      event.preventDefault();
      if (busy || (action === "close" && !confirm("Permanently close submissions, including retries?"))) return;
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      setBusy(true);
      setError("");
      try {
        const response = await fetch(action === "submit" ? "/api/events/competitions" : "/api/officers/challenges", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...fields, action, id: id?.toString() }),
        });
        const data = await response.json() as { ok?: boolean; error?: string };
        if (response.ok && data.ok) return window.location.reload();
        setError(data.error || "Refresh and try again.");
      } catch {
        setError("Could not confirm the change. Check your connection and refresh.");
      }
      setBusy(false);
    }}>
      {children}
      <button className={action === "close" ? pixel.danger : action === "return" ? pixel.secondary : pixel.primary} disabled={busy}>{busy ? "Saving…" : label}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export function CreateChallenge() {
  const [project, setProject] = useState(false);
  return (
    <Action action="create" label="Publish challenge">
      <label>Format<select className={pixel.input} name="kind" onChange={e => setProject(e.target.value === "project")}>
        <option value="competition">Competition</option>
        <option value="project">Guided project</option>
      </select></label>
      <label>Title<input className={pixel.input} name="title" required maxLength={100} /></label>
      <label>Rules and required evidence<textarea className={pixel.input} name="instructions" required maxLength={2000} /></label>
      {project && <label>Project steps (at least two, one per line)
        <textarea className={pixel.input} name="steps" required maxLength={3000} />
      </label>}
      <label>Skill badge<input className={pixel.input} name="badge" required maxLength={60} /></label>
      <label>Points<input className={pixel.input} name="points" type="number" required min={1} max={1000} /></label>
    </Action>
  );
}
