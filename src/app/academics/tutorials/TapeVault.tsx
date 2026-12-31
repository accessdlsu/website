'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Play,
  Power,
  Square,
  Tv,
  X,
} from 'lucide-react';
import { Select } from '@accessdlsu/ui';
import { Ace } from '@/components/site/Ace';
import { PixelSearch } from '@/components/site/PixelSearch';
import s from './TapeVault.module.css';

interface DriveFile {
  id: string;
  name: string;
  mimeType?: string;
  size?: number;
  modifiedTime?: string;
}

interface ResourcesApiResponse {
  files?: DriveFile[];
  external?: Array<{
    id: number;
    title: string;
    course_code: string;
    academic_year: string | null;
    category: 'reviewer' | 'textbook' | 'tutorial' | 'code';
    drive_url: string;
    requires_dlsu_auth: number;
  }>;
  error?: string;
}

interface TapeItem {
  id: string;
  name: string;
  displayName: string;
  courseCode: string;
  academicYearTag: string;
  restricted: boolean;
  size?: number;
  externalUrl?: string;
}

const TAPE_TONES = ['cyan', 'magenta', 'amber', 'mint', 'violet'] as const;
const TINT_ORDER: CrtTint[] = ['neon', 'phosphor', 'amber'];
const VAULT_STORAGE_KEY = 'access:tutorials:vault:v1';
const FILE_FORMAT_REGEX = /^([^_]+)_(\d{2})-(\d{2})-T(\d)(?:_|$)/;
const SECRET_TAPE_ID = '__secret_tape_00__';

type CrtTint = 'neon' | 'phosphor' | 'amber';
type WatchFilter = 'all' | 'unwatched' | 'watched' | 'queue';

type VaultState = {
  watchedIds: string[];
  queueIds: string[];
  foundAce: boolean;
};

const EMPTY_VAULT: VaultState = {
  watchedIds: [],
  queueIds: [],
  foundAce: false,
};

function isTutorialFile(filename: string): boolean {
  return /(video|tutorial|\.mp4|\.mkv|\.webm|\.mov)/i.test(filename);
}

function extractCourseCode(filename: string): string {
  const match = filename.match(FILE_FORMAT_REGEX);
  if (match) return match[1];
  const legacy = filename.match(/^([^_]+)/);
  return legacy ? legacy[1] : 'General';
}

function extractYearTag(filename: string): string {
  const match = filename.match(FILE_FORMAT_REGEX);
  return match ? `${match[2]}-${match[3]}` : 'Unknown';
}

function formatYearTag(tag: string): string {
  if (!tag || tag === 'Unknown') return 'General';
  const match = tag.match(/^(\d{2})-(\d{2})$/);
  return match ? `A.Y. 20${match[1]}–20${match[2]}` : tag;
}

function formatSize(bytes?: number): string {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function TvAntennas({ powerOn }: { powerOn: boolean }) {
  return (
    <svg
      className={s.antennas}
      width="180"
      height="32"
      viewBox="0 0 180 32"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {/* Base mount */}
      <rect x="74" y="26" width="32" height="6" fill="#0d0e17" />
      <rect x="76" y="28" width="28" height="4" fill="#2d3048" />
      {/* Left rabbit ear */}
      <path fill="#8e9ab5" d="M84 26h2v-4h-4v-4h-4v-4h-4v-4h-4V6h-4V4h4v2h4v4h4v4h4v4h4v4h4v4z" />
      <rect x="52" y="2" width="5" height="4" fill={powerOn ? '#4ef2ff' : '#4a5068'} />
      {/* Right rabbit ear */}
      <path fill="#8e9ab5" d="M94 26h2v-4h4v-4h4v-4h4v-4h4V6h4V4h4v2h-4v4h-4v4h-4v4h-4v4h-4v4h-4z" />
      <rect x="123" y="2" width="5" height="4" fill={powerOn ? '#ff5cc8' : '#4a5068'} />
      {/* Signal sparks */}
      {powerOn && (
        <g className={s.signalSpark}>
          <rect x="46" y="0" width="2" height="2" fill="#4ef2ff" />
          <rect x="132" y="0" width="2" height="2" fill="#ff5cc8" />
        </g>
      )}
    </svg>
  );
}

function ReelSvg({ spinning }: { spinning: boolean }) {
  return (
    <svg
      className={spinning ? s.reelSpin : s.reelIcon}
      width="20"
      height="20"
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect x="2" y="0" width="6" height="10" fill="#2b2e47" />
      <rect x="0" y="2" width="10" height="6" fill="#2b2e47" />
      <rect x="1" y="1" width="8" height="8" fill="#141624" />
      <rect x="4" y="1" width="2" height="8" fill="#6d7898" />
      <rect x="1" y="4" width="8" height="2" fill="#6d7898" />
      <rect x="3" y="3" width="4" height="4" fill="#4ef2ff" />
      <rect x="4" y="4" width="2" height="2" fill="#0b0c14" />
    </svg>
  );
}

export default function TapeVault() {
  const { data: session, status } = useSession();
  const [resources, setResources] = useState<ResourcesApiResponse>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [query, setQuery] = useState('');
  const [channel, setChannel] = useState('ALL');
  const [year, setYear] = useState('');
  const [watchFilter, setWatchFilter] = useState<WatchFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ejected, setEjected] = useState(false);
  const [powerOn, setPowerOn] = useState(true);
  const [staticFlash, setStaticFlash] = useState(false);
  const [tint, setTint] = useState<CrtTint>('neon');
  const [cheering, setCheering] = useState(false);
  const [caption, setCaption] = useState('Pop in a tape from the rack or flip CH + / −.');
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'info' | 'error' } | null>(null);
  const [vault, setVault] = useState<VaultState>(EMPTY_VAULT);
  const cheerTimer = useRef<number>(0);
  const staticTimer = useRef<number>(0);
  const toastTimer = useRef<number>(0);

  const pushToast = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'info') => {
    setToast({ text, tone });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(VAULT_STORAGE_KEY);
        if (!raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
        const input = parsed as Record<string, unknown>;
        setVault({
          watchedIds: Array.isArray(input.watchedIds)
            ? input.watchedIds.filter((v): v is string => typeof v === 'string')
            : [],
          queueIds: Array.isArray(input.queueIds)
            ? input.queueIds.filter((v): v is string => typeof v === 'string')
            : [],
          foundAce: input.foundAce === true,
        });
      } catch { /* Memory only. */ }
    });
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(cheerTimer.current);
      window.clearTimeout(staticTimer.current);
      window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    fetch('/api/set-user-info').catch(() => {});
  }, [session]);

  useEffect(() => {
    if (status === 'loading') return;
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch('/api/resources', { signal: controller.signal });
        const data: ResourcesApiResponse = await res.json();
        if (controller.signal.aborted) return;
        if (!res.ok) {
          const message = data.error || 'Failed to load tutorials';
          setError(message);
          setResources(data);
          pushToast(message, 'error');
          return;
        }
        setError(null);
        setResources(data);
      } catch {
        if (controller.signal.aborted) return;
        setError('Failed to load tutorials');
        setResources({});
        pushToast('Failed to load tutorials', 'error');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [pushToast, status, attempt]);

  function flashStatic() {
    setStaticFlash(true);
    window.clearTimeout(staticTimer.current);
    staticTimer.current = window.setTimeout(() => setStaticFlash(false), 180);
  }

  function cheer() {
    setCheering(true);
    window.clearTimeout(cheerTimer.current);
    cheerTimer.current = window.setTimeout(() => setCheering(false), 2600);
  }

  function updateVault(updater: (prev: VaultState) => VaultState) {
    setVault((prev) => {
      const next = updater(prev);
      try { localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(next)); } catch { /* Memory only. */ }
      return next;
    });
  }

  function selectTape(id: string, label?: string) {
    setEjected(false);
    setPowerOn(true);
    setSelectedId(id);
    flashStatic();
    setCaption(label ? `Loaded "${label}" — ready to play.` : 'Tape loaded — ready to play.');
  }

  function togglePower() {
    setPowerOn((prev) => {
      const next = !prev;
      if (next) {
        flashStatic();
        setCaption('Warming up the cathode tube…');
      } else {
        setCaption('CRT standby.');
      }
      return next;
    });
  }

  function cycleTint() {
    setTint((prev) => {
      const next = TINT_ORDER[(TINT_ORDER.indexOf(prev) + 1) % TINT_ORDER.length];
      setCaption(`Switched CRT tint to ${next.toUpperCase()}.`);
      return next;
    });
  }

  function ejectTape() {
    setEjected(true);
    setSelectedId(null);
    flashStatic();
    setCaption('Tape ejected. Pick another spine from the rack.');
  }

  function markWatched(id: string) {
    updateVault((prev) => (
      prev.watchedIds.includes(id)
        ? prev
        : { ...prev, watchedIds: [...prev.watchedIds, id] }
    ));
    setCaption('Logged as watched — keep it rolling!');
    cheer();
  }

  function toggleWatched(id: string) {
    const adding = !vault.watchedIds.includes(id);
    updateVault((prev) => ({
      ...prev,
      watchedIds: adding
        ? [...prev.watchedIds, id]
        : prev.watchedIds.filter((item) => item !== id),
    }));
    setCaption(adding ? 'Nice! Marked as watched.' : 'Marked back as unwatched.');
    if (adding) cheer();
  }

  function toggleQueue(id: string) {
    const adding = !vault.queueIds.includes(id);
    updateVault((prev) => ({
      ...prev,
      queueIds: adding
        ? [id, ...prev.queueIds]
        : prev.queueIds.filter((item) => item !== id),
    }));
    setCaption(adding ? 'Stacked in your Up Next queue.' : 'Removed from Up Next queue.');
  }

  function selectSecretTape() {
    setEjected(false);
    setPowerOn(true);
    setSelectedId(SECRET_TAPE_ID);
    flashStatic();
    if (!vault.foundAce) {
      updateVault((prev) => ({ ...prev, foundAce: true }));
      pushToast('Secret Tape #00 unlocked!', 'success');
    }
    setCaption('Secret Broadcast #00 live on air!');
    cheer();
  }

  function downloadTape(tape: TapeItem) {
    markWatched(tape.id);
    pushToast('Rewinding & downloading tape…', 'info');
    fetch(`/api/resources/download?fileId=${encodeURIComponent(tape.id)}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          throw new Error(data.error || 'Download failed');
        }
        let filename = tape.name;
        const contentDisposition = res.headers.get('Content-Disposition');
        if (contentDisposition) {
          const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (match && match[1]) filename = match[1].replace(/['"]/g, '').trim();
        }
        return { filename, blob: await res.blob() };
      })
      .then((data) => {
        const blobUrl = URL.createObjectURL(data.blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = data.filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(blobUrl);
        pushToast('Tape download started', 'success');
      })
      .catch((err) => {
        pushToast(err.message || 'Download failed', 'error');
      });
  }

  const driveTapes: TapeItem[] = (resources.files ?? [])
    .filter((file) => file.mimeType !== 'application/vnd.google-apps.folder' && isTutorialFile(file.name))
    .map((file) => ({
      id: file.id,
      name: file.name,
      displayName: file.name.replace(/\[restricted\]/gi, '').replace(/\[members\]/gi, '').trim(),
      courseCode: extractCourseCode(file.name),
      academicYearTag: extractYearTag(file.name),
      restricted: /\[restricted\]|\[members\]/i.test(file.name),
      size: file.size,
    }));

  const externalTapes: TapeItem[] = (resources.external ?? [])
    .filter((row) => row.category === 'tutorial')
    .map((row) => ({
      id: `external:${row.id}`,
      name: row.title,
      displayName: row.title,
      courseCode: row.course_code || 'General',
      academicYearTag: row.academic_year?.replace(/^20(\d{2})-20(\d{2})$/, '$1-$2') || 'Unknown',
      restricted: Boolean(row.requires_dlsu_auth),
      externalUrl: row.drive_url,
    }));

  const allTapes = [...driveTapes, ...externalTapes].sort((a, b) =>
    a.courseCode.localeCompare(b.courseCode) || a.displayName.localeCompare(b.displayName)
  );

  const channelCounts = new Map<string, number>();
  const yearTagsSet = new Set<string>();
  for (const tape of allTapes) {
    channelCounts.set(tape.courseCode, (channelCounts.get(tape.courseCode) ?? 0) + 1);
    yearTagsSet.add(tape.academicYearTag);
  }
  const channels = Array.from(channelCounts.entries()).sort(([a], [b]) => a.localeCompare(b));
  const yearTags = Array.from(yearTagsSet).sort((a, b) => {
    if (a === 'Unknown') return 1;
    if (b === 'Unknown') return -1;
    return b.localeCompare(a);
  });

  const q = query.trim().toLowerCase();
  const filteredTapes = allTapes.filter((tape) => {
    if (channel !== 'ALL' && tape.courseCode !== channel) return false;
    if (year && tape.academicYearTag !== year) return false;
    const isWatched = vault.watchedIds.includes(tape.id);
    const isQueued = vault.queueIds.includes(tape.id);
    if (watchFilter === 'watched' && !isWatched) return false;
    if (watchFilter === 'unwatched' && isWatched) return false;
    if (watchFilter === 'queue' && !isQueued) return false;
    if (q && !tape.displayName.toLowerCase().includes(q) && !tape.courseCode.toLowerCase().includes(q)) return false;
    return true;
  });

  const isSecretActive = selectedId === SECRET_TAPE_ID;
  const activeIndex = isSecretActive || ejected
    ? -1
    : Math.max(0, filteredTapes.findIndex((t) => t.id === selectedId));
  const activeTape = isSecretActive || ejected ? null : filteredTapes[activeIndex] ?? null;

  const watchedCount = allTapes.filter((t) => vault.watchedIds.includes(t.id)).length;
  const queuedCount = allTapes.filter((t) => vault.queueIds.includes(t.id)).length;
  const watchPct = allTapes.length ? Math.round((watchedCount / allTapes.length) * 100) : 0;
  const activeTone = isSecretActive ? 'amber' : activeTape ? TAPE_TONES[activeIndex % TAPE_TONES.length] : 'cyan';

  function stepChannel(delta: -1 | 1) {
    if (!filteredTapes.length) return;
    const current = isSecretActive || ejected ? (delta === 1 ? -1 : 0) : activeIndex;
    const nextIdx = (current + delta + filteredTapes.length) % filteredTapes.length;
    const nextTape = filteredTapes[nextIdx];
    selectTape(nextTape.id, nextTape.displayName);
  }

  return (
    <main className={s.page}>
      <a className={s.skip} href="#vhs-rack">Skip to tape rack</a>
      {toast && (
        <div className={s.osdToast} data-tone={toast.tone} role="status" aria-live="polite">
          <span className={s.toastLed} aria-hidden />
          <div className={s.toastBody}>
            <span className={s.toastKicker}>
              {toast.tone === 'success' ? 'VAULT · OK' : toast.tone === 'error' ? 'SIGNAL · ERR' : 'VCR · INFO'}
            </span>
            <p>{toast.text}</p>
          </div>
          <button
            type="button"
            className={s.toastClose}
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <X size={15} aria-hidden />
          </button>
        </div>
      )}

      <div className={s.studio}>
        {/* Left Column: Sticky CRT Television & Hi-Fi VCR Console */}
        <section className={s.tvColumn} aria-label="CRT tutorial deck">
          <header className={s.studioBar}>
            <div>
              <span className={s.eyebrow} translate="no">ACCESS / TAPE VAULT</span>
              <h1><Tv size={22} aria-hidden /> Tutorials</h1>
            </div>
            <nav className={s.wingLinks} aria-label="Other academic wings">
              <Link href="/academics/resources">Grand Library</Link>
              <Link href="/academics/mentorship">Peer Tutoring</Link>
            </nav>
          </header>

          <div className={s.tvAssembly}>
            <TvAntennas powerOn={powerOn} />

            <div className={s.tvSet}>
              <div className={s.tvBezel}>
                <div
                  className={s.crtScreen}
                  data-tint={tint}
                  data-off={!powerOn ? 'true' : undefined}
                  data-static={staticFlash ? 'true' : undefined}
                >
                  {!powerOn ? (
                    <div className={s.crtOff}>
                      <span className={s.collapseLine} aria-hidden />
                      <p>POWER OFF · STANDBY</p>
                      <button type="button" className={s.crtSecondaryBtn} onClick={togglePower}>
                        <Power size={14} aria-hidden />
                        <span>Turn TV On</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={s.osdRow}>
                        <span className={s.osdChannel}>
                          {loading
                            ? 'TUNING…'
                            : isSecretActive
                              ? 'CH 00 / ???'
                              : activeTape
                                ? `CH ${String(activeIndex + 1).padStart(2, '0')} / ${String(filteredTapes.length).padStart(2, '0')}`
                                : 'VCR STANDBY'}
                        </span>
                        <span className={s.osdStatus} role="status">
                          {loading
                            ? 'TRACKING'
                            : isSecretActive
                              ? 'ON AIR ★'
                              : activeTape && vault.watchedIds.includes(activeTape.id)
                                ? 'WATCHED ✓'
                                : activeTape
                                  ? 'PLAY ▶'
                                  : ejected
                                    ? 'EJECTED'
                                    : 'NO SIGNAL'}
                        </span>
                      </div>

                      {loading ? (
                        <div className={s.crtCenter} role="status" aria-label="Loading tutorials">
                          <span className={s.loaderLabel}>TRACKING TAPE VAULT…</span>
                          <div className={s.crtLoader} aria-hidden>
                            {Array.from({ length: 14 }, (_, i) => (
                              <span key={i} style={{ animationDelay: `${i * 70}ms` }} />
                            ))}
                          </div>
                        </div>
                      ) : isSecretActive ? (
                        <div className={s.secretBroadcast}>
                          <div className={s.colorBars} aria-hidden>
                            <span /><span /><span /><span /><span /><span /><span />
                          </div>
                          <div className={s.secretContent}>
                            <div className={s.aceStudio}>
                              <div className={s.cheer}>
                                <Ace index={0} />
                              </div>
                            </div>
                            <div className={s.secretCopy}>
                              <span className={s.secretTag}>BROADCAST TEST · TAPE #00</span>
                              <h2>You found the hidden tape!</h2>
                              <p>OG Ace says take breaks between compiles, keep shipping, and queue your next review.</p>
                              {filteredTapes.length > 0 && (
                                <button
                                  type="button"
                                  className={s.crtSecondaryBtn}
                                  onClick={() => selectTape(filteredTapes[0].id, filteredTapes[0].displayName)}
                                >
                                  Back to CH 01
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : activeTape ? (
                        <div className={s.crtStage}>
                          <div className={s.crtInfo}>
                            <div className={s.crtBadges}>
                              <span className={s.crtCourse}>{activeTape.courseCode}</span>
                              <span className={s.crtYear}>{formatYearTag(activeTape.academicYearTag)}</span>
                            </div>
                            <h2>{activeTape.displayName}</h2>
                            <p className={s.crtMeta}>
                              {activeTape.externalUrl ? 'External Video Guide' : 'VHS Archive File'}
                              {formatSize(activeTape.size) ? ` · ${formatSize(activeTape.size)}` : ''}
                              {activeTape.restricted && !session ? ' · @dlsu.edu.ph required' : ''}
                            </p>

                            <div className={s.crtActions}>
                              {activeTape.externalUrl && !(activeTape.restricted && !session) ? (
                                <a
                                  href={activeTape.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={s.crtPrimaryBtn}
                                  onClick={() => markWatched(activeTape.id)}
                                >
                                  <Play size={15} aria-hidden />
                                  <span>Play Guide</span>
                                  <ExternalLink size={14} aria-hidden />
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  disabled={activeTape.restricted && !session}
                                  className={s.crtPrimaryBtn}
                                  onClick={() => downloadTape(activeTape)}
                                >
                                  <Download size={15} aria-hidden />
                                  <span>{activeTape.restricted && !session ? 'DLSU Only' : 'Download Tape'}</span>
                                </button>
                              )}

                              <button
                                type="button"
                                className={s.crtSecondaryBtn}
                                aria-pressed={vault.queueIds.includes(activeTape.id)}
                                onClick={() => toggleQueue(activeTape.id)}
                              >
                                <Bookmark size={14} fill={vault.queueIds.includes(activeTape.id) ? 'currentColor' : 'none'} aria-hidden />
                                <span>{vault.queueIds.includes(activeTape.id) ? 'Queued' : 'Queue'}</span>
                              </button>

                              <button
                                type="button"
                                className={s.crtSecondaryBtn}
                                aria-pressed={vault.watchedIds.includes(activeTape.id)}
                                onClick={() => toggleWatched(activeTape.id)}
                              >
                                <Check size={14} aria-hidden />
                                <span>{vault.watchedIds.includes(activeTape.id) ? 'Watched' : 'Mark watched'}</span>
                              </button>
                            </div>
                          </div>

                          <div className={s.aceStudio} aria-hidden>
                            <div className={cheering ? s.cheer : s.idle}>
                              <Ace index={0} />
                            </div>
                            <span className={s.studioDesk}>
                              <i className={s.mug} />
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className={s.crtCenter} role="status">
                          <div className={s.staticBar} aria-hidden />
                          <h2>
                            {error
                              ? 'SIGNAL LOST'
                              : ejected
                                ? 'INSERT TAPE'
                                : allTapes.length > 0
                                  ? 'NO MATCHING TAPES'
                                  : 'TAPE RACK EMPTY'}
                          </h2>
                          <p>
                            {error
                              ? 'Could not load tutorials. Check your connection and retry.'
                              : ejected
                                ? 'Select any VHS spine from the rack or press CH + to load the next guide.'
                                : allTapes.length > 0
                                  ? 'Pick another channel or clear filters on the rack.'
                                  : 'No tutorials are published yet. Try the Grand Library or Peer Tutoring.'}
                          </p>
                          <div className={s.crtActions}>
                            {error ? (
                              <button
                                type="button"
                                className={s.crtPrimaryBtn}
                                onClick={() => { setLoading(true); setAttempt((v) => v + 1); }}
                              >
                                Retry
                              </button>
                            ) : ejected && filteredTapes.length > 0 ? (
                              <button
                                type="button"
                                className={s.crtPrimaryBtn}
                                onClick={() => selectTape(filteredTapes[0].id, filteredTapes[0].displayName)}
                              >
                                Load CH 01
                              </button>
                            ) : allTapes.length > 0 ? (
                              <button
                                type="button"
                                className={s.crtPrimaryBtn}
                                onClick={() => { setQuery(''); setChannel('ALL'); setYear(''); setWatchFilter('all'); setEjected(false); }}
                              >
                                Clear filters
                              </button>
                            ) : (
                              <Link href="/academics/resources" className={s.crtPrimaryBtn}>
                                Open Grand Library
                              </Link>
                            )}
                          </div>
                        </div>
                      )}

                      <div className={s.crtSubtitle}>
                        <span className={s.ccBadge}>CC</span>
                        <span>ACE: {caption}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Right Bezel Hardware Panel: Dials, Speaker, Power */}
                <div className={s.tvSidePanel}>
                  <button
                    type="button"
                    className={s.dialBtn}
                    title="Cycle CRT screen tint"
                    aria-label="Cycle CRT screen tint"
                    onClick={cycleTint}
                  >
                    <i />
                  </button>
                  <div className={s.dialStatic} aria-hidden><i /></div>
                  <div className={s.speakerGrille} aria-hidden>
                    <span /><span /><span /><span /><span />
                  </div>
                  <button
                    type="button"
                    className={s.powerBtn}
                    aria-pressed={powerOn}
                    aria-label={powerOn ? 'Turn CRT TV off' : 'Turn CRT TV on'}
                    onClick={togglePower}
                  >
                    <span className={s.powerLed} data-on={powerOn ? 'true' : undefined} aria-hidden />
                    <Power size={14} aria-hidden />
                  </button>
                </div>
              </div>

              {/* Hi-Fi VCR Deck Chassis */}
              <div className={s.vcrDeck}>
                <div className={s.vcrTop}>
                  <span className={s.vcrBrand}>ACCESS HI-FI · STEREO VCR</span>
                  <div className={s.vcrProgressWrap}>
                    <div className={s.vcrMeter} role="progressbar" aria-valuenow={watchPct} aria-valuemin={0} aria-valuemax={100}>
                      <div style={{ width: watchPct + '%' }} />
                    </div>
                    <span className={s.vcrReadout}>{watchedCount}/{allTapes.length} · {queuedCount} Q</span>
                  </div>
                </div>

                <div className={s.vcrBay} data-tone={activeTone}>
                  <ReelSvg spinning={powerOn && Boolean(activeTape || isSecretActive)} />
                  <div className={s.tapeDoor}>
                    <span className={s.doorStrip} />
                    <small>
                      {activeTape
                        ? activeTape.courseCode
                        : isSecretActive
                          ? 'TAPE #00'
                          : 'EMPTY BAY'}
                    </small>
                  </div>
                  <ReelSvg spinning={powerOn && Boolean(activeTape || isSecretActive)} />
                </div>

                <div className={s.vcrControls}>
                  <div className={s.transportBtns}>
                    <button
                      type="button"
                      aria-label="Previous tutorial tape"
                      disabled={filteredTapes.length < 2}
                      onClick={() => stepChannel(-1)}
                    >
                      <ChevronDown size={15} aria-hidden />
                      <span>CH −</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Next tutorial tape"
                      disabled={filteredTapes.length < 2}
                      onClick={() => stepChannel(1)}
                    >
                      <ChevronUp size={15} aria-hidden />
                      <span>CH +</span>
                    </button>
                    <button
                      type="button"
                      disabled={!activeTape && !isSecretActive}
                      onClick={ejectTape}
                    >
                      <Square size={12} aria-hidden />
                      <span>EJECT</span>
                    </button>
                  </div>

                  <div className={s.tintSwitch} role="group" aria-label="CRT screen tint">
                    {TINT_ORDER.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        data-mode={mode}
                        aria-pressed={tint === mode}
                        onClick={() => { setTint(mode); setCaption(`Switched CRT tint to ${mode.toUpperCase()}.`); }}
                      >
                        {mode === 'neon' ? 'NEON' : mode === 'phosphor' ? 'GRN' : 'AMB'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {status === 'unauthenticated' && (
            <section className={s.rentalLock} aria-label="Member rental pass required">
              <svg width="56" height="40" viewBox="0 0 28 20" shapeRendering="crispEdges" aria-hidden>
                <rect width="28" height="20" fill="#06050d" />
                <rect x="1" y="1" width="26" height="18" fill="#1b1436" />
                <rect x="1" y="1" width="26" height="4" fill="#ff5cc8" />
                <rect x="3" y="8" width="6" height="5" fill="#ffda7b" />
                <rect x="4" y="9" width="4" height="3" fill="#b88928" />
                <rect x="12" y="8" width="12" height="2" fill="#4ef2ff" />
                <rect x="12" y="12" width="8" height="2" fill="#8ea4d2" />
                <rect x="3" y="15" width="2" height="2" fill="#f9f3e0" />
                <rect x="6" y="15" width="1" height="2" fill="#f9f3e0" />
                <rect x="8" y="15" width="3" height="2" fill="#f9f3e0" />
                <rect x="12" y="15" width="1" height="2" fill="#f9f3e0" />
                <rect x="14" y="15" width="2" height="2" fill="#f9f3e0" />
              </svg>
              <div className={s.lockCopy}>
                <span className={s.lockKicker}>MEMBER RENTAL PASS · 401</span>
                <strong>Member tapes locked</strong>
                <p>Sign in with your @dlsu.edu.ph account to unlock member-only tutorial tapes.</p>
              </div>
              <button type="button" className={s.lockBtn} onClick={() => void signIn('google')}>
                Sign in with Google
              </button>
            </section>
          )}
        </section>

        {/* Right Column: Vertical VHS Rental Rack */}
        <aside id="vhs-rack" className={s.rackColumn} aria-label="VHS tape rack">
          <div className={s.rackControls}>
            <div className={s.rackTop}>
              <PixelSearch
                value={query}
                onChange={setQuery}
                count={filteredTapes.length}
                placeholder="Search tapes or courses"
              />
              <Select
                label="Year"
                value={year}
                onChange={setYear}
                options={[
                  { value: '', label: 'All years' },
                  ...yearTags.map((tag) => ({ value: tag, label: formatYearTag(tag) })),
                ]}
              />
            </div>

            <div className={s.watchTabs} role="group" aria-label="Filter tapes">
              {([
                ['all', `All (${allTapes.length})`],
                ['unwatched', 'Unwatched'],
                ['watched', `Watched (${watchedCount})`],
                ['queue', `Queue (${queuedCount})`],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={watchFilter === id}
                  onClick={() => setWatchFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {channels.length > 0 && (
              <div className={s.channels} role="group" aria-label="Course channels">
                <button type="button" aria-pressed={channel === 'ALL'} onClick={() => setChannel('ALL')}>
                  ALL
                </button>
                {channels.map(([code]) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={channel === code}
                    onClick={() => setChannel(code)}
                  >
                    {code}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={s.rackShelf}>
            <div className={s.rackHead}>
              <span>VIDEO VAULT · RENTAL RACK</span>
              <span>{filteredTapes.length} {filteredTapes.length === 1 ? 'TAPE' : 'TAPES'}</span>
            </div>

            <ul className={s.tapeRack}>
              {filteredTapes.map((tape, idx) => {
                const isActive = activeTape?.id === tape.id;
                const isWatched = vault.watchedIds.includes(tape.id);
                const isQueued = vault.queueIds.includes(tape.id);
                return (
                  <li key={tape.id}>
                    <button
                      type="button"
                      className={s.spine}
                      data-tone={TAPE_TONES[idx % TAPE_TONES.length]}
                      data-active={isActive ? 'true' : undefined}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => selectTape(tape.id, tape.displayName)}
                    >
                      <span className={s.spineNum}>{String(idx + 1).padStart(2, '0')}</span>
                      <span className={s.spineLabel}>
                        <span className={s.spineCourse}>{tape.courseCode}</span>
                        <strong className={s.spineTitle}>{tape.displayName}</strong>
                        <small className={s.spineType}>{tape.externalUrl ? 'EXT ↗' : 'DL'}</small>
                      </span>
                      <span className={s.spineMarks}>
                        {isActive && <span className={s.inDeck}>IN VCR ▶</span>}
                        {isQueued && <Bookmark size={13} fill="currentColor" aria-label="Queued" />}
                        {isWatched && <Check size={14} aria-label="Watched" />}
                      </span>
                    </button>
                  </li>
                );
              })}

              <li>
                <button
                  type="button"
                  className={`${s.spine} ${s.mysterySpine}`}
                  data-active={isSecretActive ? 'true' : undefined}
                  onClick={selectSecretTape}
                >
                  <span className={s.spineNum}>00</span>
                  <span className={s.spineLabel}>
                    <span className={s.spineCourse}>{vault.foundAce ? 'ACE' : '???'}</span>
                    <strong className={s.spineTitle}>
                      {vault.foundAce ? 'Hidden Broadcast · Unlocked' : 'Unlabeled Mystery Tape'}
                    </strong>
                    <small className={s.spineType}>★</small>
                  </span>
                  <span className={s.spineMarks}>
                    {isSecretActive && <span className={s.inDeck}>IN VCR ▶</span>}
                  </span>
                </button>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
