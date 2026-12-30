"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Archive,
  ArchiveRestore,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { CPE_COURSES, fuzzyMatchCourses } from "@/lib/cpeCourses";
import { buildStandardResourceFilename, extractDriveFileId, getFileExtension } from "@/lib/googleDrive";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { isResourceUrl } from "@/lib/resourceUrl";
import s from "./ResourcesCms.module.css";

interface ResourceRow {
  id: number | string;
  course_code: string;
  title: string;
  term?: string;
  category: "reviewer" | "textbook" | "tutorial" | "code";
  academic_year: string;
  drive_url: string;
  requires_dlsu_auth: number;
  archived: number;
  created_by: string;
  created_at: string;
  source: "db" | "drive" | "external";
}

interface DriveApiFile {
  id?: string;
  name?: string;
  modifiedTime?: string;
}

const COURSE_CODE_SET = new Set(CPE_COURSES.map((c) => c.code.toUpperCase()));

const KNOWN_ACRONYMS = new Set(["HDL", "DSP", "OS", "SQL", "API", "PDF", "AI", "UI", "UX", "CPU", "RAM", "ROM", "IC", "PCB", "OOP"]);

function toTitleCase(input: string): string {
  return input
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      if (/^t[1-3]$/i.test(word)) return `Term ${word[1]}`;
      if (/^\d+$/.test(word)) return word;
      const upper = word.toUpperCase();
      if (KNOWN_ACRONYMS.has(upper)) return upper;
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

function parseDriveFileToRow(file: DriveApiFile, currentAy: string): ResourceRow | null {
  if (!file.id || !file.name) return null;
  let decodedId = file.id;
  try {
    decodedId = atob(file.id);
  } catch {
    decodedId = file.id;
  }

  let working = file.name.replace(/\.[^/.]+$/, "").trim();

  // Extract course code from [CODE] or leading token
  let courseCode = "";
  const bracketMatch = working.match(/^\[([A-Za-z0-9]+)\]\s*(.*)$/);
  if (bracketMatch) {
    courseCode = bracketMatch[1].toUpperCase();
    working = bracketMatch[2].trim();
  } else {
    const firstToken = working.split(/[\s_-]+/)[0]?.toUpperCase() ?? "";
    if (COURSE_CODE_SET.has(firstToken) || /^[A-Z]{4,7}\d?$/.test(firstToken)) {
      courseCode = firstToken;
      working = working.slice(firstToken.length).replace(/^[\s_-]+/, "").trim();
    } else {
      courseCode = "DRIVE";
    }
  }

  // Normalize underscores to spaces first so regex boundaries work on e.g. 26-27-T1_QUIZ-2
  working = working.replace(/_+/g, " ");

  // Extract Academic Year (supports 2026-2027 or 26-27)
  let academicYear = "";
  const longAyMatch = working.match(/(?:^|[\s-])(20\d{2})\s*[-–]\s*(20\d{2})(?=$|[\s-])/);
  const shortAyMatch = working.match(/(?:^|[\s-])(\d{2})\s*[-–]\s*(\d{2})(?=$|[\s-])/);
  if (longAyMatch) {
    academicYear = `${longAyMatch[1]}-${longAyMatch[2]}`;
    working = working.replace(longAyMatch[0], " ");
  } else if (shortAyMatch) {
    academicYear = `20${shortAyMatch[1]}-20${shortAyMatch[2]}`;
    working = working.replace(shortAyMatch[0], " ");
  }

  // Extract optional Term (e.g. T1, T2, T3, Term 1)
  let termLabel = "";
  const termMatch = working.match(/(?:^|[\s-])(?:TERM[\s-]*([1-3])|T([1-3]))(?=$|[\s-])/i);
  if (termMatch) {
    termLabel = `Term ${termMatch[1] ?? termMatch[2]}`;
    working = working.replace(termMatch[0], " ");
  }

  // Strip leftover empty parentheses and normalize to elegant Title Case
  working = working.replace(/\(\s*\)/g, " ").trim();
  const baseTitle = toTitleCase(working) || toTitleCase(file.name.replace(/\.[^/.]+$/, ""));

  const lower = file.name.toLowerCase();
  const category: ResourceRow["category"] = lower.includes("textbook")
    ? "textbook"
    : lower.includes("tutorial")
      ? "tutorial"
      : lower.includes("code")
        ? "code"
        : "reviewer";

  return {
    id: `drive-${decodedId}`,
    course_code: courseCode,
    title: baseTitle,
    term: termLabel || undefined,
    category,
    academic_year: academicYear,
    drive_url: `https://drive.google.com/file/d/${decodedId}/view`,
    requires_dlsu_auth: 1,
    archived: academicYear && academicYear !== currentAy ? 1 : 0,
    created_by: "Google Drive",
    created_at: file.modifiedTime ?? "",
    source: "drive",
  };
}

type CategoryFilter = "all" | ResourceRow["category"];
type StatusFilter = "active" | "archived" | "all";

interface ResourceFormState {
  course_code: string;
  title: string;
  term: string;
  category: ResourceRow["category"];
  academic_year: string;
  drive_url: string;
  requires_dlsu_auth: boolean;
  archived: boolean;
}

interface FieldErrors {
  course_code?: string;
  title?: string;
  file?: string;
}

const EMPTY_FORM: ResourceFormState = {
  course_code: "",
  title: "",
  term: "Term 1",
  category: "reviewer",
  academic_year: "",
  drive_url: "",
  requires_dlsu_auth: true,
  archived: false,
};

const TERM_PRESETS = ["Term 1", "Term 2", "Term 3", ""];

function getCurrentAcademicYear(): string {
  const now = new Date();
  const startYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return `${startYear}-${startYear + 1}`;
}

const REVIEWER_TITLE_PRESETS = [
  "Quiz 1",
  "Quiz 2",
  "Quiz 3",
  "Quiz 4",
  "Midterms",
  "Finals",
];

const SHELVES: ReadonlyArray<{
  value: CategoryFilter;
  label: string;
  dot: string;
}> = [
  { value: "all", label: "All Shelves", dot: "#f0b84c" },
  { value: "reviewer", label: "Reviewers", dot: "#63d98b" },
  { value: "textbook", label: "Textbooks", dot: "#f5a951" },
  { value: "tutorial", label: "Tutorials", dot: "#b78bfa" },
  { value: "code", label: "Code Examples", dot: "#5cd4f2" },
];

function PixelChevron() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden>
      <path fill="#f0cf88" d="M1 3h2v2h2v2h2V5h2V3h2v2H9v2H7v2H5V7H3V5H1z" />
    </svg>
  );
}

export default function ResourcesCmsClient() {
  const [resources, setResources] = useState<ResourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [shelf, setShelf] = useState<CategoryFilter>("all");
  const [ayFilter, setAyFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("active");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<ResourceRow | null>(null);
  const editingId = editingRow && typeof editingRow.id === "number" ? editingRow.id : null;
  const editingDriveFileId = editingRow && editingRow.source !== "external"
    ? editingRow.source === "drive" && typeof editingRow.id === "string"
      ? editingRow.id.replace(/^drive-/, "")
      : extractDriveFileId(editingRow.drive_url)
    : null;
  const isEditing = editingRow !== null;
  const [linkMode, setLinkMode] = useState(false);
  const isLink = isEditing ? !editingDriveFileId : linkMode;
  const [form, setForm] = useState<ResourceFormState>(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [customTitleMode, setCustomTitleMode] = useState(false);
  const [customAyMode, setCustomAyMode] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const currentAy = useMemo(() => getCurrentAcademicYear(), []);
  const ayPresets = useMemo(() => {
    const startYear = Number(currentAy.split("-")[0]);
    return [
      `${startYear}-${startYear + 1}`,
      `${startYear - 1}-${startYear}`,
      `${startYear - 2}-${startYear - 1}`,
    ];
  }, [currentAy]);

  const courseSuggestions = useMemo(
    () => fuzzyMatchCourses(form.course_code, 8),
    [form.course_code]
  );

  const standardPreviewName = useMemo(
    () =>
      buildStandardResourceFilename({
        courseCode: form.course_code || "COURSE",
        academicYear: form.academic_year || currentAy,
        term: form.term,
        title: form.title || "TITLE",
        extension: selectedFile ? getFileExtension(selectedFile.name) : ".pdf",
      }),
    [form.course_code, form.academic_year, form.term, form.title, currentAy, selectedFile]
  );

  const fetchAllResources = useCallback(async (): Promise<{
    rows: ResourceRow[];
    err: string | null;
  }> => {
    const [dbRes, driveRes] = await Promise.allSettled([
      fetch("/api/officers/resources", { cache: "no-store" }),
      fetch("/api/resources", { cache: "no-store" }),
    ]);

    let dbRows: ResourceRow[] = [];
    let err: string | null = null;

    if (dbRes.status === "fulfilled") {
      const dbData = (await dbRes.value.json()) as {
        resources?: ResourceRow[];
        error?: string;
      };
      if (dbRes.value.ok) {
        dbRows = dbData.resources ?? [];
      } else {
        err = dbData.error ?? "Failed to load CMS resources";
      }
    } else {
      err = "Network error while loading CMS resources";
    }

    const seenUrls = new Set(dbRows.map((row) => row.drive_url));
    const driveRows: ResourceRow[] = [];

    if (driveRes.status === "fulfilled" && driveRes.value.ok) {
      const driveData = (await driveRes.value.json()) as { files?: DriveApiFile[] };
      for (const file of driveData.files ?? []) {
        const mapped = parseDriveFileToRow(file, currentAy);
        if (mapped && !seenUrls.has(mapped.drive_url)) {
          seenUrls.add(mapped.drive_url);
          driveRows.push(mapped);
        }
      }
    }

    return { rows: [...dbRows, ...driveRows], err };
  }, [currentAy]);

  const loadResources = useCallback(async () => {
    const { rows, err } = await fetchAllResources();
    setResources(rows);
    setError(err);
    setLoading(false);
  }, [fetchAllResources]);

  useEffect(() => {
    let active = true;
    (async () => {
      const { rows, err } = await fetchAllResources();
      if (!active) return;
      setResources(rows);
      setError(err);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [fetchAllResources]);

  useEffect(() => {
    if (!drawerOpen && expandedId === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (expandedId !== null) setExpandedId(null);
        else setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, expandedId]);

  const shelfCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: resources.length,
      reviewer: 0,
      textbook: 0,
      tutorial: 0,
      code: 0,
    };
    for (const r of resources) {
      counts[r.category] = (counts[r.category] ?? 0) + 1;
    }
    return counts;
  }, [resources]);

  const availableYears = useMemo(() => {
    const set = new Set<string>();
    for (const r of resources) {
      if (r.academic_year) set.add(r.academic_year);
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [resources]);

  const courseCount = useMemo(
    () => new Set(resources.map((r) => r.course_code.toUpperCase())).size,
    [resources]
  );

  const expandedBook = useMemo(
    () => (expandedId !== null ? resources.find((r) => r.id === expandedId) ?? null : null),
    [resources, expandedId]
  );

  // Group filtered items into course bookcases, then per-A.Y. shelves (newest A.Y. first)
  const courseDrawers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = resources.filter((row) => {
      if (shelf !== "all" && row.category !== shelf) return false;
      if (ayFilter !== "all" && row.academic_year !== ayFilter) return false;
      if (statusFilter === "active" && row.archived) return false;
      if (statusFilter === "archived" && !row.archived) return false;
      if (!q) return true;
      return (
        row.course_code.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.academic_year.toLowerCase().includes(q)
      );
    });

    const courseMap = new Map<string, Map<string, ResourceRow[]>>();
    for (const row of filtered) {
      const code = row.course_code.toUpperCase();
      const ayKey = row.academic_year || "Unassigned";
      const ayMap = courseMap.get(code) ?? new Map<string, ResourceRow[]>();
      const shelfItems = ayMap.get(ayKey) ?? [];
      shelfItems.push(row);
      ayMap.set(ayKey, shelfItems);
      courseMap.set(code, ayMap);
    }

    return Array.from(courseMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([code, ayMap]) => {
        const shelves = Array.from(ayMap.entries())
          .sort(([a], [b]) => {
            if (a === "Unassigned") return 1;
            if (b === "Unassigned") return -1;
            return b.localeCompare(a);
          })
          .map(([ay, items]) => ({
            ay,
            items: [...items].sort((x, y) => x.title.localeCompare(y.title)),
          }));
        const total = shelves.reduce((sum, entry) => sum + entry.items.length, 0);
        return { code, shelves, total };
      });
  }, [resources, shelf, ayFilter, statusFilter, search]);

  function openCreate(presetCourse = "") {
    setEditingRow(null);
    setLinkMode(false);
    setSelectedFile(null);
    setCourseMenuOpen(false);
    setCustomTitleMode(false);
    setCustomAyMode(false);
    setForm({
      ...EMPTY_FORM,
      course_code: presetCourse,
      academic_year: currentAy,
      archived: false,
    });
    setFieldErrors({});
    setFormError(null);
    setDrawerOpen(true);
  }

  function openEdit(row: ResourceRow) {
    setEditingRow(row);
    setSelectedFile(null);
    setCourseMenuOpen(false);
    const nextAy = row.academic_year || currentAy;
    setCustomTitleMode(
      row.category === "reviewer" && !REVIEWER_TITLE_PRESETS.includes(row.title)
    );
    setCustomAyMode(!ayPresets.includes(nextAy));
    setForm({
      course_code: row.course_code,
      title: row.title,
      term: row.term ?? "",
      category: row.category,
      academic_year: nextAy,
      drive_url: row.drive_url,
      requires_dlsu_auth: Boolean(row.requires_dlsu_auth),
      archived: Boolean(row.archived),
    });
    setFieldErrors({});
    setFormError(null);
    setDrawerOpen(true);
  }

  function updateAcademicYear(nextAy: string) {
    const trimmed = nextAy.trim();
    const shouldArchive = trimmed !== "" && trimmed !== currentAy;
    setForm((prev) => ({
      ...prev,
      academic_year: nextAy,
      archived: shouldArchive,
    }));
  }

  function validateForm(): FieldErrors {
    const errs: FieldErrors = {};
    if (!form.course_code.trim()) errs.course_code = "Please enter a course code.";
    if (!form.title.trim()) errs.title = "Please enter a resource title.";
    if (isLink && !isResourceUrl(form.drive_url.trim())) {
      errs.file = "Enter a valid http:// or https:// link.";
    } else if (!isLink && !isEditing && !selectedFile) {
      errs.file = "Please choose a file to upload to Google Drive.";
    }
    return errs;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const errs = validateForm();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      let res: Response;
      if (isEditing && editingDriveFileId) {
        const body = new FormData();
        body.append("course_code", form.course_code.trim().toUpperCase());
        body.append("title", form.title.trim());
        body.append("term", form.term);
        body.append("category", form.category);
        body.append("academic_year", form.academic_year.trim());
        body.append("requires_dlsu_auth", form.requires_dlsu_auth ? "1" : "0");
        body.append("archived", form.archived ? "1" : "0");
        if (editingId !== null) body.append("db_id", String(editingId));
        if (selectedFile) body.append("file", selectedFile);
        res = await fetch(`/api/officers/resources/drive/${encodeURIComponent(editingDriveFileId)}`, {
          method: "PATCH",
          body,
        });
      } else if (isLink) {
        const endpoint = editingId === null ? "/api/officers/resources" : `/api/officers/resources/${editingId}`;
        res = await fetch(endpoint, {
          method: editingId === null ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            course_code: form.course_code.trim().toUpperCase(),
            drive_url: form.drive_url.trim(),
            title: form.title.trim(),
            category: form.category,
            academic_year: form.academic_year.trim(),
            requires_dlsu_auth: form.requires_dlsu_auth,
            archived: form.archived,
          }),
        });
      } else {
        const body = new FormData();
        body.append("file", selectedFile!);
        body.append("course_code", form.course_code.trim().toUpperCase());
        body.append("title", form.title.trim());
        body.append("term", form.term);
        body.append("category", form.category);
        body.append("academic_year", form.academic_year.trim());
        body.append("requires_dlsu_auth", form.requires_dlsu_auth ? "1" : "0");
        body.append("archived", form.archived ? "1" : "0");
        res = await fetch("/api/officers/resources/upload", {
          method: "POST",
          body,
        });
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ?? "Failed to save resource");
        return;
      }
      setDrawerOpen(false);
      await loadResources();
    } catch {
      setFormError("Network error while saving resource");
    } finally {
      setSaving(false);
    }
  }

  async function toggleArchive(row: ResourceRow) {
    try {
      const res = await fetch(`/api/officers/resources/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: !row.archived }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Failed to update resource");
        return;
      }
      await loadResources();
    } catch {
      setError("Network error while updating resource");
    }
  }

  const [pendingDelete, setPendingDelete] = useState<ResourceRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  function handleDelete(row: ResourceRow) {
    setPendingDelete(row);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/officers/resources/${pendingDelete.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Failed to delete resource");
        return;
      }
      setPendingDelete(null);
      await loadResources();
    } catch {
      setError("Network error while deleting resource");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className={s.desk}>
      {/* Left Sticky Index Sidebar */}
      <aside className={s.sidebar} aria-label="Catalog index">
        <button
          type="button"
          className={`${s.key} ${s.primary} ${s.keyFull}`}
          onClick={() => openCreate()}
        >
          <Plus aria-hidden />
          <span>Catalog Resource</span>
        </button>

        <div className={s.sideBlock}>
          <p className={s.sideHeading}>Vault Summary</p>
          <div className={s.ledgerStats}>
            <div className={s.ledgerStat}>
              <strong>{resources.length}</strong>
              <span>Items</span>
            </div>
            <div className={s.ledgerStat}>
              <strong>{courseCount}</strong>
              <span>Courses</span>
            </div>
          </div>
        </div>

        <div className={s.sideBlock}>
          <p className={s.sideHeading}>Category Shelves</p>
          <div className={s.shelfList} role="tablist" aria-label="Resource shelves">
            {SHELVES.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={shelf === item.value}
                data-active={shelf === item.value}
                className={s.shelfItem}
                onClick={() => setShelf(item.value)}
              >
                <span className={s.shelfLeft}>
                  <span aria-hidden className={s.shelfDot} style={{ background: item.dot }} />
                  {item.label}
                </span>
                <span className={s.shelfCount}>{shelfCounts[item.value]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={s.sideBlock}>
          <p className={s.sideHeading}>Academic Year</p>
          <div className={s.ayWrap}>
            <button
              type="button"
              className={s.ayChip}
              aria-pressed={ayFilter === "all"}
              data-active={ayFilter === "all"}
              onClick={() => setAyFilter("all")}
            >
              All
            </button>
            {availableYears.map((ay) => (
              <button
                key={ay}
                type="button"
                className={s.ayChip}
                aria-pressed={ayFilter === ay}
                data-active={ayFilter === ay}
                onClick={() => setAyFilter(ay)}
              >
                {ay}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Right Reading Room */}
      <section className={s.readingRoom} aria-label="Course drawers">
        <div className={s.searchBar}>
          <div className={s.searchBox}>
            <Search size={15} color="#f0b84c" aria-hidden />
            <input
              type="search"
              placeholder="Filter drawers by course code or title..."
              aria-label="Search catalog"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={s.statusSwitch} role="group" aria-label="Archive status">
            {(["active", "archived", "all"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={statusFilter === mode}
                data-active={statusFilter === mode}
                className={s.statusBtn}
                onClick={() => setStatusFilter(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className={s.alert} role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <div className={s.emptyState} role="status">
            <h3>Opening card catalog...</h3>
          </div>
        ) : courseDrawers.length === 0 ? (
          <div className={s.emptyState}>
            <h3>{resources.length === 0 ? "Catalog is empty" : "No matching course drawers"}</h3>
            <p>
              {resources.length === 0
                ? "Click Catalog Resource to add the first reviewer, textbook, tutorial, or code example."
                : "Adjust your shelf, academic year, status, or search filter."}
            </p>
          </div>
        ) : (
          <div className={s.drawerStack}>
            {courseDrawers.map(({ code: courseCode, shelves, total }) => (
              <div key={courseCode} className={s.courseDrawer}>
                <div className={s.drawerHeader}>
                  <h2 className={s.drawerTitle}>
                    <span>{courseCode}</span>
                  </h2>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={s.drawerCount}>
                      {total} {total === 1 ? "book" : "books"}
                    </span>
                    <button
                      type="button"
                      className={`${s.key} ${s.keyXs} ${s.outline}`}
                      onClick={() => openCreate(courseCode)}
                    >
                      <Plus aria-hidden />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                {shelves.map(({ ay, items }) => (
                  <div key={`${courseCode}-${ay}`} className={s.ayShelf}>
                    <div className={s.ayShelfBar}>
                      <span className={s.ayShelfLabel}>
                        {ay === "Unassigned" ? "Unassigned A.Y." : `A.Y. ${ay}`}
                      </span>
                      <span className={s.ayShelfCount}>
                        {items.length} {items.length === 1 ? "volume" : "volumes"}
                      </span>
                    </div>

                    <div className={s.bookShelf}>
                      {items.map((row) => {
                        const isPulled = expandedId === row.id;
                        return (
                          <button
                            key={row.id}
                            type="button"
                            className={s.bookSpine}
                            data-cat={row.category}
                            data-archived={Boolean(row.archived)}
                            data-pulled={isPulled}
                            aria-expanded={isPulled}
                            onClick={() => setExpandedId(isPulled ? null : row.id)}
                          >
                            <span className={s.bookSpineCat}>{row.category}</span>
                            <span className={s.bookSpineTitleGroup}>
                              {row.term && (
                                <span className={s.bookSpineTerm}>{row.term}</span>
                              )}
                              <span className={s.bookSpineTitle}>{row.title}</span>
                            </span>
                            <span className={s.bookSpineFoot}>
                              {row.source === "drive" ? (
                                <span className={s.metaPill} data-tone="public">Drive</span>
                              ) : (
                                <span className={s.metaPill}>
                                  {row.archived ? "Arch" : row.source === "external" ? "Link" : "CMS"}
                                </span>
                              )}
                              <PixelChevron />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pulled Book 8-bit RPG Volume Inspection Overlay */}
      {expandedBook && (
        <div
          className={s.inspectOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-inspect-title"
        >
          <div
            className={s.inspectBackdrop}
            onClick={() => setExpandedId(null)}
            aria-hidden
          />
          <article
            className={`${s.bookExpanded} ${s.inspectModal}`}
            data-cat={expandedBook.category}
          >
            <div className={s.bookExpandedHead}>
              <div className={s.bookInspectLead}>
                <div className={s.bookExpandedTitleGroup}>
                  <span className={s.bookInspectKicker}>
                    {expandedBook.term ? `${expandedBook.term} · ` : ""}Volume Inspection
                  </span>
                  <h3 id="book-inspect-title" className={s.bookExpandedTitle}>
                    {expandedBook.title}
                  </h3>
                </div>
              </div>
              <div className={s.bookExpandedTopActions}>
                <a
                  href={expandedBook.drive_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${s.key} ${s.primary}`}
                >
                  <ExternalLink aria-hidden />
                  <span>Open</span>
                </a>
                <button
                  type="button"
                  className={`${s.key} ${s.secondary}`}
                  onClick={() => {
                    const target = expandedBook;
                    setExpandedId(null);
                    openEdit(target);
                  }}
                >
                  <Pencil aria-hidden />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className={s.closeBtn}
                  style={{ width: 40, height: 40 }}
                  aria-label="Return book to shelf"
                  onClick={() => setExpandedId(null)}
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
            </div>

            <div className={s.loreGrid}>
              <div className={s.loreCell}>
                <span className={s.loreLabel}>Course</span>
                <span className={s.loreValue}>{expandedBook.course_code}</span>
              </div>
              <div className={s.loreCell}>
                <span className={s.loreLabel}>Category</span>
                <span className={s.loreValue} style={{ color: "var(--spine)" }}>
                  {expandedBook.category}
                </span>
              </div>
              <div className={s.loreCell}>
                <span className={s.loreLabel}>A.Y.</span>
                <span className={s.loreValue}>
                  {expandedBook.academic_year || "Unassigned"}
                </span>
              </div>
              <div className={s.loreCell}>
                <span className={s.loreLabel}>Access</span>
                <span className={s.loreValue}>
                  {expandedBook.requires_dlsu_auth ? "DLSU Only" : "Public"}
                </span>
              </div>
              <div className={s.loreCell}>
                <span className={s.loreLabel}>Source</span>
                <span className={s.loreValue}>
                  {expandedBook.source === "external" ? "External link" : expandedBook.source === "drive" ? "Google Drive" : "CMS Vault"}
                </span>
              </div>
              <div className={s.loreCell}>
                <span className={s.loreLabel}>Status</span>
                <span className={s.loreValue}>
                  {expandedBook.archived ? "Archived" : "Active"}
                </span>
              </div>
            </div>

            {expandedBook.source !== "drive" && (
              <div className={s.bookExpandedActions}>
                <button
                  type="button"
                  className={`${s.key} ${s.outline}`}
                  onClick={() => toggleArchive(expandedBook)}
                >
                  {expandedBook.archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
                  <span>{expandedBook.archived ? "Restore" : "Archive"}</span>
                </button>
                <button
                  type="button"
                  className={`${s.key} ${s.destructive}`}
                  onClick={async () => {
                    await handleDelete(expandedBook);
                    setExpandedId(null);
                  }}
                >
                  <Trash2 aria-hidden />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </article>
        </div>
      )}

      {/* Right Slide-Over Catalog Drawer */}
      {drawerOpen && (
        <div
          className={s.drawerOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="catalog-drawer-title"
        >
          <div
            className={s.drawerBackdrop}
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <div className={s.slidePanel}>
            <div className={s.slideHead}>
              <h2 id="catalog-drawer-title">
                {isEditing ? "Edit Index Card" : "New Index Card"}
              </h2>
              <button
                type="button"
                className={s.closeBtn}
                aria-label="Close drawer"
                onClick={() => setDrawerOpen(false)}
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className={s.form}>
              <div className={s.field} data-error={Boolean(fieldErrors.course_code)}>
                <label htmlFor="cat-course">Course Code *</label>
                <div className={s.socket}>
                  <span className={s.tag} aria-hidden>CRS</span>
                  <input
                    id="cat-course"
                    autoComplete="off"
                    placeholder="Type code or name (e.g. CONETSC, networks)"
                    value={form.course_code}
                    aria-invalid={Boolean(fieldErrors.course_code)}
                    onFocus={() => setCourseMenuOpen(true)}
                    onBlur={() => window.setTimeout(() => setCourseMenuOpen(false), 120)}
                    onChange={(e) => {
                      setForm({ ...form, course_code: e.target.value });
                      setCourseMenuOpen(true);
                      if (fieldErrors.course_code) {
                        setFieldErrors({ ...fieldErrors, course_code: undefined });
                      }
                    }}
                  />
                </div>
                {courseMenuOpen && courseSuggestions.length > 0 && (
                  <div className={s.courseSuggest} role="listbox" aria-label="Course code suggestions">
                    {courseSuggestions.map((course) => (
                      <button
                        key={course.code}
                        type="button"
                        role="option"
                        aria-selected={form.course_code.toUpperCase() === course.code}
                        className={s.courseOption}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setForm({ ...form, course_code: course.code });
                          setCourseMenuOpen(false);
                          if (fieldErrors.course_code) {
                            setFieldErrors({ ...fieldErrors, course_code: undefined });
                          }
                        }}
                      >
                        <span className={s.courseOptionCode}>{course.code}</span>
                        <span className={s.courseOptionTitle}>{course.title}</span>
                      </button>
                    ))}
                  </div>
                )}
                {fieldErrors.course_code && (
                  <p className={s.alert} role="alert">{fieldErrors.course_code}</p>
                )}
              </div>

              <div className={s.field}>
                <label>Category Shelf</label>
                <div className={s.presetRow}>
                  {SHELVES.filter((x) => x.value !== "all").map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={s.presetChip}
                      aria-pressed={form.category === opt.value}
                      data-active={form.category === opt.value}
                      onClick={() =>
                        setForm({
                          ...form,
                          category: opt.value as ResourceRow["category"],
                        })
                      }
                    >
                      {opt.value}
                    </button>
                  ))}
                </div>
              </div>

              <div className={s.field} data-error={Boolean(fieldErrors.title)}>
                <label htmlFor="cat-title">Resource Title *</label>
                {form.category === "reviewer" && (
                  <div className={s.presetRow}>
                    {REVIEWER_TITLE_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={s.presetChip}
                        aria-pressed={!customTitleMode && form.title === preset}
                        data-active={!customTitleMode && form.title === preset}
                        onClick={() => {
                          setCustomTitleMode(false);
                          setForm({ ...form, title: preset });
                          if (fieldErrors.title) {
                            setFieldErrors({ ...fieldErrors, title: undefined });
                          }
                        }}
                      >
                        {preset}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={s.presetChip}
                      aria-pressed={customTitleMode}
                      data-active={customTitleMode}
                      onClick={() => {
                        setCustomTitleMode(true);
                        if (REVIEWER_TITLE_PRESETS.includes(form.title)) {
                          setForm({ ...form, title: "" });
                        }
                      }}
                    >
                      Others
                    </button>
                  </div>
                )}
                {(form.category !== "reviewer" || customTitleMode) && (
                  <div className={s.socket}>
                    <span className={s.tag} aria-hidden>TTL</span>
                    <input
                      id="cat-title"
                      placeholder={
                        form.category === "reviewer"
                          ? "Enter custom reviewer title..."
                          : "Resource title"
                      }
                      value={form.title}
                      aria-invalid={Boolean(fieldErrors.title)}
                      onChange={(e) => {
                        setForm({ ...form, title: e.target.value });
                        if (fieldErrors.title) {
                          setFieldErrors({ ...fieldErrors, title: undefined });
                        }
                      }}
                    />
                  </div>
                )}
                {fieldErrors.title && (
                  <p className={s.alert} role="alert">{fieldErrors.title}</p>
                )}
              </div>

              <div className={s.field}>
                <label htmlFor="cat-ay">Academic Year (Default: {currentAy})</label>
                <div className={s.presetRow}>
                  {ayPresets.map((ay) => (
                    <button
                      key={ay}
                      type="button"
                      className={s.presetChip}
                      aria-pressed={!customAyMode && form.academic_year === ay}
                      data-active={!customAyMode && form.academic_year === ay}
                      onClick={() => {
                        setCustomAyMode(false);
                        updateAcademicYear(ay);
                      }}
                    >
                      {ay}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={s.presetChip}
                    aria-pressed={customAyMode}
                    data-active={customAyMode}
                    onClick={() => setCustomAyMode(true)}
                  >
                    Others
                  </button>
                </div>
                {customAyMode && (
                  <div className={s.socket}>
                    <span className={s.tag} aria-hidden>A.Y.</span>
                    <input
                      id="cat-ay"
                      placeholder="e.g. 2023-2024"
                      value={form.academic_year}
                      onChange={(e) => updateAcademicYear(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {!isEditing && (
                <div className={s.presetRow} role="group" aria-label="Resource source">
                  {[false, true].map((link) => (
                    <button
                      key={String(link)}
                      type="button"
                      className={s.presetChip}
                      data-active={isLink === link}
                      aria-pressed={isLink === link}
                      onClick={() => {
                        if (link === isLink) return;
                        setLinkMode(link);
                        setSelectedFile(null);
                        setFieldErrors({ ...fieldErrors, file: undefined });
                        setFormError(null);
                      }}
                    >
                      {link ? "External link" : "Upload file"}
                    </button>
                  ))}
                </div>
              )}

              {isLink ? (
                <div className={s.field} data-error={Boolean(fieldErrors.file)}>
                  <label htmlFor="cat-url">External link *</label>
                  <div className={s.socket}>
                    <span className={s.tag} aria-hidden>URL</span>
                    <input
                      id="cat-url"
                      type="url"
                      required
                      placeholder="https://github.com/..."
                      value={form.drive_url}
                      aria-invalid={Boolean(fieldErrors.file)}
                      onChange={(e) => {
                        setForm({ ...form, drive_url: e.target.value });
                        setFieldErrors({ ...fieldErrors, file: undefined });
                      }}
                    />
                  </div>
                  {fieldErrors.file && <p className={s.alert} role="alert">{fieldErrors.file}</p>}
                </div>
              ) : (
                <>
                  <div className={s.field}>
                    <label>Term</label>
                    <div className={s.presetRow}>
                      {TERM_PRESETS.map((termOpt) => (
                        <button
                          key={termOpt || "none"}
                          type="button"
                          className={s.presetChip}
                          aria-pressed={form.term === termOpt}
                          data-active={form.term === termOpt}
                          onClick={() => setForm({ ...form, term: termOpt })}
                        >
                          {termOpt || "None"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={s.field}>
                    <label htmlFor="cat-file">
                      {isEditing
                        ? "Replace / Override File (optional)"
                        : "Upload File to Google Drive *"}
                    </label>
                    <div className={s.dropzone} data-error={Boolean(fieldErrors.file)}>
                      <input
                        id="cat-file"
                        type="file"
                        onChange={(e) => {
                          const nextFile = e.target.files?.[0] ?? null;
                          setSelectedFile(nextFile);
                          if (fieldErrors.file) {
                            setFieldErrors({ ...fieldErrors, file: undefined });
                          }
                        }}
                      />
                      <Upload size={20} color="#f0b84c" aria-hidden />
                      <span className={s.dropzoneTitle}>
                        {selectedFile
                          ? selectedFile.name
                          : isEditing
                            ? "Click or drop to override existing file"
                            : "Click or drop file here"}
                      </span>
                      <span className={s.dropzoneSub}>
                        {selectedFile
                          ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB · ${isEditing ? "Will overwrite in Drive" : "Ready to upload"}`
                          : "PDF, PPTX, DOCX, ZIP, or image (max 25 MB)"}
                      </span>
                    </div>
                    {fieldErrors.file && (
                      <p className={s.alert} role="alert">{fieldErrors.file}</p>
                    )}
                  </div>

                  <div className={s.filenamePreview}>
                    <span className={s.filenameLabel}>Standard Drive Filename</span>
                    <span className={s.filenameValue}>{standardPreviewName}</span>
                  </div>

                </>
              )}

              <div className={s.toggleRow}>
                <button
                  type="button"
                  className={s.toggleBtn}
                  aria-pressed={form.requires_dlsu_auth}
                  onClick={() =>
                    setForm({ ...form, requires_dlsu_auth: !form.requires_dlsu_auth })
                  }
                >
                  <span className={s.switchKnob} aria-hidden />
                  Requires @dlsu.edu.ph
                </button>
                <button
                  type="button"
                  className={s.toggleBtn}
                  aria-pressed={form.archived}
                  onClick={() => setForm({ ...form, archived: !form.archived })}
                >
                  <span className={s.switchKnob} aria-hidden />
                  Mark as Archived
                </button>
              </div>

              {formError && (
                <p className={s.alert} role="alert">
                  {formError}
                </p>
              )}

              <div className={s.drawerActions}>
                <button
                  type="button"
                  className={`${s.key} ${s.secondary}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`${s.key} ${s.primary}`}
                >
                  <span>
                    {saving
                      ? "Saving…"
                      : isEditing
                        ? "Save Card"
                        : isLink ? "Save Link" : "File Card"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Resource"
        message={
          pendingDelete
            ? `Delete "${pendingDelete.title}" (${pendingDelete.course_code})? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
