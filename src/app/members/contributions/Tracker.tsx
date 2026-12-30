"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Contribution } from "@/lib/contributions";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import s from "./tracker.module.css";

export default function Tracker({ items }: { items: Contribution[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function update(url: string, remove = false, form?: HTMLFormElement) {
    setMessage(remove ? "Removing…" : "Checking GitHub…");
    startTransition(async () => {
      try {
        const response = await fetch("/api/members/contributions", {
          method: remove ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        if (response.status !== 204) {
          const result = await response.json() as { error?: unknown };
          setMessage(typeof result.error === "string" ? result.error : "Could not update tracker.");
          return;
        }
        form?.reset();
        setMessage(remove ? "Removed from your tracker." : "Checked and saved.");
        startTransition(() => router.refresh());
      } catch {
        setMessage("Could not reach the tracker. Try again.");
      }
    });
  }

  return (
    <section className={`${pixel.panel} ${s.panel}`} aria-label="Tracked pull requests">
      <div className={s.stats}>
        {(["open", "merged", "closed"] as const).map(state => (
          <div key={state} data-state={state}>
            <strong>{items.filter(item => item.state === state).length}</strong>
            {state}
          </div>
        ))}
      </div>
      <form aria-busy={pending} onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        update(String(new FormData(form).get("url")).trim(), false, form);
      }}>
        <label htmlFor="pr" className={s.label}><QuestIcon href="/academics/projects" />Public pull request URL</label>
        <div className="mt-2 flex flex-wrap gap-3">
          <input className={pixel.input} id="pr" type="url" required name="url" maxLength={200} readOnly={pending}
            placeholder="https://github.com/owner/repo/pull/123" />
          <button className={pixel.primary} disabled={pending}>Track PR</button>
        </div>
      </form>
      <p role="status" className={s.message}>{message}</p>
      {!items.length && <p className={s.empty}>No pull requests tracked yet.</p>}
      <ul>
        {items.map(item => (
          <li key={item.url}>
            <div className="min-w-0 flex-1">
              <span data-state={item.state} className="font-bold uppercase">{item.state}</span>
              <span className="ml-3 text-[15px]">Checked {new Date(item.checked_at * 1000).toISOString().slice(0, 16).replace("T", " ")} UTC</span>
              <a href={item.url} referrerPolicy="no-referrer" className="block font-bold underline underline-offset-4">
                {item.title}
              </a>
              <small>{item.url.slice("https://github.com/".length).replace("/pull/", " #")}</small>
            </div>
            <div className="flex flex-wrap gap-3">
              <button className={pixel.secondary} disabled={pending} onClick={() => update(item.url)}>Refresh</button>
              <button className={pixel.danger} disabled={pending} onClick={() => update(item.url, true)}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
