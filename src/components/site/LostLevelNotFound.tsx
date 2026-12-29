"use client";

import Link from "next/link";
import { useCallback, useState, useSyncExternalStore } from "react";
import { Ace } from "@/components/site/Ace";
import {
  PacketDropScene,
  Particle404Scene,
  SignalMatchScene,
  type ParticleShapeId,
} from "./NotFoundGames";
import s from "./LostLevelNotFound.module.css";

const MODES = [
  { id: "lost-level", label: "Platformer", world: "World 04 · Lost Level" },
  { id: "particle", label: "Particles", world: "World 04 · Particle Field" },
  { id: "packet-drop", label: "Packet Drop", world: "World 04 · Packet Drop" },
  { id: "signal-match", label: "Signal Match", world: "World 04 · Signal Match" },
] as const;

type ModeId = (typeof MODES)[number]["id"];

const noopSubscribe = () => () => {};
const RANDOM_CLIENT_MODE: ModeId =
  typeof window !== "undefined"
    ? MODES[Math.floor(Math.random() * MODES.length)].id
    : "lost-level";

export function LostLevelNotFound({ requestedPath }: { requestedPath?: string }) {
  const initialMode = useSyncExternalStore<ModeId>(
    noopSubscribe,
    () => RANDOM_CLIENT_MODE,
    () => "lost-level"
  );
  const [overrideMode, setOverrideMode] = useState<ModeId | null>(null);
  const mode = overrideMode ?? initialMode;

  // Platformer state
  const [step, setStep] = useState(0);
  const platformWon = step === 4;

  // Particle 404 state
  const [particleShape, setParticleShape] = useState<ParticleShapeId>("404");

  // Packet Drop state
  const [packetScore, setPacketScore] = useState(0);
  const [packetWon, setPacketWon] = useState(false);
  const [packetResetKey, setPacketResetKey] = useState(0);

  // Signal Match state
  const [matchCount, setMatchCount] = useState(0);
  const [matchWon, setMatchWon] = useState(false);
  const [matchResetKey, setMatchResetKey] = useState(0);

  const missingLabel = requestedPath || "This route";
  const currentMeta = MODES.find((m) => m.id === mode) ?? MODES[0];

  const handlePacketStatus = useCallback((nextScore: number, won: boolean) => {
    setPacketScore(nextScore);
    setPacketWon(won);
  }, []);

  const handleMatchStatus = useCallback((matches: number, won: boolean) => {
    setMatchCount(matches);
    setMatchWon(won);
  }, []);

  const isWon =
    (mode === "lost-level" && platformWon) ||
    (mode === "packet-drop" && packetWon) ||
    (mode === "signal-match" && matchWon);

  const hudScore =
    mode === "lost-level"
      ? `${Math.min(step, 3)} / 3`
      : mode === "particle"
        ? "8,000 PTS"
        : mode === "packet-drop"
          ? `${packetScore} / 5`
          : `${matchCount} / 4`;

  const resetPacketDrop = () => {
    setPacketScore(0);
    setPacketWon(false);
    setPacketResetKey((k) => k + 1);
  };

  const resetSignalMatch = () => {
    setMatchCount(0);
    setMatchWon(false);
    setMatchResetKey((k) => k + 1);
  };

  return (
    <section className={s.level} data-mode={mode} data-won={isWon} aria-label="404 Page not found">
      <div className={s.hudBar}>
        <div className={`${s.inner} ${s.hud}`}>
          <div className={s.hudMeta}>
            <span>{currentMeta.world}</span>
            <span className={s.score}>{hudScore}</span>
          </div>
          <div className={s.modeBar} role="tablist" aria-label="404 game mode">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                data-active={mode === m.id}
                className={s.modeBtn}
                onClick={() => setOverrideMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {mode === "lost-level" && (
        <div className={s.scene} aria-hidden>
          <strong className={s.watermark}>404</strong>
          <div className={s.stage}>
            <div className={s.platforms}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className={s.rock}>
                  {i > step && i < 4 && <i className={s.coin} />}
                  {i === 4 && <i className={s.portal} data-open={step >= 3} />}
                </div>
              ))}
              <div className={s.player} style={{ left: `${10 + step * 20}%` }}>
                <div key={step} className={step ? s.jump : undefined}>
                  <Ace index={platformWon ? 6 : 0} />
                </div>
              </div>
            </div>
            <span className={s.monster} />
          </div>
        </div>
      )}

      {mode === "particle" && (
        <Particle404Scene shape={particleShape} onShapeChange={setParticleShape} />
      )}

      {mode === "packet-drop" && (
        <PacketDropScene key={packetResetKey} onStatusChange={handlePacketStatus} />
      )}

      {mode === "signal-match" && (
        <SignalMatchScene key={matchResetKey} onStatusChange={handleMatchStatus} />
      )}

      <div className={s.deck}>
        <div className={s.inner}>
          <div className={s.caption}>
            <div aria-live="polite">
              {mode === "lost-level" && (
                <>
                  <h1>{platformWon ? "Ace escaped the void!" : "Page not found"}</h1>
                  <p>
                    {platformWon
                      ? "Orbit Ace unlocked. The missing page is still somewhere out there."
                      : step === 3
                        ? "Three fragments collected. Jump through the portal!"
                        : `${missingLabel} is missing. Help Ace recover the route. ${step} of 3 fragments collected.`}
                  </p>
                </>
              )}

              {mode === "particle" && (
                <>
                  <h1>Page not found</h1>
                  <p>
                    {missingLabel} drifted into 8,000 particles. Drag to rotate or morph between
                    404, the ACCESS logo, text, and orbit.
                  </p>
                </>
              )}

              {mode === "packet-drop" && (
                <>
                  <h1>{packetWon ? "Signal restored!" : "Packet drop"}</h1>
                  <p>
                    {packetWon
                      ? "All 5 packets caught. Orbit Ace unlocked — head back whenever you are ready."
                      : `${missingLabel} lost packets in transit. Catch 5 green packets and dodge red 404 glitches.`}
                  </p>
                </>
              )}

              {mode === "signal-match" && (
                <>
                  <h1>{matchWon ? "Route reconnected!" : "Signal match"}</h1>
                  <p>
                    {matchWon
                      ? "All 4 PCB pairs matched. The real page is still elsewhere, so pick a shortcut below."
                      : `${missingLabel} scrambled the board. Match all 4 pairs to restore the signal.`}
                  </p>
                </>
              )}
            </div>

            {mode === "lost-level" && (
              <button
                type="button"
                className={s.play}
                onClick={() => setStep(platformWon ? 0 : step + 1)}
              >
                {platformWon ? "Play again" : step === 3 ? "Enter portal" : "Jump!"}
              </button>
            )}

            {mode === "particle" && (
              <button
                type="button"
                className={s.play}
                onClick={() =>
                  setParticleShape((prev) => (prev === "404" ? "logo" : "404"))
                }
              >
                {particleShape === "404" ? "Morph to logo" : "Morph to 404"}
              </button>
            )}

            {mode === "packet-drop" && (
              <button type="button" className={s.play} onClick={resetPacketDrop}>
                {packetWon ? "Play again" : "Restart"}
              </button>
            )}

            {mode === "signal-match" && (
              <button type="button" className={s.play} onClick={resetSignalMatch}>
                {matchWon ? "Play again" : "Reset board"}
              </button>
            )}
          </div>

          <nav className={s.links} aria-label="404 shortcuts">
            <Link href="/">Back to spawn</Link>
            <Link href="/academics/resources">Resources</Link>
            <Link href="/about-us/21st-archives">21st archives</Link>
            <Link href="/about-us">About ACCESS</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
