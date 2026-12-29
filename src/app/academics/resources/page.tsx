'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { PageHeader } from '@/components/ui/page-header';
import { Notification } from '@/components/ui/notification';
import { useNotification } from '@/components/ui/notification/useNotification';
import { ProgressBar } from '@accessdlsu/ui';
import { PixelSearch } from '@/app/playground/migration/PixelSearch';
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
  error?: string;
}

interface GroupedFile extends DriveFile {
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
  onLocked,
}: {
  files: GroupedFile[];
  hasSession: boolean;
  onDownload: (fileId: string, fileName: string) => void;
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
                      else onDownload(file.id, file.name);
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
  onDownload,
  onLocked,
}: {
  courseCode: string;
  years: YearGroup[];
  theme: typeof CARD_THEMES[number];
  hasSession: boolean;
  onDownload: (fileId: string, fileName: string) => void;
  onLocked: () => void;
}) {
  const [showArchive, setShowArchive] = useState(false);
  const currentYear = years.find((y) => y.yearTag === CURRENT_ACADEMIC_YEAR_TAG) ?? years[0];
  const pastYears = years.filter((y) => y.yearTag !== currentYear.yearTag);
  const totalFiles = years.reduce((sum, y) => sum + y.files.length, 0);
  const hasArchive = pastYears.length > 0;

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
          <header>
            <h3>{courseCode}</h3>
            <p>{currentYear.label}</p>
          </header>
          <div className={s.body}>
            <FileGroups
              files={currentYear.files}
              hasSession={hasSession}
              onDownload={onDownload}
              onLocked={onLocked}
            />
          </div>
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
                    onLocked={onLocked}
                  />
                </section>
              ))}
            </div>
          </div>
        )}
      </div>
      <footer>
        <span>{totalFiles} {totalFiles === 1 ? 'file' : 'files'}</span>
        {hasArchive && (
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
      </footer>
    </article>
  );
}

export default function ResourcesPage() {
  const { data: session } = useSession();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [files, setFiles] = useState<DriveFile[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [resourcesError, setResourcesError] = useState<string | null>(null);
  const { notification, showNotification, hideNotification } = useNotification();
  const [showAuthWarning, setShowAuthWarning] = useState(true);

  useEffect(() => {
    if (!session?.user || !showAuthWarning) return;
    const timeout = setTimeout(() => setShowAuthWarning(false), 500);
    fetch('/api/set-user-info').catch(() => {});
    return () => clearTimeout(timeout);
  }, [session, showAuthWarning]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/resources');
        const data: ResourcesApiResponse = await res.json();
        if (!res.ok) {
          const message = data.error || 'Failed to fetch resources';
          setResourcesError(message);
          setFiles(data.files || []);
          showNotification(message, 'error');
          return;
        }
        setResourcesError(null);
        setFiles(data.files || []);
      } catch {
        setResourcesError('Failed to fetch resources');
        setFiles([]);
        showNotification('Failed to fetch resources', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [showNotification]);

  function initiateDownload(fileId: string, fileName: string) {
    showNotification('Preparing your download', 'info');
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

  const filteredFiles: GroupedFile[] = (files ?? [])
    .filter((file) => {
      if (file.mimeType === 'application/vnd.google-apps.folder') return false;
      const category = categorizeFile(file.name);
      const matchesCategory = selectedCategory === 'all' || category === selectedCategory;
      const matchesSearch = file.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    })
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
    return (
      <div className={s.gallery}>
        {entries.map(([code, years], idx) => (
          <ResourceCard
            key={code}
            courseCode={code}
            years={years}
            theme={CARD_THEMES[idx % CARD_THEMES.length]}
            hasSession={Boolean(session)}
            onDownload={initiateDownload}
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
        <PageHeader
          title="Learning Resources"
          description="Find reviewers, textbooks, lecture notes, video tutorials, and code examples for your courses."
        />

        <div className={s.toolbar}>
          <PixelSearch
            value={searchQuery}
            onChange={setSearchQuery}
            count={filteredFiles.length}
            placeholder="Search course codes or files"
          />
          <div className={s.filters} role="group" aria-label="Resource category">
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
          </div>
        </div>

        {showAuthWarning && (
          <div className={s.auth} role={session?.user ? undefined : 'status'}>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
              <path d="M4 7V5h1V3h2V2h2v1h2v2h1v2h2v8H2V7zm2-2v2h4V5H9V4H7v1zM7 9h2v3H7z" />
            </svg>
            <div>
              <h2>{session?.user ? 'DLSU access connected' : 'Some files need DLSU sign-in'}</h2>
              <p>
                {session?.user
                  ? 'Restricted materials are unlocked for this session.'
                  : 'Use your @dlsu.edu.ph email through the site sign-in to unlock restricted materials.'}
              </p>
            </div>
          </div>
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
              <h2>{resourcesError ? 'Archive unavailable' : 'No resources found'}</h2>
              <p>
                {resourcesError
                  ? `Unable to load resources: ${resourcesError}`
                  : 'Try another course code, filename, or category.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
