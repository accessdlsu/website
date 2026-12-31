"use client";

import Image from "next/image";
import { signIn, useSession } from "next-auth/react";
import { exportBingo } from "./export";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Odometer } from "@accessdlsu/ui";
import { callFrames, callLabel, cooldown, draw, letters, newGame, numbers, restoreGame, type Game } from "@/lib/bingo";
import pixel from "@/components/site/PixelControls.module.css";
import s from "./bingo.module.css";

export default function Bingo({ caller }: { caller: boolean }) {
  const { data: session, status } = useSession();
  if (status === "loading") return <main className={s.page}><p role="status">Loading…</p></main>;
  const account = session?.user?.email?.toLowerCase();
  if (status !== "authenticated" || !account) {
    return (
      <main className={s.page}>
        <section className={s.ticketBooth} aria-label="Bingo Hall Admission Booth">
          <div className={s.boothMarquee}>
            <div className={s.miniTiles} aria-hidden translate="no">
              {Array.from(letters, (letter) => (
                <span key={letter}>{letter}</span>
              ))}
            </div>
            <span className={s.boothEyebrow}>ADMISSION BOOTH · HALL 75</span>
          </div>

          <div className={s.boothBody}>
            <div className={s.boothArt} aria-hidden>
              <svg width="104" height="76" viewBox="0 0 52 38" shapeRendering="crispEdges">
                {/* Golden Bingo Cage stand */}
                <rect x="4" y="31" width="22" height="3" fill="#0b091c" />
                <rect x="6" y="29" width="18" height="3" fill="#9162c8" />
                <rect x="9" y="18" width="2" height="11" fill="#ffda70" />
                <rect x="19" y="18" width="2" height="11" fill="#ffda70" />
                {/* Cage drum */}
                <rect x="7" y="6" width="16" height="14" fill="#17132c" />
                <rect x="6" y="8" width="18" height="10" fill="#ffda70" />
                <rect x="8" y="6" width="14" height="14" fill="#ffda70" />
                <rect x="9" y="8" width="12" height="10" fill="#211b38" />
                <rect x="11" y="8" width="1" height="10" fill="#ffda70" />
                <rect x="15" y="8" width="1" height="10" fill="#ffda70" />
                <rect x="19" y="8" width="1" height="10" fill="#ffda70" />
                {/* Bingo balls inside & rolling out */}
                <rect x="10" y="13" width="3" height="3" fill="#fc92b4" />
                <rect x="14" y="14" width="3" height="3" fill="#a7ee78" />
                <rect x="17" y="12" width="3" height="3" fill="#70e1fc" />
                <rect x="24" y="25" width="4" height="4" fill="#ffcc68" />
                <rect x="25" y="26" width="2" height="2" fill="#fff7e7" />
                {/* Crank handle */}
                <rect x="24" y="12" width="3" height="2" fill="#c6a0ff" />
                <rect x="26" y="9" width="2" height="5" fill="#c6a0ff" />
                {/* Admission Ticket */}
                <rect x="30" y="8" width="20" height="24" fill="#0b091c" />
                <rect x="31" y="9" width="18" height="22" fill="#fff4d6" />
                <rect x="31" y="9" width="18" height="6" fill="#fc92b4" />
                <rect x="34" y="11" width="12" height="2" fill="#211b38" />
                <rect x="34" y="18" width="12" height="2" fill="#211b38" />
                <rect x="34" y="22" width="8" height="2" fill="#9162c8" />
                <rect x="31" y="26" width="18" height="1" fill="#9162c8" />
                <rect x="34" y="28" width="12" height="1" fill="#573a84" />
                {/* Ticket notches */}
                <rect x="30" y="19" width="2" height="2" fill="#17132c" />
                <rect x="48" y="19" width="2" height="2" fill="#17132c" />
              </svg>
            </div>

            <div className={s.boothCopy}>
              <h2>Claim Your Bingo Card</h2>
              <p>Sign in with your @dlsu.edu.ph Google account to play or host a caller board.</p>
              <button
                type="button"
                className={pixel.primary}
                onClick={() => void signIn("google")}
              >
                Sign in with Google
              </button>
            </div>
          </div>

          <footer className={s.boothFoot}>
            <span>ADMIT ONE</span>
            <span>@DLSU.EDU.PH</span>
          </footer>
        </section>
      </main>
    );
  }
  const profile = session.user?.name?.trim() ?? "";
  const storageKey = (caller ? "access-bingo-board:" : "access-bingo-player:") + account;
  return <GameView key={storageKey} storageKey={storageKey} caller={caller} player={profile.includes("@") ? "" : profile} />;
}

function GameView({ caller, player, storageKey: key }: { caller: boolean; player: string; storageKey: string }) {
  const [exporting, setExporting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [frames, setFrames] = useState<(string | number)[]>([]);
  const frame = frames[0];
  const rolling = frames.length > 0;
  useEffect(() => {
    if (!rolling) return;
    const delay = typeof frame === "string" ? 95 : frames.length === 1 ? 510 : 66;
    const timer = setTimeout(() => setFrames(current => current.slice(1)), delay);
    return () => clearTimeout(timer);
  }, [frames, frame, rolling]);

  const [game, setGame] = useState<Game>();
  const [seconds, setSeconds] = useState(0);
  const [temporary, setTemporary] = useState(false);
  const win = useRef<HTMLDialogElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const [redraw, setRedraw] = useState(false);

  useEffect(() => {
    function load() {
      const now = Date.now();
      let stored = null;
      try { stored = localStorage.getItem(key); }
      catch { setTemporary(true); }
      const data = restoreGame(stored, now);
      setGame(data);
      setSeconds(Math.max(0, Math.ceil((data.redrawAt - now) / 1000)));
      try { localStorage.setItem(key, JSON.stringify(data)); }
      catch { setTemporary(true); }
    }
    const start = setTimeout(load, 0);
    function sync(e: StorageEvent) {
      if (e.key === key && e.newValue) {
        const data = restoreGame(e.newValue, Date.now());
        setFrames([]);
        setGame(data);
        setSeconds(Math.max(0, Math.ceil((data.redrawAt - Date.now()) / 1000)));
      }
    }
    window.addEventListener("storage", sync);
    return () => { clearTimeout(start); window.removeEventListener("storage", sync); };
  }, [key]);

  const until = caller ? undefined : game?.redrawAt;
  useEffect(() => {
    if (!until || until <= Date.now()) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [until]);

  function save(next: Game) {
    const data = { ...next, saved: new Date().getTime() };
    setGame(data);
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch { setTemporary(true); }
  }

  function ask(fresh: boolean) {
    setRedraw(fresh);
    confirm.current?.showModal();
  }

  if (!game) return <main className={s.page}><p role="status">Loading…</p></main>;
  const { marks, card } = game;
  // Persist the draw immediately so refreshing during the reveal cannot reroll it.
  const history = rolling ? game.history.slice(0, -1) : game.history;
  const last = history.at(-1);
  const displayed = typeof frame === "string" ? undefined : frame ?? last;
  const letterShown = typeof frame === "string" ? frame : displayed ? callLabel(displayed)[0] : "—";
  const won = marks.length === 24;
  function call(n: number | null) {
    if (!game || rolling || !n || history.includes(n)) return;
    if (document.documentElement.dataset.motion !== "reduce" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrames(callFrames(n));
    }
    save({ ...game, history: [...history, n] });
  }

  const heading = <h1 translate="no">{Array.from(letters, letter => <span key={letter}>{letter}</span>)}</h1>;
  const exportButton = (
    <button className={pixel.secondary} disabled={rolling || exporting || (!caller && !player)}
      onClick={async () => {
        setExporting(true);
        setFailed(false);
        try { await exportBingo(game, caller ? null : player); }
        catch { setFailed(true); }
        finally { setExporting(false); }
      }}>{caller ? "Export" : "Download card PNG"}</button>
  );

  return (
    <main className={s.page}>
      <div className={s.cabinet} data-caller={caller}>
        <div className={s.top}>
          <span translate="no"><Image src="/logo/access-8bit.svg" alt="" width={40} height={46} unoptimized />ACCESS / 75</span>
          <div className={s.actions}>
            <Link href={caller ? "/bingo" : "/bingo/board"}>{caller ? "Player card" : "Caller board"}</Link>
            {caller && <>
              {exportButton}
              <button className={pixel.secondary} disabled={rolling || !history.length} onClick={() => ask(false)}>Reset</button>
            </>}
          </div>
        </div>
        {caller && heading}
        {caller ? (
          <div className={s.callerLayout}>
            <section className={s.screen}>
              <div>
                <h2>Latest call</h2>
                <output translate="no" aria-busy={rolling}>
                  <span className="sr-only">{last ? callLabel(last) : "—"}</span>
                  <span aria-hidden="true" className={s.reels}>
                    <span key={letterShown} className={rolling ? s.letter : undefined}>{letterShown}</span>
                    {displayed && <Odometer value={displayed} className={frames.length > 1 ? s.fast : undefined} />}
                  </span>
                </output>
              </div>
              <div className={s.actions}>
                <button className={pixel.primary} disabled={rolling || history.length === 75} onClick={() => call(draw(history))}>Draw number</button>
              </div>
            </section>
            <div className={s.results}>
              <p><span>Numbers called</span> · {history.length} / 75</p>
              <div className={s.board}>
                {Array.from(letters, (letter, i) => <div key={letter} className={s.line}>
                  <strong data-active={frame === letter} translate="no">{letter}</strong>
                  <div>{numbers.slice(i * 15, (i + 1) * 15).map(n =>
                    <button key={n} aria-label={callLabel(n)} disabled={rolling || history.includes(n)} data-called={history.includes(n)} data-last={rolling ? frame === n : last === n} onClick={() => call(n)}>{n}</button>)}</div>
                </div>)}
              </div>
              <h2>Call history</h2>
              <div className={s.history} translate="no">
                {history.map(n => <span key={n}>{callLabel(n)}</span>)}
              </div>
            </div>
          </div>
        ) : (
          <div className={s.playerLayout}>
            <div className={s.playfield}>
              {heading}
              <div className={s.card}>
                {card.map(n => <button key={n} disabled={!n || won} aria-pressed={!n || marks.includes(n)}
                  aria-label={n ? callLabel(n) : "Free space"} onClick={() => {
                    const next = marks.includes(n) ? marks.filter(value => value !== n) : [...marks, n];
                    save({ ...game, marks: next });
                    if (next.length === 24) win.current?.showModal();
                  }}>{n || <span>FREE</span>}</button>)}
              </div>
            </div>
            <div className={s.controls}>
              <div className={s.player}>
                <svg aria-hidden="true" viewBox="0 0 13 11" width="39" height="33" shapeRendering="crispEdges">
                  <path fill="#d53673" d="M1 0h4v1h1v1h1V1h1V0h4v1h1v5h-1v1h-1v1h-1v1H9v1H8v1H5v-1H4V9H3V8H2V7H1V6H0V1h1z" />
                  <path fill="#ff86ac" d="M1 1h4v1h1v1h1V2h1V1h4v4h-1v1H9v1H4V6H2V5H1z" />
                  <path fill="white" d="M2 2h2v1H3v1H2z" />
                </svg>
                <span>Player name</span>
                <strong translate="no">{player || "—"}</strong>
              </div>
              <div className={s.progress}><progress max={24} value={marks.length} aria-label="Numbers marked" />
                <output>{won ? "BINGO!" : marks.length + " / 24"}</output>
              </div>
              <div className={s.actions}>
                <button className={pixel.primary} disabled={seconds > 0} onClick={() => ask(true)}>
                  <span>New card</span>{seconds > 0 && " " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")}
                </button>
                <button className={pixel.secondary} onClick={() => ask(false)}>Clear marks</button>
              </div>
              {exportButton}
              {!player && <p>A Google profile name is required to download your card.</p>}
              <section className={s.instructions}>
                <h2>Instructions</h2>
                <p>Mark each number as it’s called. Fill the whole card to win!</p>
                <p>New cards have a 10-minute cooldown.</p>
              </section>
            </div>
          </div>
        )}
        {failed && <p role="alert">Download failed. Please try again.</p>}
        {temporary && <p role="status">Browser storage unavailable. Progress lasts until you leave.</p>}
        <dialog ref={confirm} aria-labelledby="reset-question">
          <h2 id="reset-question">{caller ? "Clear all calls?" : redraw ? "Replace your card and clear its marks?" : "Clear all marks?"}</h2>
          <div className={s.actions}>
            <button className={pixel.secondary} onClick={() => confirm.current?.close()}>Cancel</button>
            <button className={pixel.danger} onClick={() => {
              const now = Date.now();
              if (caller) save({ ...game, history: [] });
              else if (redraw && game.redrawAt <= now) {
                save(newGame(now));
                setSeconds(cooldown / 1000);
              } else if (!redraw) save({ ...game, marks: [] });
              confirm.current?.close();
            }}>Confirm</button>
          </div>
        </dialog>
        <dialog className={s.win} ref={win} aria-labelledby="win-title">
          <div aria-hidden="true" className={s.confetti}>
            {Array.from({ length: 96 }, (_, i) => <i key={i} style={{
              left: (i * 37 % 100) + "%", animationDelay: (i * 113 % 1400) + "ms",
            }} />)}
          </div>
          <h2 id="win-title" translate="no">BINGO!</h2>
          <p>Full card complete!</p>
          <button className={pixel.primary} onClick={() => win.current?.close()}>Show card</button>
        </dialog>
      </div>
    </main>
  );
}
