"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Bold,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  Italic,
  Link2,
  List,
  Maximize2,
  Minimize2,
  Pencil,
  Plus,
  QrCode,
  Search,
  Smile,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import s from "./EventsCms.module.css";

interface EventRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  date_start: string;
  date_end: string | null;
  extra_dates?: string | null;
  location: string;
  poster_url: string | null;
  sub_pubs?: string | null;
  registration_mode: "builtin" | "external" | "both" | "none";
  external_registration_url: string | null;
  capacity: number | null;
  status: "draft" | "published" | "archived";
  registration_count: number;
  checked_in_count: number;
}

interface RegistrationRow {
  id: number;
  event_id: number;
  email: string;
  name: string;
  id_number: string | null;
  course: string | null;
  notes: string | null;
  ticket_code: string | null;
  checked_in_at: string | null;
  checked_in_by: string | null;
  registered_at: string;
}

interface ExtraSession {
  date: string;
  start_time: string;
  end_time: string;
}

interface EventFormState {
  title: string;
  slug: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  extra_sessions: ExtraSession[];
  location: string;
  poster_url: string;
  sub_pubs: string[];
  registration_mode: "builtin" | "external" | "both" | "none";
  external_registration_url: string;
  capacity: string;
  status: "draft" | "published" | "archived";
}

const EMPTY_FORM: EventFormState = {
  title: "",
  slug: "",
  category: "general",
  description: "",
  event_date: "",
  start_time: "09:00",
  end_time: "12:00",
  extra_sessions: [],
  location: "",
  poster_url: "",
  sub_pubs: [],
  registration_mode: "builtin",
  external_registration_url: "",
  capacity: "",
  status: "draft",
};

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
  }
}

function parseExtraDates(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((d): d is string => typeof d === "string" && d.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

function parseExtraSessions(raw?: string | null): ExtraSession[] {
  return parseExtraDates(raw).map((entry) => {
    if (entry.includes("|")) {
      const [date = "", start_time = "09:00", end_time = "12:00"] = entry.split("|");
      return { date, start_time, end_time };
    }
    const [date = "", time = "09:00"] = entry.split("T");
    return { date, start_time: time.slice(0, 5) || "09:00", end_time: "" };
  });
}

function formatReadableTime(hhmm: string): string {
  if (!hhmm) return "";
  const [hStr, mStr = "00"] = hhmm.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr.padStart(2, "0")} ${period}`;
}

function formatSessionDisplay(dateStr: string, startTime?: string, endTime?: string): string {
  if (!dateStr) return "Date TBA";
  const d = new Date(`${dateStr}T00:00`);
  const dateLabel = Number.isNaN(d.getTime())
    ? dateStr
    : d.toLocaleDateString("en-PH", { dateStyle: "medium" });
  const range = [startTime ? formatReadableTime(startTime) : "", endTime ? formatReadableTime(endTime) : ""]
    .filter(Boolean)
    .join(" – ");
  return range ? `${dateLabel} · ${range}` : dateLabel;
}

const TIME_OPTIONS: string[] = [];
for (let h = 6; h <= 23; h += 1) {
  for (const m of ["00", "15", "30", "45"]) {
    TIME_OPTIONS.push(`${String(h).padStart(2, "0")}:${m}`);
  }
}

function getDateParts(raw: string): { month: string; day: string } {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return { month: "TBA", day: "--" };
  return {
    month: parsed.toLocaleString("en-US", { month: "short" }),
    day: String(parsed.getDate()).padStart(2, "0"),
  };
}

const CATEGORY_OPTIONS = ["general", "workshop", "competition", "assembly", "spiritual"] as const;
const STATUS_OPTIONS: ReadonlyArray<EventFormState["status"]> = ["draft", "published", "archived"];
const REG_MODE_OPTIONS: ReadonlyArray<{ value: EventFormState["registration_mode"]; label: string }> = [
  { value: "builtin", label: "Built-in + Wallet" },
  { value: "both", label: "Both" },
  { value: "external", label: "External" },
  { value: "none", label: "None" },
];
const EMOJI_PALETTE = [
  "🎉", "🚀", "💻", "🛠️", "🏆", "⚡",
  "📅", "📍", "🎟️", "🔥", "✨", "🎓",
  "🤖", "💡", "📢", "🙌", "🤝", "❤️",
];

function renderInlineFormatted(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return <strong key={i}>{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith("*") && tok.endsWith("*")) {
      return <em key={i}>{tok.slice(1, -1)}</em>;
    }
    const linkMatch = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a key={i} href={linkMatch[2]} target="_blank" rel="noopener noreferrer">
          {linkMatch[1]}
        </a>
      );
    }
    return tok;
  });
}

function RichDescriptionEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [fullscreen]);

  function wrapSelection(prefix: string, suffix: string, fallback: string) {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${prefix}${fallback}${suffix}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallback;
    const next = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    });
  }

  function insertAtCursor(snippet: string) {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${snippet}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  }

  const lines = value.split("\n");

  return (
    <div className={fullscreen ? s.editorFullscreen : s.editorBox}>
      <div className={s.editorToolbar}>
        <div className={s.toolGroup}>
          <button
            type="button"
            className={s.toolBtn}
            title="Bold"
            onClick={() => wrapSelection("**", "**", "bold text")}
          >
            <Bold size={13} aria-hidden />
          </button>
          <button
            type="button"
            className={s.toolBtn}
            title="Italic"
            onClick={() => wrapSelection("*", "*", "italic text")}
          >
            <Italic size={13} aria-hidden />
          </button>
          <button
            type="button"
            className={s.toolBtn}
            title="Large heading"
            onClick={() => insertAtCursor("\n## ")}
          >
            Lg
          </button>
          <button
            type="button"
            className={s.toolBtn}
            title="Medium heading"
            onClick={() => insertAtCursor("\n### ")}
          >
            Md
          </button>
          <button
            type="button"
            className={s.toolBtn}
            title="Bullet list"
            onClick={() => insertAtCursor("\n- ")}
          >
            <List size={13} aria-hidden />
          </button>
          <button
            type="button"
            className={s.toolBtn}
            title="Insert link"
            onClick={() => wrapSelection("[", "](https://accessdlsu.com)", "link label")}
          >
            <Link2 size={13} aria-hidden />
          </button>
          <button
            type="button"
            className={s.toolBtn}
            data-active={emojiOpen}
            title="Insert emoji"
            onClick={() => setEmojiOpen((prev) => !prev)}
          >
            <Smile size={13} aria-hidden />
          </button>
        </div>

        <div className={s.toolGroup}>
          <button
            type="button"
            className={s.toolBtn}
            data-active={preview}
            onClick={() => setPreview((prev) => !prev)}
          >
            <Eye size={13} aria-hidden />
            <span>{preview ? "Edit" : "Preview"}</span>
          </button>
          <button
            type="button"
            className={s.toolBtn}
            data-active={fullscreen}
            onClick={() => setFullscreen((prev) => !prev)}
          >
            {fullscreen ? <Minimize2 size={13} aria-hidden /> : <Maximize2 size={13} aria-hidden />}
            <span>{fullscreen ? "Exit Full" : "Full Page"}</span>
          </button>
        </div>

        {emojiOpen && (
          <div className={s.emojiPopover} role="group" aria-label="Emoji picker">
            <div className={s.emojiGrid}>
              {EMOJI_PALETTE.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className={s.emojiBtn}
                  onClick={() => {
                    insertAtCursor(emoji);
                    setEmojiOpen(false);
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {preview ? (
        <div className={s.editorPreview}>
          {value.trim() ? (
            lines.map((line, idx) => {
              if (line.startsWith("## ")) {
                return <h3 key={idx}>{renderInlineFormatted(line.slice(3))}</h3>;
              }
              if (line.startsWith("### ")) {
                return <h4 key={idx}>{renderInlineFormatted(line.slice(4))}</h4>;
              }
              if (line.startsWith("- ")) {
                return <ul key={idx}><li>{renderInlineFormatted(line.slice(2))}</li></ul>;
              }
              if (!line.trim()) return <br key={idx} />;
              return <p key={idx}>{renderInlineFormatted(line)}</p>;
            })
          ) : (
            <p style={{ color: "#8aa7c4" }}>Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          id="ev-desc"
          className={s.editorTextarea}
          placeholder="Write event details, schedule, prizes, or reminders..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function TimeSelect({
  id,
  tag,
  value,
  onChange,
  optional = false,
}: {
  id: string;
  tag: string;
  value: string;
  onChange: (next: string) => void;
  optional?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const displayLabel = value ? formatReadableTime(value) : optional ? "None" : "Select time";

  return (
    <div className={s.datePickerWrap} ref={wrapRef}>
      <button
        id={id}
        type="button"
        className={s.dateTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={s.tag} aria-hidden>{tag}</span>
        <span className={s.dateTriggerText}>{displayLabel}</span>
        <Clock size={15} color="#ffd23f" aria-hidden />
      </button>

      {open && (
        <div className={s.timePop} role="listbox" aria-label={`Choose ${tag.toLowerCase()} time`}>
          <div className={s.timeGrid}>
            {optional && (
              <button
                type="button"
                role="option"
                aria-selected={value === ""}
                className={`${s.timeOpt} ${s.timeOptNone}`}
                data-selected={value === ""}
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                None
              </button>
            )}
            {TIME_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={value === opt}
                className={s.timeOpt}
                data-selected={value === opt}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
              >
                {formatReadableTime(opt)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PixelDatePicker({
  id,
  value,
  onChange,
  hasError,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  hasError: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const initialDate = useMemo(() => {
    const parsed = value ? new Date(`${value}T00:00`) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [value]);

  const [viewYear, setViewYear] = useState(() => initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => initialDate.getMonth());

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !wrapRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString("en-US", {
    month: "short",
    year: "numeric",
  });

  function selectDay(day: number) {
    const mm = String(viewMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    onChange(`${viewYear}-${mm}-${dd}`);
    setOpen(false);
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const displayLabel = value
    ? (() => {
        const d = new Date(`${value}T00:00`);
        if (Number.isNaN(d.getTime())) return value;
        return d.toLocaleDateString("en-PH", { dateStyle: "medium" });
      })()
    : "Select date";

  return (
    <div className={s.datePickerWrap} ref={wrapRef}>
      <button
        id={id}
        type="button"
        className={s.dateTrigger}
        data-error={hasError}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={s.tag} aria-hidden>DATE</span>
        <span className={s.dateTriggerText}>{displayLabel}</span>
        <Calendar size={15} color="#ffd23f" aria-hidden />
      </button>

      {open && (
        <div className={s.calendarPop} role="dialog" aria-label="Choose date">
          <div className={s.calHead}>
            <button type="button" className={s.calNavBtn} aria-label="Previous month" onClick={prevMonth}>
              <ChevronLeft size={14} aria-hidden />
            </button>
            <span className={s.calMonthLabel}>{monthLabel}</span>
            <button type="button" className={s.calNavBtn} aria-label="Next month" onClick={nextMonth}>
              <ChevronRight size={14} aria-hidden />
            </button>
          </div>

          <div className={s.calWeekdays} aria-hidden>
            {WEEKDAYS.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>

          <div className={s.calGrid}>
            {Array.from({ length: firstDay }).map((_, idx) => (
              <span key={`e-${idx}`} className={s.calEmpty} />
            ))}
            {Array.from({ length: daysInMonth }, (_, idx) => {
              const day = idx + 1;
              const isoDate = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              return (
                <button
                  key={day}
                  type="button"
                  className={s.calDay}
                  data-selected={value === isoDate}
                  onClick={() => selectDay(day)}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function EventsCmsClient() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft" | "archived">("all");
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  // Live Check-In Desk Roster (always visible for selected event)
  const [rosterRows, setRosterRows] = useState<RegistrationRow[]>([]);
  const [rosterFilter, setRosterFilter] = useState<"all" | "present" | "absent">("all");
  const [rosterSearch, setRosterSearch] = useState("");
  const [rosterLoading, setRosterLoading] = useState(false);
  const [quickCode, setQuickCode] = useState("");
  const [scanFeedback, setScanFeedback] = useState<{
    tone: "ok" | "warn" | "error";
    text: string;
  } | null>(null);

  // Create / Edit Modal
  const [formOpen, setFormOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"details" | "posters" | "description">("details");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EventFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [uploadingPub, setUploadingPub] = useState<"main" | "sub" | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<EventRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Camera QR Scanner Modal
  const [scannerOpen, setScannerOpen] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScannedRef = useRef<string>("");

  const loadEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/officers/events", { cache: "no-store" });
      const data = (await res.json()) as { events?: EventRow[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to load events");
        return;
      }
      const list = data.events ?? [];
      setEvents(list);
      setSelectedEventId((prev) =>
        prev && list.some((e) => e.id === prev) ? prev : list[0]?.id ?? null
      );
      setError(null);
    } catch {
      setError("Network error while loading events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/officers/events", { cache: "no-store" });
        const data = (await res.json()) as { events?: EventRow[]; error?: string };
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "Failed to load events");
          return;
        }
        const list = data.events ?? [];
        setEvents(list);
        setSelectedEventId(list[0]?.id ?? null);
        setError(null);
      } catch {
        if (active) setError("Network error while loading events");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Load attendance roster whenever the selected event changes
  useEffect(() => {
    let active = true;
    (async () => {
      if (!selectedEventId) {
        if (active) {
          setRosterRows([]);
          setRosterLoading(false);
        }
        return;
      }
      setRosterLoading(true);
      setScanFeedback(null);
      try {
        const res = await fetch(`/api/officers/events/${selectedEventId}/registrations`, {
          cache: "no-store",
        });
        const data = (await res.json()) as { registrations?: RegistrationRow[] };
        if (active) setRosterRows(data.registrations ?? []);
      } finally {
        if (active) setRosterLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedEventId]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const visibleEvents = useMemo(() => {
    if (statusFilter === "all") return events;
    return events.filter((ev) => ev.status === statusFilter);
  }, [events, statusFilter]);

  const visibleRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    return rosterRows.filter((row) => {
      if (rosterFilter === "present" && !row.checked_in_at) return false;
      if (rosterFilter === "absent" && row.checked_in_at) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        (row.ticket_code ?? "").toLowerCase().includes(q)
      );
    });
  }, [rosterRows, rosterFilter, rosterSearch]);

  const markAttendance = useCallback(
    async (
      eventId: number,
      payload: { ticket_code?: string; registration_id?: number; action?: "checkin" | "undo" }
    ) => {
      const res = await fetch(`/api/officers/events/${eventId}/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        status?: "checked_in" | "already_checked_in" | "undone";
        registration?: RegistrationRow;
        error?: string;
      };
      if (!res.ok) {
        return { ok: false as const, error: data.error || "Check-in failed" };
      }
      if (data.registration) {
        setRosterRows((prev) =>
          prev.map((row) => (row.id === data.registration!.id ? data.registration! : row))
        );
      }
      await loadEvents();
      return { ok: true as const, status: data.status, registration: data.registration };
    },
    [loadEvents]
  );

  const handleScanCode = useCallback(
    async (code: string) => {
      if (!selectedEvent) return;
      const trimmed = code.trim().toUpperCase();
      if (!trimmed) return;
      const result = await markAttendance(selectedEvent.id, { ticket_code: trimmed });
      if (!result.ok) {
        setScanFeedback({ tone: "error", text: result.error });
        return;
      }
      if (result.status === "already_checked_in") {
        setScanFeedback({
          tone: "warn",
          text: `${result.registration?.name ?? trimmed} is already checked in.`,
        });
      } else {
        setScanFeedback({
          tone: "ok",
          text: `Checked in: ${result.registration?.name ?? trimmed}`,
        });
      }
    },
    [selectedEvent, markAttendance]
  );

  useEffect(() => {
    if (!scannerOpen || !selectedEvent || !cameraActive) return;
    const Detector = window.BarcodeDetector;
    if (!Detector) return;

    const detector = new Detector({ formats: ["qr_code"] });
    const timer = window.setInterval(async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      try {
        const codes = await detector.detect(video);
        const value = codes[0]?.rawValue?.trim();
        if (value && value !== lastScannedRef.current) {
          lastScannedRef.current = value;
          await handleScanCode(value);
          window.setTimeout(() => {
            lastScannedRef.current = "";
          }, 2500);
        }
      } catch {
        // Ignore single-frame detection errors
      }
    }, 500);

    return () => window.clearInterval(timer);
  }, [scannerOpen, selectedEvent, cameraActive, handleScanCode]);

  async function startCamera() {
    setScanFeedback(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanFeedback({
        tone: "warn",
        text: "Camera access is unavailable. Enter ticket codes manually.",
      });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraActive(true);
      if (!window.BarcodeDetector) {
        setScanFeedback({
          tone: "warn",
          text: "Live QR auto-detect requires Chrome/Edge/Android. You can still type ticket codes.",
        });
      }
    } catch {
      setScanFeedback({
        tone: "error",
        text: "Camera permission denied. Enter ticket codes manually.",
      });
    }
  }

  function openCreate() {
    setEditingId(null);
    setModalTab("details");
    setForm(EMPTY_FORM);
    setFormError(null);
    setTitleError(null);
    setDateError(null);
    setFormOpen(true);
  }

  function openEdit(ev: EventRow) {
    setEditingId(ev.id);
    setModalTab("details");
    const [evDate = "", evStartTime = "09:00"] = (ev.date_start || "").split("T");
    const evEndTime = ev.date_end ? (ev.date_end.split("T")[1] ?? "").slice(0, 5) : "";
    setForm({
      title: ev.title,
      slug: ev.slug,
      category: ev.category,
      description: ev.description,
      event_date: evDate,
      start_time: evStartTime.slice(0, 5) || "09:00",
      end_time: evEndTime,
      extra_sessions: parseExtraSessions(ev.extra_dates),
      location: ev.location,
      poster_url: ev.poster_url ?? "",
      sub_pubs: parseExtraDates(ev.sub_pubs),
      registration_mode: ev.registration_mode,
      external_registration_url: ev.external_registration_url ?? "",
      capacity: ev.capacity !== null ? String(ev.capacity) : "",
      status: ev.status,
    });
    setFormError(null);
    setTitleError(null);
    setDateError(null);
    setFormOpen(true);
  }

  async function uploadPubFiles(kind: "main" | "sub", fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setFormError(null);
    setUploadingPub(kind);
    try {
      const files = kind === "main" ? [fileList[0]] : Array.from(fileList);
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const body = new FormData();
        body.append("file", file);
        body.append("kind", kind);
        body.append("event_title", form.title || "EVENT");
        const res = await fetch("/api/officers/events/upload-pub", {
          method: "POST",
          body,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          setFormError(data.error || "Failed to upload pub image.");
          return;
        }
        uploadedUrls.push(data.url);
      }
      if (kind === "main") {
        setForm((prev) => ({ ...prev, poster_url: uploadedUrls[0] }));
      } else {
        setForm((prev) => ({ ...prev, sub_pubs: [...prev.sub_pubs, ...uploadedUrls] }));
      }
    } catch {
      setFormError("Network error while uploading pub image.");
    } finally {
      setUploadingPub(null);
    }
  }

  async function handleSaveEvent(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const nextTitleErr = !form.title.trim() ? "Please enter an event title." : null;
    const nextDateErr = !form.event_date.trim() ? "Please choose an event date." : null;
    setTitleError(nextTitleErr);
    setDateError(nextDateErr);
    if (nextTitleErr || nextDateErr) {
      setModalTab("details");
      return;
    }
    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/officers/events/${editingId}`
        : "/api/officers/events";
      const payload = {
        title: form.title,
        slug: form.slug,
        category: form.category,
        description: form.description,
        date_start: `${form.event_date}T${form.start_time || "09:00"}`,
        date_end: form.end_time ? `${form.event_date}T${form.end_time}` : null,
        extra_dates: form.extra_sessions
          .filter((sess) => sess.date.trim().length > 0)
          .map((sess) => `${sess.date}|${sess.start_time || "09:00"}|${sess.end_time || ""}`),
        location: form.location,
        poster_url: form.poster_url,
        sub_pubs: form.sub_pubs,
        registration_mode: form.registration_mode,
        external_registration_url: form.external_registration_url,
        capacity: form.capacity,
        status: form.status,
      };
      const res = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || "Failed to save event");
        return;
      }
      setFormOpen(false);
      await loadEvents();
    } catch {
      setFormError("Network error while saving event");
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(ev: EventRow) {
    setPendingDelete(ev);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await fetch(`/api/officers/events/${pendingDelete.id}`, { method: "DELETE" });
      setPendingDelete(null);
      await loadEvents();
    } finally {
      setDeleting(false);
    }
  }

  const regs = Number(selectedEvent?.registration_count || 0);
  const checked = Number(selectedEvent?.checked_in_count || 0);
  const pct = regs > 0 ? Math.round((checked / regs) * 100) : 0;

  return (
    <div className={s.desk}>
      {/* Horizontal Calendar Lineup Rail */}
      <section className={s.railSection} aria-label="Event lineup">
        <div className={s.railHead}>
          <span className={s.railLabel}>Lineup · Select Event</span>
          <div className={s.railFilters}>
            {(["all", "published", "draft", "archived"] as const).map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                data-active={statusFilter === st}
                className={s.railFilterBtn}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className={s.lineupRail}>
          <button type="button" className={s.newEventTile} onClick={openCreate}>
            <Plus size={20} aria-hidden />
            <span>New Event</span>
          </button>

          {visibleEvents.map((ev) => {
            const { month, day } = getDateParts(ev.date_start);
            const moreDates = parseExtraDates(ev.extra_dates).length;
            return (
              <button
                key={ev.id}
                type="button"
                className={s.dateTile}
                data-selected={selectedEventId === ev.id}
                onClick={() => setSelectedEventId(ev.id)}
              >
                <span className={s.calendarStamp}>
                  <span className={s.stampMonth}>{month}</span>
                  <span className={s.stampDay}>{day}</span>
                </span>
                <span className={s.tileInfo}>
                  <span translate="no" className={s.tileTitle}>{ev.title}</span>
                  <span className={s.tileMeta}>
                    <span className={s.statusDot} data-status={ev.status} aria-hidden />
                    {ev.registration_count} RSVPs{moreDates > 0 ? ` · +${moreDates}d` : ""}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {error && <p className={s.alert} role="alert">{error}</p>}

      {loading ? (
        <div className={s.empty} role="status">
          <h3>Loading stage desk...</h3>
        </div>
      ) : !selectedEvent ? (
        <div className={s.empty}>
          <h3>No event selected</h3>
          <p>Click New Event on the lineup rail above to create your first ticketed event.</p>
        </div>
      ) : (
        <div className={s.workspace}>
          {/* Left: Featured Stage Pass */}
          <article className={s.spotlight}>
            {selectedEvent.poster_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedEvent.poster_url}
                alt={`${selectedEvent.title} main pub`}
                className={s.spotBanner}
              />
            )}
            <div className={s.spotlightTop}>
              <div className={s.tagRow}>
                <span className={s.pill} data-status={selectedEvent.status}>
                  {selectedEvent.status}
                </span>
                <span className={s.pill}>{selectedEvent.category}</span>
                <span className={s.pill}>{selectedEvent.registration_mode}</span>
              </div>
              <h2 translate="no" className={s.spotTitle}>{selectedEvent.title}</h2>
              <div className={s.spotMeta}>
                <span>
                  {(() => {
                    const [d = "", st = ""] = (selectedEvent.date_start || "").split("T");
                    const et = selectedEvent.date_end
                      ? (selectedEvent.date_end.split("T")[1] ?? "").slice(0, 5)
                      : "";
                    return formatSessionDisplay(d, st.slice(0, 5), et);
                  })()}
                </span>
                {parseExtraSessions(selectedEvent.extra_dates).map((sess, idx) => (
                  <span key={`${sess.date}-${idx}`} style={{ color: "#ffe58f" }}>
                    + Day {idx + 2}: {formatSessionDisplay(sess.date, sess.start_time, sess.end_time)}
                  </span>
                ))}
                <span>{selectedEvent.location || "Venue TBA"}</span>
              </div>
              {selectedEvent.description && (
                <p translate="no" className={s.spotDesc}>{selectedEvent.description}</p>
              )}
              {parseExtraDates(selectedEvent.sub_pubs).length > 0 && (
                <div className={s.subPubStrip} aria-label="Sub pubs">
                  {parseExtraDates(selectedEvent.sub_pubs).map((src, idx) => (
                    <a
                      key={`${src}-${idx}`}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={s.subPubThumb}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Sub pub ${idx + 1}`} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className={s.perforation} aria-hidden />

            <div className={s.spotlightBottom}>
              <div className={s.meterGrid}>
                <div className={s.meterTile}>
                  <strong>{regs}</strong>
                  <span>Tickets</span>
                </div>
                <div className={s.meterTile}>
                  <strong>{checked}</strong>
                  <span>Present</span>
                </div>
                <div className={s.meterTile}>
                  <strong>{pct}%</strong>
                  <span>Turnout</span>
                </div>
              </div>

              <div className={s.progressTrack} aria-hidden>
                <div className={s.progressFill} style={{ width: `${pct}%` }} />
              </div>

              <div className={s.spotActions}>
                <button
                  type="button"
                  className={`${s.key} ${s.primary} ${s.spotScanFull}`}
                  onClick={() => {
                    setScanFeedback(null);
                    setScannerOpen(true);
                  }}
                >
                  <QrCode aria-hidden />
                  <span>Open QR Camera Scanner</span>
                </button>
                <button
                  type="button"
                  className={`${s.key} ${s.secondary}`}
                  onClick={() => openEdit(selectedEvent)}
                >
                  <Pencil aria-hidden />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className={`${s.key} ${s.destructive}`}
                  onClick={() => void handleDelete(selectedEvent)}
                >
                  <Trash2 aria-hidden />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </article>

          {/* Right: Always-Visible Live Check-In Desk */}
          <section className={s.checkinDesk} aria-label="Live check-in desk">
            <div className={s.deskHead}>
              <h2 className={s.deskTitle}>Live Check-In & Attendance</h2>
              <a
                href={`/api/officers/events/${selectedEvent.id}/registrations?format=csv&scope=attendance`}
                className={`${s.key} ${s.keyXs} ${s.primary}`}
              >
                <Download aria-hidden />
                <span>Export CSV</span>
              </a>
            </div>

            <div className={s.deskBody}>
              <form
                className={s.quickCheckin}
                onSubmit={async (e) => {
                  e.preventDefault();
                  await handleScanCode(quickCode);
                  setQuickCode("");
                }}
              >
                <div className={s.socket} style={{ flex: 1 }}>
                  <input
                    placeholder="Quick ticket code (e.g. ACC-1-AB23C)"
                    aria-label="Quick ticket code"
                    value={quickCode}
                    onChange={(e) => setQuickCode(e.target.value)}
                  />
                </div>
                <button type="submit" className={`${s.key} ${s.primary}`}>
                  <CheckCircle2 aria-hidden />
                  <span>Check In</span>
                </button>
              </form>

              {scanFeedback && (
                <div className={s.scanResult} data-tone={scanFeedback.tone} role="status">
                  {scanFeedback.text}
                </div>
              )}

              <div className={s.deskToolbar}>
                <div className={s.searchBox}>
                  <Search size={14} color="#ffd23f" aria-hidden />
                  <input
                    type="search"
                    placeholder="Find attendee or ticket..."
                    aria-label="Search attendees"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                  />
                </div>
                <div className={s.railFilters}>
                  {(["all", "present", "absent"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={s.railFilterBtn}
                      aria-pressed={rosterFilter === f}
                      data-active={rosterFilter === f}
                      onClick={() => setRosterFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {rosterLoading ? (
                <div className={s.empty} role="status">
                  <h3>Loading attendees...</h3>
                </div>
              ) : visibleRoster.length === 0 ? (
                <div className={s.empty}>
                  <h3>No attendees yet</h3>
                  <p>Registrations and Google Wallet tickets will appear here live.</p>
                </div>
              ) : (
                <div className={s.rosterWrap}>
                  <table className={s.rosterTable}>
                    <thead>
                      <tr>
                        <th>Attendee</th>
                        <th>Ticket</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRoster.map((reg) => (
                        <tr key={reg.id}>
                          <td>
                            <strong translate="no">{reg.name}</strong>
                            <div style={{ fontSize: 12, color: "#9ab9d6" }}>{reg.email}</div>
                          </td>
                          <td className={s.codeMono}>{reg.ticket_code || "—"}</td>
                          <td>
                            <span
                              className={s.pill}
                              data-status={reg.checked_in_at ? "published" : "archived"}
                            >
                              {reg.checked_in_at ? "Present" : "Absent"}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`${s.key} ${s.keyXs} ${reg.checked_in_at ? s.outline : s.primary}`}
                              onClick={() =>
                                void markAttendance(selectedEvent.id, {
                                  registration_id: reg.id,
                                  action: reg.checked_in_at ? "undo" : "checkin",
                                })
                              }
                            >
                              <span>{reg.checked_in_at ? "Undo" : "Mark"}</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Camera QR Scanner Modal */}
      {scannerOpen && selectedEvent && (
        <div className={s.overlay} role="dialog" aria-modal="true" aria-label="QR attendance scanner">
          <div
            className={s.backdrop}
            onClick={() => {
              stopCamera();
              setScannerOpen(false);
            }}
            aria-hidden
          />
          <div className={s.modal}>
            <div className={s.modalHead}>
              <h2>Scanner · {selectedEvent.title}</h2>
              <button
                type="button"
                className={s.closeBtn}
                aria-label="Close scanner"
                onClick={() => {
                  stopCamera();
                  setScannerOpen(false);
                }}
              >
                <X size={16} aria-hidden />
              </button>
            </div>
            <div className={s.scannerFrame}>
              <video ref={videoRef} autoPlay playsInline muted className={s.scannerVideo} />
              <div className={s.reticle} aria-hidden />
              {!cameraActive && (
                <button
                  type="button"
                  className={`${s.key} ${s.primary}`}
                  style={{ position: "absolute" }}
                  onClick={() => void startCamera()}
                >
                  <Camera aria-hidden />
                  <span>Start Camera</span>
                </button>
              )}
            </div>
            {scanFeedback && (
              <div className={s.scanResult} data-tone={scanFeedback.tone} style={{ marginTop: 12 }} role="status">
                {scanFeedback.text}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Event Modal */}
      {formOpen && (
        <div className={s.overlay} role="dialog" aria-modal="true" aria-label="Event editor">
          <div className={s.backdrop} onClick={() => setFormOpen(false)} aria-hidden />
          <div className={s.modal}>
            <div className={s.modalHead}>
              <h2>{editingId ? "Edit Event" : "New Event"}</h2>
              <button
                type="button"
                className={s.closeBtn}
                aria-label="Close editor"
                onClick={() => setFormOpen(false)}
              >
                <X size={16} aria-hidden />
              </button>
            </div>

            {formError && <p className={s.alert} style={{ marginBottom: 12 }} role="alert">{formError}</p>}

            <div className={s.modalTabs} role="tablist" aria-label="Event editor sections">
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === "details"}
                data-active={modalTab === "details"}
                data-error={Boolean(titleError || dateError)}
                className={s.modalTab}
                onClick={() => setModalTab("details")}
              >
                Event Details
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === "posters"}
                data-active={modalTab === "posters"}
                className={s.modalTab}
                onClick={() => setModalTab("posters")}
              >
                Posters
                {(form.poster_url || form.sub_pubs.length > 0) &&
                  ` (${(form.poster_url ? 1 : 0) + form.sub_pubs.length})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === "description"}
                data-active={modalTab === "description"}
                className={s.modalTab}
                onClick={() => setModalTab("description")}
              >
                Description
              </button>
            </div>

            <form onSubmit={handleSaveEvent} noValidate>
              {modalTab === "details" && (
              <div className={s.formGrid}>
                <div className={`${s.field} ${s.fullSpan}`} data-error={Boolean(titleError)}>
                  <label htmlFor="ev-title">Event Title *</label>
                  <div className={s.socket}>
                    <span className={s.tag} aria-hidden>TTL</span>
                    <input
                      id="ev-title"
                      placeholder="e.g. ACCESS General Assembly 2027"
                      value={form.title}
                      aria-invalid={Boolean(titleError)}
                      onChange={(e) => {
                        setForm({ ...form, title: e.target.value });
                        if (titleError) setTitleError(null);
                      }}
                    />
                  </div>
                  {titleError && <p className={s.alert} role="alert">{titleError}</p>}
                </div>

                <div className={`${s.field} ${s.fullSpan}`} data-error={Boolean(dateError)}>
                  <div className={s.sessionRow}>
                    <div className={s.field}>
                      <label htmlFor="ev-date">Event Date *</label>
                      <PixelDatePicker
                        id="ev-date"
                        value={form.event_date}
                        hasError={Boolean(dateError)}
                        onChange={(next) => {
                          setForm({ ...form, event_date: next });
                          if (dateError) setDateError(null);
                        }}
                      />
                    </div>
                    <div className={s.field}>
                      <label htmlFor="ev-start-time">Start Time *</label>
                      <TimeSelect
                        id="ev-start-time"
                        tag="START"
                        value={form.start_time}
                        onChange={(next) => setForm({ ...form, start_time: next })}
                      />
                    </div>
                    <div className={s.field}>
                      <label htmlFor="ev-end-time">End Time</label>
                      <TimeSelect
                        id="ev-end-time"
                        tag="END"
                        value={form.end_time}
                        optional
                        onChange={(next) => setForm({ ...form, end_time: next })}
                      />
                    </div>
                  </div>
                  {dateError && <p className={s.alert} role="alert">{dateError}</p>}
                </div>

                <div className={`${s.field} ${s.fullSpan}`}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <label>Additional Dates (multi-day / sessions)</label>
                    <button
                      type="button"
                      className={`${s.key} ${s.keyXs} ${s.outline}`}
                      onClick={() =>
                        setForm({
                          ...form,
                          extra_sessions: [
                            ...form.extra_sessions,
                            { date: "", start_time: form.start_time, end_time: form.end_time },
                          ],
                        })
                      }
                    >
                      <Plus aria-hidden />
                      <span>Add Date</span>
                    </button>
                  </div>
                  {form.extra_sessions.length > 0 && (
                    <div style={{ display: "grid", gap: 10 }}>
                      {form.extra_sessions.map((sess, idx) => (
                        <div key={idx} className={s.extraSessionCard}>
                          <div className={s.extraSessionHead}>
                            <span className={s.extraSessionLabel}>Day {idx + 2}</span>
                            <button
                              type="button"
                              className={s.closeBtn}
                              style={{ width: 28, height: 28 }}
                              aria-label={`Remove additional date ${idx + 1}`}
                              onClick={() =>
                                setForm({
                                  ...form,
                                  extra_sessions: form.extra_sessions.filter((_, i) => i !== idx),
                                })
                              }
                            >
                              <X size={13} aria-hidden />
                            </button>
                          </div>
                          <div className={s.sessionRow}>
                            <div className={s.field}>
                              <label htmlFor={`ev-extra-date-${idx}`}>Event Date</label>
                              <PixelDatePicker
                                id={`ev-extra-date-${idx}`}
                                value={sess.date}
                                hasError={false}
                                onChange={(next) => {
                                  const copy = [...form.extra_sessions];
                                  copy[idx] = { ...sess, date: next };
                                  setForm({ ...form, extra_sessions: copy });
                                }}
                              />
                            </div>
                            <div className={s.field}>
                              <label htmlFor={`ev-extra-start-${idx}`}>Start Time</label>
                              <TimeSelect
                                id={`ev-extra-start-${idx}`}
                                tag="START"
                                value={sess.start_time}
                                onChange={(next) => {
                                  const copy = [...form.extra_sessions];
                                  copy[idx] = { ...sess, start_time: next };
                                  setForm({ ...form, extra_sessions: copy });
                                }}
                              />
                            </div>
                            <div className={s.field}>
                              <label htmlFor={`ev-extra-end-${idx}`}>End Time</label>
                              <TimeSelect
                                id={`ev-extra-end-${idx}`}
                                tag="END"
                                value={sess.end_time}
                                optional
                                onChange={(next) => {
                                  const copy = [...form.extra_sessions];
                                  copy[idx] = { ...sess, end_time: next };
                                  setForm({ ...form, extra_sessions: copy });
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`${s.field} ${s.fullSpan}`}>
                  <label htmlFor="ev-loc">Venue / Location</label>
                  <div className={s.socket}>
                    <span className={s.tag} aria-hidden>LOC</span>
                    <input
                      id="ev-loc"
                      placeholder="Gokongwei Hall, Room 304"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>
                </div>

                <div className={`${s.field} ${s.fullSpan}`}>
                  <label>Category</label>
                  <div className={s.presetRow}>
                    {CATEGORY_OPTIONS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={s.presetChip}
                        aria-pressed={form.category === cat}
                        data-active={form.category === cat}
                        onClick={() => setForm({ ...form, category: cat })}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={s.field}>
                  <label>Status</label>
                  <div className={s.presetRow}>
                    {STATUS_OPTIONS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={s.presetChip}
                        aria-pressed={form.status === st}
                        data-active={form.status === st}
                        onClick={() => setForm({ ...form, status: st })}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={s.field}>
                  <label htmlFor="ev-cap">Capacity</label>
                  <div className={s.socket}>
                    <span className={s.tag} aria-hidden>CAP</span>
                    <input
                      id="ev-cap"
                      type="number"
                      min="1"
                      placeholder="Unlimited"
                      value={form.capacity}
                      onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    />
                  </div>
                </div>

                <div className={`${s.field} ${s.fullSpan}`}>
                  <label>Registration Mode</label>
                  <div className={s.presetRow}>
                    {REG_MODE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={s.presetChip}
                        aria-pressed={form.registration_mode === opt.value}
                        data-active={form.registration_mode === opt.value}
                        onClick={() => setForm({ ...form, registration_mode: opt.value })}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {(form.registration_mode === "external" || form.registration_mode === "both") && (
                  <div className={`${s.field} ${s.fullSpan}`}>
                    <label htmlFor="ev-ext">External Registration URL</label>
                    <div className={s.socket}>
                      <span className={s.tag} aria-hidden>EXT</span>
                      <input
                        id="ev-ext"
                        type="url"
                        placeholder="https://forms.gle/..."
                        value={form.external_registration_url}
                        onChange={(e) =>
                          setForm({ ...form, external_registration_url: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
              )}

              {modalTab === "posters" && (
              <div className={s.formGrid}>
                <div className={`${s.field} ${s.fullSpan}`}>
                  <div className={s.pubCardHeader}>
                    <label>Main Pub (Poster)</label>
                    {form.poster_url && (
                      <button
                        type="button"
                        className={`${s.key} ${s.keyXs} ${s.destructive}`}
                        onClick={() => setForm({ ...form, poster_url: "" })}
                      >
                        <X size={13} aria-hidden />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <label className={s.pubDropzone}>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingPub !== null}
                      onChange={(e) => {
                        void uploadPubFiles("main", e.target.files);
                        e.target.value = "";
                      }}
                    />
                    <Upload size={18} color="#3ef2a8" aria-hidden />
                    <span className={s.pubDropTitle}>
                      {uploadingPub === "main" ? "Uploading Main Pub…" : "Click or drop Main Pub"}
                    </span>
                    <span className={s.pubDropSub}>Recommended: 1080 × 1350 px (4:5 Portrait) · PNG, JPG, or WebP · Max 10 MB</span>
                  </label>
                  {form.poster_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.poster_url} alt="Main pub preview" className={s.pubPreviewMain} />
                  )}
                </div>

                <div className={`${s.field} ${s.fullSpan}`}>
                  <div className={s.pubCardHeader}>
                    <label>Sub Pubs (Gallery / Teasers)</label>
                    {form.sub_pubs.length > 0 && (
                      <span className={s.pill}>{form.sub_pubs.length} uploaded</span>
                    )}
                  </div>
                  <label className={s.pubDropzone}>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingPub !== null}
                      onChange={(e) => {
                        void uploadPubFiles("sub", e.target.files);
                        e.target.value = "";
                      }}
                    />
                    <Upload size={18} color="#3ef2a8" aria-hidden />
                    <span className={s.pubDropTitle}>
                      {uploadingPub === "sub" ? "Uploading Sub Pubs…" : "Click or drop Sub Pubs"}
                    </span>
                    <span className={s.pubDropSub}>Recommended: 1080 × 1350 px (4:5 Portrait) · Multiple images · Max 10 MB each</span>
                  </label>
                  {form.sub_pubs.length > 0 && (
                    <div className={s.subPubStrip}>
                      {form.sub_pubs.map((src, idx) => (
                        <div key={`${src}-${idx}`} className={s.subPubThumb}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt={`Sub pub ${idx + 1}`} />
                          <button
                            type="button"
                            className={s.subPubRemove}
                            aria-label={`Remove sub pub ${idx + 1}`}
                            onClick={() =>
                              setForm({
                                ...form,
                                sub_pubs: form.sub_pubs.filter((_, i) => i !== idx),
                              })
                            }
                          >
                            <X size={12} aria-hidden />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              )}

              {modalTab === "description" && (
              <div className={s.formGrid}>
                <div className={`${s.field} ${s.fullSpan}`}>
                  <label htmlFor="ev-desc">Description</label>
                  <RichDescriptionEditor
                    value={form.description}
                    onChange={(next) => setForm({ ...form, description: next })}
                  />
                </div>
              </div>
              )}

              <div className={s.modalActions}>
                <button
                  type="button"
                  className={`${s.key} ${s.secondary}`}
                  onClick={() => setFormOpen(false)}
                >
                  <span>Cancel</span>
                </button>
                <button type="submit" disabled={saving} className={`${s.key} ${s.primary}`}>
                  <span>{saving ? "Saving…" : editingId ? "Save Event" : "Create Event"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Event"
        message={
          pendingDelete
            ? `Delete "${pendingDelete.title}" and all its registrations? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Event"
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
