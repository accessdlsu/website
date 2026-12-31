"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import pixel from "@/components/site/PixelControls.module.css";
import styles from "./polls.module.css";

type Props = {
  action: "create" | "open" | "close" | "respond";
  id?: number;
  label: string;
  onSuccess?: () => void;
  children?: ReactNode;
};

export default function PollForm({ action, id, label, onSuccess, children }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const member = action === "respond";

  return (
    <form aria-busy={pending} className={styles.stack} onSubmit={event => {
      event.preventDefault();
      if (action === "close" && !confirm("Close this poll or survey permanently?")) return;
      const form = event.currentTarget;
      const fields = new FormData(form);
      const body = member ? { id, answer: fields.get("answer") }
        : action === "create" ? {
          ...(fields.get("deadline") ? { deadline: Date.parse(fields.get("deadline") + ":00+08:00") / 1000 } : {}),
          ...(fields.has("share") ? { share: true } : {}),
          action, question: fields.get("question"),
          choices: fields.has("choices") ? String(fields.get("choices")).trim().split(/\r?\n/) : null,
        } : { action, id };
      setMessage("");
      startTransition(async () => {
        try {
          const response = await fetch(member ? "/api/members/polls" : "/api/officers/polls", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
          });
          if (!response.ok) {
            const result = await response.json();
            setMessage(result && typeof result === "object" && "error" in result && typeof result.error === "string"
              ? result.error : "Could not save. Refresh before retrying.");
            return;
          }
          form.reset();
          if (action === "create") setMessage("Draft created.");
          onSuccess?.();
          router.refresh();
        } catch {
          setMessage("Could not confirm the change. Refresh before retrying.");
        }
      });
    }}>
      <fieldset disabled={pending} className={styles.stack}>
        {children}
        <button className={action === "close" ? pixel.danger : pixel.primary}>
          {pending ? "Saving…" : label}
        </button>
      </fieldset>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
