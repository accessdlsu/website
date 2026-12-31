'use client';

import Link from 'next/link';
import pixel from '@/components/site/PixelControls.module.css';
import { useEffect, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { Bookmark, BookOpen, LayoutGrid } from 'lucide-react';
import { Select } from '@accessdlsu/ui';
import { Notification } from '@/components/ui/notification';
import { useNotification } from '@/components/ui/notification/useNotification';
import { ProgressBar } from '@/components/ui/feedback';
import { PixelSearch } from '@/components/site/PixelSearch';
import { LibraryHall, StudyDesk, type RecentItem } from './LibraryHall';
import s from './resources.module.css';

const categories = [
  { id: 'all', label: 'All Resources', style: 'filterAll' },
  { id: 'notes', label: 'Reviewers', style: 'filterCheckpoint' },
  { id: 'textbooks', label: 'Textbooks', style: 'filterTrophy' },
  { id: 'videos', label: 'Video Tutorials', style: 'filterCircuit' },
  { id: 'code', label: 'Code Examples', style: 'filterButton' },
] as const;

const CARD_THEMES = [
  'terminal',
  'editor',
  'branch',
  'board',
  'chip',
  'scope',
  'rack',
  'dive',
  'orbit',
  'vault',
] as const;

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

interface GroupedFile extends DriveFile {
  externalUrl?: string;
  category: string;
  restricted: boolean;
  displayName: string;
  courseCode?: string | null;
  academicYearTag?: string | null;
  fileType?: string;
  quizNumber?: number | null;
}

interface YearGroup {
  yearTag: string;
  label: string;
  files: GroupedFile[];
}

function getCurrentAcademicYearTag(now = new Date()): string {
  const year = now.getFullYear();
  const startYear = now.getMonth() >= 8 ? year : year - 1;
  const yy = (y: number) => String(y % 100).padStart(2, '0');
  return `${yy(startYear)}-${yy(startYear + 1)}`;
}

const CURRENT_ACADEMIC_YEAR_TAG = getCurrentAcademicYearTag();
const FILE_FORMAT_REGEX = /^([^_]+)_(\d{2})-(\d{2})-T(\d)(?:_|$)/;

function extractCourseCode(filename: string): string | null {
  const match = filename.match(FILE_FORMAT_REGEX);
  if (match) return match[1];
  const legacyMatch = filename.match(/^([^_]+)/);
  return legacyMatch ? legacyMatch[1] : null;
}

function extractQuizNumber(filename: string): number | null {
  const match = filename.match(/(?:QUIZ|EXAM|TEST|ASSESSMENT)[-_]?(\d+)/i);
  return match ? parseInt(match[1], 10) : null;
}

function extractAcademicYearTag(filename: string): string | null {
  const match = filename.match(FILE_FORMAT_REGEX);
  if (!match) return null;
  return `${match[2]}-${match[3]}`;
}

function formatAcademicYearTag(tag: string | null | undefined): string {
  if (!tag || tag === 'Unknown') return 'General';
  const match = tag.match(/^(\d{2})-(\d{2})$/);
  if (!match) return tag;
  return `A.Y. 20${match[1]}–20${match[2]}`;
}

function getFileTypeCategory(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes('quiz')) return 'quiz';
  if (lower.includes('exam') || lower.includes('test')) return 'exam';
  if (lower.includes('notes') || lower.includes('lecture')) return 'notes';
  if (lower.includes('lab') || lower.includes('exercise')) return 'lab';
  if (lower.includes('project')) return 'project';
  return 'other';
}

function categorizeFile(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes('textbook') || lower.includes('book')) return 'textbooks';
  if (lower.includes('notes') || lower.includes('lecture')) return 'notes';
  if (lower.includes('video') || lower.includes('tutorial') || lower.includes('.mp4') || lower.includes('.mkv')) return 'videos';
  if (lower.includes('code') || lower.includes('.zip') || lower.includes('example')) return 'code';
  return 'notes';
}

function isRestricted(filename: string): boolean {
  const lower = filename.toLowerCase();
  return lower.includes('[restricted]') || lower.includes('[members]');
}

function getFileSize(bytes?: number): string {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function typeLabel(fileType: string): string {
  if (fileType === 'external') return 'External Links';
  if (fileType === 'quiz') return 'Quizzes';
  if (fileType === 'exam') return 'Exams';
  if (fileType === 'notes') return 'Notes';
  if (fileType === 'lab') return 'Labs';
  if (fileType === 'project') return 'Projects';
  return 'Resources';
}

function fileButtonLabel(file: GroupedFile): string {
  if (file.quizNumber) {
    const prefix = file.fileType === 'quiz' ? 'Quiz' : file.fileType === 'exam' ? 'Exam' : 'Test';
    return `${prefix} ${file.quizNumber}`;
  }
  return file.displayName;
}

function FileGroups({
  files,
  hasSession,
  onDownload,
  onOpenExternal,
  onLocked,
}: {
  files: GroupedFile[];
  hasSession: boolean;
  onDownload: (fileId: string, fileName: string, courseCode?: string | null) => void;
  onOpenExternal: (file: GroupedFile) => void;
  onLocked: () => void;
}) {
  const byType = new Map<string, GroupedFile[]>();
  files.forEach((file) => {
    const type = file.fileType || 'other';
    if (!byType.has(type)) byType.set(type, []);
    byType.get(type)!.push(file);
  });

  return (
    <>
      {Array.from(byType.entries()).map(([fileType, typeFiles]) => (
        <div key={fileType} className={s.fileGroup}>
          <h4>{typeLabel(fileType)}</h4>
          <ul className={s.files}>
            {typeFiles.map((file) => {
              const isLocked = file.restricted && !hasSession;
              if (file.externalUrl && !isLocked) {
                return (
                  <li key={file.id}>
                    <a
                      className={s.fileBtn}
                      href={file.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={file.displayName}
                      onClick={() => onOpenExternal(file)}
                    >
                      <span>{file.displayName}</span>
                      <span aria-hidden>↗</span>
                      <span className={s.srOnly}>Opens in a new tab</span>
                    </a>
                  </li>
                );
              }
              const size = getFileSize(file.size);
              return (
                <li key={file.id}>
                  <button
                    type="button"
                    disabled={isLocked}
                    className={s.fileBtn}
                    title={`${file.displayName}${size ? ` · ${size}` : ''}`}
                    onClick={() => {
                      if (isLocked) onLocked();
                      else onDownload(file.id, file.name, file.courseCode);
                    }}
                  >
                    <span>{fileButtonLabel(file)}</span>
                    {isLocked ? (
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden shapeRendering="crispEdges">
                        <path d="M4 7V5h1V3h2V2h2v1h2v2h1v2h2v8H2V7zm2-2v2h4V5H9V4H7v1z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 14 14" width="14" height="14" fill="currentColor" aria-hidden shapeRendering="crispEdges">
                        <path d="M6 0h2v6h2V4h2v3h-2v2H8v2H6V9H4V7H2V4h2v2h2zM0 10h2v2h10v-2h2v4H0z" />
                      </svg>
                    )}
                    <span className={s.srOnly}>
                      {isLocked ? 'Restricted. Sign in with DLSU email.' : 'Download from Google Drive'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}

function ResourceCard({
  courseCode,
  years,
  theme,
  hasSession,
  isPinned,
  onTogglePin,
  onDownload,
  onOpenExternal,
  onLocked,
}: {
  courseCode: string;
  years: YearGroup[];
  theme: typeof CARD_THEMES[number];
  hasSession: boolean;
  isPinned: boolean;
  onTogglePin: (courseCode: string) => void;
  onDownload: (fileId: string, fileName: string, courseCode?: string | null) => void;
  onOpenExternal: (file: GroupedFile) => void;
  onLocked: () => void;
}) {
  const currentYear = years.find((y) => y.yearTag === CURRENT_ACADEMIC_YEAR_TAG) ?? null;
  const pastYears = currentYear ? years.filter((y) => y.yearTag !== CURRENT_ACADEMIC_YEAR_TAG) : years;
  const totalFiles = years.reduce((sum, y) => sum + y.files.length, 0);
  const hasArchive = pastYears.length > 0;
  const [showArchive, setShowArchive] = useState(!currentYear);

  return (
    <article
      className={s.card}
      data-theme={theme}
      data-archive={showArchive}
      data-has-archive={hasArchive ? 'true' : undefined}
      aria-label={courseCode}
    >
      <div className={s.rotor}>
        <div className={s.face} inert={showArchive}>
          {currentYear && (
            <>
              <header>
                <h3>{courseCode}</h3>
                <p>{currentYear.label}</p>
              </header>
              <div className={s.body}>
                <FileGroups
                  files={currentYear.files}
                  hasSession={hasSession}
                  onDownload={onDownload}
                  onOpenExternal={onOpenExternal}
                  onLocked={onLocked}
                />
              </div>
            </>
          )}
        </div>
        {hasArchive && (
          <div className={s.reverse} inert={!showArchive}>
            <h3>{courseCode} archives</h3>
            <div className={s.history} role="region" aria-label={`${courseCode} past academic years`} tabIndex={0}>
              {pastYears.map((yr) => (
                <section key={yr.yearTag}>
                  <h4>{yr.label}</h4>
                  <FileGroups
                    files={yr.files}
                    hasSession={hasSession}
                    onDownload={onDownload}
                    onOpenExternal={onOpenExternal}
                    onLocked={onLocked}
                  />
                </section>
              ))}
            </div>
          </div>
        )}
      </div>
      <footer>
        <span>{totalFiles} {totalFiles === 1 ? 'volume' : 'volumes'}</span>
        <div className={s.footerActions}>
          <button
            type="button"
            className={s.pinBtn}
            aria-pressed={isPinned}
            aria-label={isPinned ? `Unpin ${courseCode} from Study Desk` : `Pin ${courseCode} to Study Desk`}
            onClick={() => onTogglePin(courseCode)}
          >
            <Bookmark size={14} fill={isPinned ? 'currentColor' : 'none'} aria-hidden />
            <span>{isPinned ? 'Pinned' : 'Pin'}</span>
          </button>
          {currentYear && hasArchive && (
            <button
              type="button"
              className={s.flipBtn}
              onClick={() => setShowArchive(!showArchive)}
              aria-label={`Show ${showArchive ? 'current files' : 'archives'} for ${courseCode}`}
            >
              <svg width="16" height="14" viewBox="0 0 18 16" fill="currentColor" aria-hidden shapeRendering="crispEdges">
                <path d="M1 7V3h2V2h8V0h2v2h2v2h2v1h-2v2h-2v1h-2V5H4v2zm16 2v4h-2v1H7v2H5v-2H3v-2H1v-1h2V9h2V8h2v3h7V9z" />
              </svg>
              {showArchive ? 'Current' : 'Archives'}
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

const SPINE_TONES = ['emerald', 'gold', 'blue', 'plum', 'crimson', 'teal', 'terracotta', 'indigo'] as const;

function pickSpineTone(file: GroupedFile, index: number): typeof SPINE_TONES[number] {
  if (file.category === 'textbooks') return index % 2 === 0 ? 'gold' : 'terracotta';
  if (file.category === 'videos' || file.fileType === 'external') return index % 2 === 0 ? 'blue' : 'teal';
  if (file.category === 'code' || file.fileType === 'lab') return index % 2 === 0 ? 'plum' : 'indigo';
  return SPINE_TONES[index % SPINE_TONES.length];
}

function isRecentlyUpdated(modifiedTime?: string): boolean {
  if (!modifiedTime) return false;
  const parsed = Date.parse(modifiedTime);
  if (Number.isNaN(parsed)) return false;
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  return Date.now() - parsed <= thirtyDaysMs;
}

function BasementBanner() {
  return (
    <svg
      viewBox="0 0 420 56"
      shapeRendering="crispEdges"
      className={s.basementArt}
      role="img"
      aria-label="Dim 8-bit library basement entrance with stone steps, cobwebs, a lantern, and a dangling spider"
    >
      {/* Stone cellar wall */}
      <rect width="420" height="56" fill="#181c24" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={`b1-${i}`} x={i * 30} y="14" width="28" height="1" fill="#10131a" />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={`b2-${i}`} x={i * 30 + 14} y="30" width="28" height="1" fill="#10131a" />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={`b3-${i}`} x={i * 30} y="44" width="28" height="1" fill="#252b37" />
      ))}

      {/* Stone floor */}
      <rect y="48" width="420" height="8" fill="#10131a" />
      <rect y="48" width="420" height="2" fill="#2a3242" />

      {/* Timber-framed cellar archway & stone stairs on left */}
      <g transform="translate(18 6)">
        <rect x="0" y="0" width="54" height="44" fill="#0d1016" />
        <rect x="0" y="0" width="6" height="44" fill="#3a2a20" />
        <rect x="48" y="0" width="6" height="44" fill="#3a2a20" />
        <rect x="0" y="0" width="54" height="6" fill="#4f392a" />
        {/* Descending steps */}
        <rect x="8" y="18" width="38" height="6" fill="#2c3444" />
        <rect x="10" y="24" width="34" height="6" fill="#242b38" />
        <rect x="12" y="30" width="30" height="6" fill="#1d222e" />
        <rect x="14" y="36" width="26" height="6" fill="#161a23" />
      </g>

      {/* Left corner cobweb */}
      <path fill="#8d9aad" opacity=".6" d="M0 0h26v1H0zm0 0v22H1V0zm4 4h12v1H4zm0 4h8v1H4zm10 0h1v8h-1zm-4 4h4v1h-4z" />
      <path fill="#5a6578" opacity=".55" d="M0 16h16v1H0zm16 0v-6h1v6zm-10 4h6v1H6z" />

      {/* Right corner cobweb */}
      <path fill="#8d9aad" opacity=".6" d="M392 0h28v1h-28zm27 0v24h1V0zm-15 4h14v1h-14zm4 4h10v1h-10zm-4 4h1v8h-1z" />
      <path fill="#5a6578" opacity=".55" d="M402 16h18v1h-18zm-10-4h8v1h-8z" />

      {/* Flickering brass cellar lantern */}
      <g transform="translate(114 0)">
        <rect x="4" y="0" width="2" height="12" fill="#525c70" />
        <rect x="-8" y="6" width="26" height="24" fill="#ffda7b" opacity=".12" />
        <rect x="-3" y="10" width="16" height="16" fill="#ffda7b" opacity=".2" />
        <rect x="1" y="12" width="8" height="2" fill="#9c7a3c" />
        <rect x="2" y="14" width="6" height="8" fill="#ffda7b" />
        <rect x="3" y="15" width="4" height="6" fill="#fff5b8" />
        <rect x="1" y="22" width="8" height="2" fill="#9c7a3c" />
      </g>

      {/* Old crates & dusty book piles */}
      <g transform="translate(184 34)">
        <rect x="0" y="2" width="22" height="14" fill="#3a2a20" />
        <rect x="2" y="4" width="18" height="10" fill="#2c1f17" />
        <rect x="0" y="8" width="22" height="2" fill="#4f392a" />
        <rect x="26" y="8" width="16" height="8" fill="#283548" />
        <rect x="28" y="4" width="12" height="4" fill="#4d2b30" />
      </g>
      <g transform="translate(278 36)">
        <rect x="0" y="8" width="18" height="4" fill="#3d4935" />
        <rect x="2" y="4" width="14" height="4" fill="#5c4620" />
        <rect x="22" y="4" width="18" height="8" fill="#262e3d" />
      </g>

      {/* Dangling pixel spider on silk thread */}
      <g transform="translate(362 0)">
        <g className={s.spiderBob}>
          <rect x="4" y="0" width="1" height="20" fill="#a0aec4" opacity=".7" />
          <rect x="2" y="20" width="5" height="4" fill="#10131a" />
          <rect x="3" y="21" width="1" height="1" fill="#ff6b6b" />
          <rect x="5" y="21" width="1" height="1" fill="#ff6b6b" />
          <path fill="#10131a" d="M0 19h2v1H0zm7 0h2v1H7zm-8 2h3v1h-3zm8 0h3v1H7zm-7 2h2v1H0zm7 0h2v1H7z" />
        </g>
      </g>

      {/* B1 sign plaque */}
      <g transform="translate(310 18)">
        <rect width="34" height="14" fill="#0d1016" />
        <rect x="1" y="1" width="32" height="12" fill="#232936" />
        <rect x="2" y="2" width="30" height="10" fill="none" stroke="#62708c" strokeWidth="1" />
        <text x="17" y="10" textAnchor="middle" fill="#ffda7b" fontSize="8" fontFamily="monospace" fontWeight="700">B1</text>
      </g>
    </svg>
  );
}

function CornerWeb({ corner }: { corner: 'left' | 'right' }) {
  return (
    <svg
      className={corner === 'left' ? s.webLeft : s.webRight}
      width="28"
      height="24"
      viewBox="0 0 14 12"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {corner === 'left' ? (
        <path fill="#9aa8bd" d="M0 0h14v1H0zm0 0v12h1V0zm2 2h8v1H2zm0 3h5v1H2zm4 0h1v4H6zm-4 3h3v1H2z" />
      ) : (
        <path fill="#9aa8bd" d="M0 0h14v1H0zm13 0v12h1V0zm-9 2h8v1H4zm3 3h5v1H7zm0 0h1v4H7zm2 3h3v1H9z" />
      )}
    </svg>
  );
}

function CourseShelf({
  courseCode,
  years,
  basement = false,
  hasSession,
  isPinned,
  onTogglePin,
  onDownload,
  onOpenExternal,
  onLocked,
}: {
  courseCode: string;
  years: YearGroup[];
  basement?: boolean;
  hasSession: boolean;
  isPinned: boolean;
  onTogglePin: (courseCode: string) => void;
  onDownload: (fileId: string, fileName: string, courseCode?: string | null) => void;
  onOpenExternal: (file: GroupedFile) => void;
  onLocked: () => void;
}) {
  const totalCount = years.reduce((sum, y) => sum + y.files.length, 0);

  function renderSpine(file: GroupedFile, yearLabel: string, idx: number, isCurrent: boolean) {
    const isLocked = file.restricted && !hasSession;
    const tone = pickSpineTone(file, idx);
    const updated = isRecentlyUpdated(file.modifiedTime);
    const badge = updated ? 'UPDATED' : isCurrent ? 'CURRENT' : null;
    if (file.externalUrl && !isLocked) {
      return (
        <li key={file.id}>
          <a
            className={s.spineBtn}
            data-tone={tone}
            data-current={isCurrent ? 'true' : undefined}
            href={file.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={file.displayName}
            onClick={() => onOpenExternal(file)}
          >
            <span className={s.spineTop}>
              <span className={s.spineTag}>{yearLabel}</span>
              {badge && <span className={s.newPill}>{badge}</span>}
            </span>
            <strong className={s.spineTitle}>{file.displayName}</strong>
            <span className={s.spineFoot}>EXTERNAL ↗</span>
          </a>
        </li>
      );
    }
    return (
      <li key={file.id}>
        <button
          type="button"
          disabled={isLocked}
          className={s.spineBtn}
          data-tone={tone}
          data-current={isCurrent ? 'true' : undefined}
          title={file.displayName}
          onClick={() => {
            if (isLocked) onLocked();
            else onDownload(file.id, file.name, file.courseCode);
          }}
        >
          <span className={s.spineTop}>
            <span className={s.spineTag}>{yearLabel}</span>
            {badge && <span className={s.newPill}>{badge}</span>}
          </span>
          <strong className={s.spineTitle}>{fileButtonLabel(file)}</strong>
          <span className={s.spineFoot}>
            {isLocked ? 'DLSU ONLY' : typeLabel(file.fileType || 'other').toUpperCase()}
          </span>
        </button>
      </li>
    );
  }

  return (
    <article
      className={s.shelfBay}
      data-basement={basement ? 'true' : undefined}
      aria-label={`${courseCode}${basement ? ' basement archive' : ' bookshelf'}`}
    >
      <header className={s.shelfHead}>
        <div>
          <h3>{courseCode}</h3>
          <span>
            {totalCount} {totalCount === 1 ? 'volume' : 'volumes'}
            {years.length > 1 ? ` · ${years.length} terms` : ''}
          </span>
        </div>
        <button
          type="button"
          className={s.pinBtn}
          aria-pressed={isPinned}
          aria-label={isPinned ? `Unpin ${courseCode} from Study Desk` : `Pin ${courseCode} to Study Desk`}
          onClick={() => onTogglePin(courseCode)}
        >
          <Bookmark size={14} fill={isPinned ? 'currentColor' : 'none'} aria-hidden />
          <span>{isPinned ? 'Pinned' : 'Pin'}</span>
        </button>
      </header>

      {years.map((yr, yrIdx) => (
        <div
          key={yr.yearTag}
          className={s.shelfWood}
          data-shelf={basement ? 'basement' : 'current'}
        >
          {basement && (
            <>
              <CornerWeb corner="left" />
              <CornerWeb corner="right" />
            </>
          )}
          <div className={s.shelfLabel} data-archive={basement ? 'true' : undefined}>
            <span>{basement ? yr.label : `Current Term · ${yr.label}`}</span>
            <span>{yr.files.length} {yr.files.length === 1 ? 'volume' : 'volumes'}</span>
          </div>
          <ul className={s.spineGrid}>
            {yr.files.map((file, idx) => renderSpine(file, yr.label, yrIdx * 3 + idx, !basement))}
          </ul>
        </div>
      ))}
    </article>
  );
}

const DESK_STORAGE_KEY = 'access:library:desk:v1';

type StoredDesk = {
  pinnedCourses: string[];
  recent: RecentItem[];
  openedCourses: string[];
  foundAce: boolean;
  viewMode: 'cards' | 'shelves';
};

const DEFAULT_DESK: StoredDesk = {
  pinnedCourses: [],
  recent: [],
  openedCourses: [],
  foundAce: false,
  viewMode: 'cards',
};

export default function ResourceLibrary({ tutorials = false }: { tutorials?: boolean }) {
  const { data: session, status } = useSession();
  const [selectedCategory, setSelectedCategory] = useState(tutorials ? 'videos' : 'all');
  const [selectedYear, setSelectedYear] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [resources, setResources] = useState<ResourcesApiResponse>({});
  const [loading, setLoading] = useState(true);
  const [resourcesError, setResourcesError] = useState<string | null>(null);
  const [desk, setDesk] = useState<StoredDesk>(DEFAULT_DESK);
  const { notification, showNotification, hideNotification } = useNotification();

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(DESK_STORAGE_KEY);
        if (!raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
        const input = parsed as Record<string, unknown>;
        setDesk({
          pinnedCourses: Array.isArray(input.pinnedCourses)
            ? input.pinnedCourses.filter((v): v is string => typeof v === 'string')
            : [],
          recent: Array.isArray(input.recent)
            ? input.recent.filter((v): v is RecentItem =>
              Boolean(v && typeof v === 'object' && typeof (v as RecentItem).id === 'string' && typeof (v as RecentItem).label === 'string' && typeof (v as RecentItem).course === 'string'))
              .slice(0, 5)
            : [],
          openedCourses: Array.isArray(input.openedCourses)
            ? input.openedCourses.filter((v): v is string => typeof v === 'string')
            : [],
          foundAce: input.foundAce === true,
          viewMode: input.viewMode === 'shelves' ? 'shelves' : 'cards',
        });
      } catch { /* Memory only. */ }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function updateDesk(updater: (prev: StoredDesk) => StoredDesk) {
    setDesk((prev) => {
      const next = updater(prev);
      try { localStorage.setItem(DESK_STORAGE_KEY, JSON.stringify(next)); } catch { /* Memory only. */ }
      return next;
    });
  }

  function recordCheckout(item: RecentItem) {
    updateDesk((prev) => ({
      ...prev,
      recent: [item, ...prev.recent.filter((entry) => entry.id !== item.id)].slice(0, 5),
      openedCourses: prev.openedCourses.includes(item.course)
        ? prev.openedCourses
        : [...prev.openedCourses, item.course],
    }));
  }

  function togglePinCourse(courseCode: string) {
    updateDesk((prev) => ({
      ...prev,
      pinnedCourses: prev.pinnedCourses.includes(courseCode)
        ? prev.pinnedCourses.filter((code) => code !== courseCode)
        : [courseCode, ...prev.pinnedCourses],
    }));
  }

  function setViewMode(nextMode: 'cards' | 'shelves') {
    updateDesk((prev) => ({ ...prev, viewMode: nextMode }));
  }

  function handleFindAce() {
    updateDesk((prev) => ({ ...prev, foundAce: true }));
    showNotification('Stack Ace found! Stamp unlocked on your Study Desk.', 'success');
  }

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
          const message = data.error || 'Failed to fetch resources';
          setResourcesError(message);
          setResources(data);
          showNotification(message, 'error');
          return;
        }
        setResourcesError(null);
        setResources(data);
      } catch {
        if (controller.signal.aborted) return;
        setResourcesError('Failed to fetch resources');
        setResources({});
        showNotification('Failed to fetch resources', 'error');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [showNotification, status, attempt]);

  function initiateDownload(fileId: string, fileName: string, courseCode?: string | null) {
    recordCheckout({
      id: fileId,
      label: fileName.replace(/\[restricted\]/gi, '').replace(/\[members\]/gi, '').trim(),
      course: courseCode || 'General',
      fileName,
    });
    showNotification('Checking out volume…', 'info');
    fetch(`/api/resources/download?fileId=${encodeURIComponent(fileId)}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          throw new Error(data.error || 'Download failed');
        }
        let filename = fileName;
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
        showNotification('Download started', 'success');
      })
      .catch((error) => {
        showNotification(error.message || 'Download failed', 'error');
      });
  }

  const driveFiles = (resources.files ?? [])
    .filter(file => file.mimeType !== 'application/vnd.google-apps.folder')
    .map((file) => ({
      ...file,
      category: categorizeFile(file.name),
      restricted: isRestricted(file.name),
      displayName: file.name.replace(/\[restricted\]/gi, '').replace(/\[members\]/gi, '').trim(),
      courseCode: extractCourseCode(file.name),
      academicYearTag: extractAcademicYearTag(file.name),
      fileType: getFileTypeCategory(file.name),
      quizNumber: extractQuizNumber(file.name),
    }));

  const externalCategories = { reviewer: 'notes', textbook: 'textbooks', tutorial: 'videos', code: 'code' };
  const externalLinks = (resources.external ?? []).map(row => ({
    id: `external:${row.id}`,
    name: row.title,
    displayName: row.title,
    courseCode: row.course_code,
    academicYearTag: row.academic_year?.replace(/^20(\d{2})-20(\d{2})$/, '$1-$2'),
    category: externalCategories[row.category],
    restricted: Boolean(row.requires_dlsu_auth),
    fileType: 'external',
    externalUrl: row.drive_url,
  }));
  const allFiles: GroupedFile[] = [...driveFiles, ...externalLinks];
  const allYearTags = Array.from(new Set(allFiles.map((f) => f.academicYearTag || 'Unknown')))
    .sort((a, b) => {
      if (a === 'Unknown') return 1;
      if (b === 'Unknown') return -1;
      return b.localeCompare(a);
    });
  const totalCourseCount = new Set(allFiles.map((f) => f.courseCode || 'Other')).size;
  const query = searchQuery.trim().toLowerCase();
  const filteredFiles: GroupedFile[] = allFiles.filter((file) =>
    (selectedCategory === 'all' || file.category === selectedCategory) &&
    (!selectedYear || (file.academicYearTag || 'Unknown') === selectedYear) &&
    (file.name.toLowerCase().includes(query) || file.courseCode?.toLowerCase().includes(query))
  );

  function handleOpenExternal(file: GroupedFile) {
    recordCheckout({
      id: file.id,
      label: file.displayName,
      course: file.courseCode || 'General',
      externalUrl: file.externalUrl,
    });
  }

  function handleOpenRecent(item: RecentItem) {
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
      recordCheckout(item);
      return;
    }
    initiateDownload(item.id, item.fileName || item.label, item.course);
  }

  // Group files by course code, with academic-year buckets sorted newest first
  function groupByCourseCode(list: GroupedFile[]): [string, YearGroup[]][] {
    const courses = new Map<string, Map<string, GroupedFile[]>>();
    list.forEach((file) => {
      const code = file.courseCode || 'Other';
      const year = file.academicYearTag || 'Unknown';
      if (!courses.has(code)) courses.set(code, new Map());
      const byYear = courses.get(code)!;
      if (!byYear.has(year)) byYear.set(year, []);
      byYear.get(year)!.push(file);
    });

    return Array.from(courses.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([code, byYear]) => {
        const years = Array.from(byYear.entries())
          .sort(([a], [b]) => {
            if (a === 'Unknown') return 1;
            if (b === 'Unknown') return -1;
            return b.localeCompare(a);
          })
          .map(([yearTag, yrFiles]) => ({
            yearTag,
            label: formatAcademicYearTag(yearTag),
            files: [...yrFiles].sort((a, b) => {
              if (a.quizNumber && b.quizNumber) return a.quizNumber - b.quizNumber;
              return a.name.localeCompare(b.name);
            }),
          }));
        return [code, years];
      });
  }

  const reviewerCourses = groupByCourseCode(filteredFiles.filter((f) => f.category === 'notes'));
  const otherCourses = groupByCourseCode(filteredFiles.filter((f) => f.category !== 'notes'));
  const allCategoryCourses = groupByCourseCode(filteredFiles);

  function renderCards(entries: [string, YearGroup[]][]) {
    if (desk.viewMode === 'shelves') {
      const currentEntries: [string, YearGroup[]][] = [];
      const basementEntries: [string, YearGroup[]][] = [];
      for (const [code, years] of entries) {
        const currentYear = years.find((y) => y.yearTag === CURRENT_ACADEMIC_YEAR_TAG);
        const pastYears = currentYear ? years.filter((y) => y.yearTag !== CURRENT_ACADEMIC_YEAR_TAG) : years;
        if (currentYear) currentEntries.push([code, [currentYear]]);
        if (pastYears.length > 0) basementEntries.push([code, pastYears]);
      }
      const basementVolumes = basementEntries.reduce(
        (sum, [, yrs]) => sum + yrs.reduce((s2, yr) => s2 + yr.files.length, 0),
        0
      );
      return (
        <div>
          {currentEntries.length > 0 && (
            <div className={s.shelfList}>
              {currentEntries.map(([code, years]) => (
                <CourseShelf
                  key={`cur-${code}`}
                  courseCode={code}
                  years={years}
                  hasSession={Boolean(session)}
                  isPinned={desk.pinnedCourses.includes(code)}
                  onTogglePin={togglePinCourse}
                  onDownload={initiateDownload}
                  onOpenExternal={handleOpenExternal}
                  onLocked={() => showNotification('Sign in to access this file', 'error')}
                />
              ))}
            </div>
          )}

          {basementEntries.length > 0 && (
            <details
              className={s.basement}
              open={currentEntries.length === 0 || Boolean(selectedYear || query)}
            >
              <summary className={s.basementSummary}>
                <div>
                  <strong>B1 · The Basement Archives</strong>
                  <small>Dusty past-term volumes &amp; older editions</small>
                </div>
                <span className={s.basementCount}>
                  {basementVolumes} archived {basementVolumes === 1 ? 'volume' : 'volumes'}
                </span>
              </summary>
              <div className={s.basementInner}>
                <BasementBanner />
                <div className={s.shelfList}>
                  {basementEntries.map(([code, years]) => (
                    <CourseShelf
                      key={`b1-${code}`}
                      courseCode={code}
                      years={years}
                      basement
                      hasSession={Boolean(session)}
                      isPinned={desk.pinnedCourses.includes(code)}
                      onTogglePin={togglePinCourse}
                      onDownload={initiateDownload}
                      onOpenExternal={handleOpenExternal}
                      onLocked={() => showNotification('Sign in to access this file', 'error')}
                    />
                  ))}
                </div>
              </div>
            </details>
          )}
        </div>
      );
    }
    return (
      <div className={s.gallery}>
        {entries.map(([code, years], idx) => (
          <ResourceCard
            key={code}
            courseCode={code}
            years={years}
            theme={CARD_THEMES[idx % CARD_THEMES.length]}
            hasSession={Boolean(session)}
            isPinned={desk.pinnedCourses.includes(code)}
            onTogglePin={togglePinCourse}
            onDownload={initiateDownload}
            onOpenExternal={handleOpenExternal}
            onLocked={() => showNotification('Sign in to access this file', 'error')}
          />
        ))}
      </div>
    );
  }

  return (
    <main className={s.page}>
      <a className={s.skip} href="#resource-library">Skip to resources</a>
      {notification && (
        <Notification message={notification.message} type={notification.type} onClose={hideNotification} />
      )}
      <div className={s.inner}>
        <LibraryHall
          tutorials={tutorials}
          courseCount={totalCourseCount}
          volumeCount={allFiles.length}
          yearCount={allYearTags.filter((tag) => tag !== 'Unknown').length || (allFiles.length > 0 ? 1 : 0)}
          loading={loading}
          foundAce={desk.foundAce}
          onFindAce={handleFindAce}
        />

        <StudyDesk
          pinnedCourses={desk.pinnedCourses}
          recent={desk.recent}
          openedCoursesCount={desk.openedCourses.length}
          foundAce={desk.foundAce}
          onSelectCourse={(code) => { setSearchQuery(code); setSelectedYear(''); }}
          onUnpinCourse={togglePinCourse}
          onOpenRecent={handleOpenRecent}
        />

        <div className={s.toolbar}>
          <div className={s.catalogTop}>
            <PixelSearch
              value={searchQuery}
              onChange={setSearchQuery}
              count={filteredFiles.length}
              placeholder="Search course codes, topics, or files"
            />
            <Select
              label="Academic year"
              value={selectedYear}
              onChange={setSelectedYear}
              options={[
                { value: '', label: 'All academic years' },
                ...allYearTags.map((tag) => ({ value: tag, label: formatAcademicYearTag(tag) })),
              ]}
            />
            <div className={s.viewToggle} role="group" aria-label="Library view mode">
              <button
                type="button"
                aria-pressed={desk.viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
              >
                <LayoutGrid size={15} aria-hidden />
                <span>Cards</span>
              </button>
              <button
                type="button"
                aria-pressed={desk.viewMode === 'shelves'}
                onClick={() => setViewMode('shelves')}
              >
                <BookOpen size={15} aria-hidden />
                <span>Shelves</span>
              </button>
            </div>
          </div>
          {tutorials ? (
            <nav className={s.filters} aria-label="More learning tools">
              <Link href="/academics/resources" className={pixel.secondary}>All stacks</Link>
              <Link href="/academics/mentorship" className={pixel.primary}>Find a peer tutor</Link>
            </nav>
          ) : <div className={s.filters} role="group" aria-label="Resource aisle">
            {categories.map(({ id, label, style }) => (
              <button
                key={id}
                type="button"
                data-active={selectedCategory === id}
                aria-pressed={selectedCategory === id}
                className={`${s.filterButton} ${style !== 'filterButton' ? s[style] : ''}`}
                onClick={() => setSelectedCategory(id)}
              >
                {label}
              </button>
            ))}
          </div>}
        </div>

        {status === 'unauthenticated' && (
          <section className={s.libraryGate} aria-label="Library Borrower Card required">
            <div className={s.libraryGateInner}>
              <div className={s.libraryGateArt} aria-hidden>
                <svg width="96" height="68" viewBox="0 0 48 34" shapeRendering="crispEdges">
                  {/* Cream borrower's index card */}
                  <rect x="2" y="4" width="38" height="24" fill="#100906" />
                  <rect x="3" y="5" width="36" height="22" fill="#f5ecd6" />
                  <rect x="3" y="5" width="36" height="5" fill="#1c4a38" />
                  <rect x="6" y="7" width="12" height="1" fill="#f5d88e" />
                  <rect x="24" y="7" width="12" height="1" fill="#b7e4c7" />
                  {/* Card lines */}
                  <rect x="6" y="13" width="18" height="2" fill="#2e2017" />
                  <rect x="6" y="17" width="14" height="1" fill="#7a644e" />
                  <rect x="6" y="20" width="20" height="1" fill="#7a644e" />
                  <rect x="6" y="23" width="10" height="2" fill="#b08230" />
                  {/* Brass circulation stamp */}
                  <rect x="29" y="12" width="16" height="20" fill="#100906" />
                  <rect x="33" y="13" width="8" height="3" fill="#e5b961" />
                  <rect x="35" y="16" width="4" height="6" fill="#7a4c28" />
                  <rect x="30" y="22" width="14" height="4" fill="#d4a24c" />
                  <rect x="31" y="26" width="12" height="3" fill="#8f6321" />
                  <rect x="31" y="29" width="12" height="2" fill="#7a1f2b" />
                  {/* Pixel ink mark */}
                  <rect x="22" y="22" width="6" height="4" fill="#7a1f2b" opacity=".8" />
                </svg>
              </div>
              <div className={s.libraryGateCopy}>
                <span className={s.libraryGateEyebrow}>CIRCULATION DESK · MEMBER STACKS</span>
                <h2>Present your DLSU Library Card</h2>
                <p>
                  Some reviewers, textbooks, and notes are reserved for Lasallians. Sign in with
                  your @dlsu.edu.ph account to unlock downloads.
                </p>
                <div className={s.libraryGateActions}>
                  <button
                    type="button"
                    className={s.libraryGateBtn}
                    onClick={() => void signIn('google')}
                  >
                    Sign in with Google
                  </button>
                </div>
              </div>
            </div>
            <footer className={s.libraryGateFoot}>
              <span>REQUIRES @DLSU.EDU.PH</span>
              <span>BORROWER PASS</span>
            </footer>
          </section>
        )}

        <section id="resource-library" className={s.library} aria-busy={loading}>
          {loading && (
            <div className={s.loading} role="status" aria-label="Loading resources">
              <ProgressBar className={s.progressBar} label="Opening archive" cells={20} />
            </div>
          )}

          {!loading && filteredFiles.length > 0 && (
            selectedCategory === 'all' ? (
              <div className={s.sections}>
                {reviewerCourses.length > 0 && (
                  <section>
                    <div className={s.sectionHeader}>
                      <h2>Reviewers</h2>
                      <p>Flip a course card to browse past academic years</p>
                    </div>
                    {renderCards(reviewerCourses)}
                  </section>
                )}
                {otherCourses.length > 0 && (
                  <section>
                    <div className={s.sectionHeader}>
                      <h2>Other resources</h2>
                      <p>Textbooks, videos, code examples, and other materials</p>
                    </div>
                    {renderCards(otherCourses)}
                  </section>
                )}
              </div>
            ) : (
              renderCards(allCategoryCourses)
            )
          )}

          {!loading && filteredFiles.length === 0 && (
            <div className={s.empty} role="status">
              <h2>{resourcesError ? 'Library unavailable' : query ? 'No matches' : tutorials ? 'No tutorials published yet' : 'No resources in this category'}</h2>
              <p>{resourcesError ? 'We couldn’t load the library. Check your connection and try again.' :
                query ? 'Try a different course code or keyword.' : 'Explore other materials in the resource library.'}</p>
              {resourcesError ? (
                <button className={pixel.primary} onClick={() => { setLoading(true); setAttempt(value => value + 1); }}>Retry</button>
              ) : query ? (
                <button className={pixel.secondary} onClick={() => setSearchQuery('')}>Clear search</button>
              ) : selectedCategory !== 'all' && !tutorials ? (
                <button className={pixel.secondary} onClick={() => setSelectedCategory('all')}>Show all resources</button>
              ) : <Link className={pixel.secondary} href="/academics/mentorship">Find a peer tutor</Link>}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
