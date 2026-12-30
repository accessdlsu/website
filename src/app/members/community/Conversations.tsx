"use client";

import { useRef, useState } from "react";
import { ChevronRight, Reply, Send, Trash2, X } from "lucide-react";
import { Ace, aceNames } from "@/components/site/Ace";
import { ProfileCard } from "../ProfileCard";
import type { MemberEdition } from "@/lib/cardEditions";
import foil from "../ProfileCard.module.css";
import { request, useFeed, type usePlaza } from "./usePlaza";
import s from "./Plaza.module.css";

type Topic = { id: number; title: string; body: string; author: string; created: number; mine: number; kind: string };
type Letter = Topic & { topic: number };
type Card = { name: string; edition: MemberEdition; detail: string; bio: string };
const reactions = { heart: "♥", cheer: "🙌", star: "★" };
type Post = Omit<Topic, "title" | "kind"> & {
  replyToAuthor?: string; reactions: Record<keyof typeof reactions, number>; myReaction?: string;
};
type Props = {
  place: string; topic: number; navigate: (id: number) => void; officer: boolean;
  live: ReturnType<typeof usePlaza>; busy: boolean; setBusy: (busy: boolean) => void;
};
const stickers = [0, 3, 5, 6];
const tag = (i: number) => "[Ace: " + aceNames[i] + "]";
const date = (time: number) => new Date(time * 1000).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function Conversations(props: Props) {
  const { topic, place, live, busy, setBusy, navigate } = props;
  const [error, setError] = useState("");
  const room = ["cafe", "campfire", "arcade"].includes(place);
  async function save(data: object, success?: (id: number) => void) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await request<{ id: number }>("", data);
      success?.(result.id);
      live.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save. Try again.");
    } finally { setBusy(false); }
  }

  return <div className={s.content} aria-busy={busy}>
    {error && <p role="alert">{error}</p>}
    {topic ? <Conversation {...props} save={save}/> : <>
      {place !== "post" && <details className={s.create}>
        <summary>＋ {room ? "Create a room" : "Start a discussion"}</summary>
        <form onSubmit={e => {
          e.preventDefault();
          const values = Object.fromEntries(new FormData(e.currentTarget));
          void save({ ...values, action: "create", place, kind: room ? "room" : "thread" }, navigate);
        }}>
          <label>Title<input required name="title" maxLength={100}/></label>
          <label>{room ? "Description" : "Opening post"}<textarea name="body" required rows={3} maxLength={2000}/></label>
          <button disabled={busy}>{room ? "Open room" : "Publish discussion"}</button>
        </form>
      </details>}
      <Listings {...props}/>
    </>}
  </div>;
}

function Listings({ place, live, navigate, busy }: Props) {
  const mail = place === "post";
  const { data, error } = useFeed<Letter[]>(mail ? "?inbox=1" : "?place=" + place, live.revision);
  const [query, filter] = useState("");
  const results = data?.filter(row => (row.title + " " + row.author + " " + row.body).toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    {mail && <p>Replies to your posts, activity in your topics and @mentions of your full name.</p>}
    <input type="search" placeholder={mail ? "Search mail" : "Search conversations"} aria-label="Search conversations"
      value={query} onChange={e => filter(e.target.value)}/>
    {error || (!results ? "Loading…" : !results.length && <p>{query ? "No matches." : mail ? "Your mailbox is empty." : "No conversations yet. Start the first one!"}</p>)}
    {results?.map(row => <button key={row.id} className={s.listing} disabled={busy} onClick={() => navigate(mail ? row.topic : row.id)}>
      <span><strong translate="no">{row.title}</strong><small>{row.author} · {date(row.created)}</small>
        <span translate="no">{row.body}</span></span><ChevronRight aria-hidden/>
    </button>)}
  </>;
}

function Conversation({ topic, live, navigate, busy, officer, save }: Props & {
  save: (data: object, success?: (id: number) => void) => Promise<void>;
}) {
  const { data: entry, error } = useFeed<Topic>("?entry=" + topic, live.revision);
  const posts = useFeed<Post[]>("?topic=" + topic, live.revision);
  const [reply, setReply] = useState<Post>();
  const [card, showCard] = useState<Card | null>();
  const viewer = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const chat = entry?.kind === "room";
  const remove = (action: "delete" | "deletePost", id: number) => <button className={s.delete} disabled={busy}
    aria-label={action === "delete" ? "Delete conversation" : "Delete post"} onClick={() => {
      if (confirm(action === "delete" ? "Delete this conversation and all its posts?" : "Delete this post?"))
        void save({ action, id }, () => { if (action === "delete") navigate(0); else if (reply?.id === id) setReply(undefined); });
    }}><Trash2 size={16}/></button>;
  if (error || !entry) return <p role="status">{error || "Loading…"}</p>;
  return <>
    <article className={s.opening}>
      {(!!entry.mine || officer) && remove("delete", topic)}
      <h3 translate="no">{entry.title}</h3><small>{entry.author} · {date(entry.created)}</small>
      <p translate="no">{entry.body}</p>
    </article>
    <form className={s.composer} onSubmit={e => {
      e.preventDefault();
      const form = e.currentTarget;
      void save({ action: "post", id: topic, body: input.current?.value, replyTo: reply?.id }, () => {
        form.reset(); setReply(undefined);
      });
    }}>
      {reply && <button type="button" onClick={() => setReply(undefined)}>Reply to {reply.author} <X size={15}/></button>}
      <textarea ref={input} disabled={busy} rows={2} maxLength={2000} required aria-label={chat ? "Message" : "Reply"}
        placeholder={chat ? "Write a message…" : "Write a reply…"} onChange={live.signal}/>
      <div className={s.tools}>
        {stickers.map(i => <button key={i} className={s.sticker} disabled={busy} type="button" aria-label={"Insert " + aceNames[i] + " sticker"}
          onClick={() => { const box = input.current;
            if (box && box.value.length + tag(i).length <= box.maxLength) {
              box.setRangeText(tag(i), box.selectionStart, box.selectionEnd, "end");
              box.focus();
            } }}><Ace index={i}/></button>)}
        <button disabled={busy}><Send size={16}/>{chat ? "Send" : "Reply"}</button>
      </div>
    </form>
    <small role="status">{live.typing ? live.typing + " is typing…" : live.online ? "Live • Newest first" : "Reconnecting • Refresh for updates"}</small>
    {posts.error || (!posts.data ? "Loading…" : !posts.data.length && <p>Be the first to reply.</p>)}
    {posts.data?.map(post => {
      const sticker = stickers.find(i => post.body === tag(i));
      return <article className={s.bubble} data-mine={!!post.mine} key={post.id}>
        {(!!post.mine || officer) && remove("deletePost", post.id)}
        <button className={s.author} onClick={async () => {
          showCard(undefined); viewer.current?.showModal();
          try { showCard(await request<Card>("?card=" + post.id)); } catch { showCard(null); }
        }}><Ace index={0} headOnly/><span translate="no">{post.author}</span></button>
        <small>{date(post.created)}</small>
        {post.replyToAuthor && <small>↳ {post.replyToAuthor}</small>}
        {sticker !== undefined ? <span role="img" aria-label={aceNames[sticker]}><Ace index={sticker}/></span> : <p translate="no">{post.body}</p>}
        <div className={s.tools}>
          {(Object.keys(reactions) as (keyof typeof reactions)[]).map(key =>
            <button key={key} type="button" aria-label={key + " " + post.reactions[key]} disabled={busy}
              aria-pressed={post.myReaction === key} onClick={() => save({ action: "react", id: post.id, reaction: post.myReaction === key ? "" : key })}>
              {reactions[key]} {post.reactions[key] || ""}
            </button>)}
          <button disabled={busy} onClick={() => { setReply(post); input.current?.focus(); }}><Reply size={16}/>Reply</button>
        </div>
      </article>;
    })}
    <dialog className={s.viewer} ref={viewer} aria-label="Member card">
      <button aria-label="Close card" onClick={() => viewer.current?.close()}><X/></button>
      {card ? <div className={foil.deck}><ProfileCard portrait={<Ace index={0} headOnly/>} name={card.name} edition={card.edition} detail={card.detail}>
        {card.bio && <p translate="no">{card.bio}</p>}
      </ProfileCard></div> : <p>{card === null ? "No member card available." : "Loading card…"}</p>}
    </dialog>
  </>;
}
