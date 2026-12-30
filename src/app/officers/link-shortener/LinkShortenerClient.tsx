"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Dices,
  ExternalLink,
  Pencil,
  Plus,
  Rocket,
  Search,
  Trash2,
  X,
} from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import s from "./LinkShortener.module.css";

type LinkItem = {
  id: number;
  slug: string;
  target_url: string;
  clicks: number;
  created_at: string;
  created_by?: string | null;
  created_by_name?: string | null;
  expires_at?: string | null;
  archived?: number | null;
};

type FilterMode = "all" | "active" | "timed" | "expired";
type SortMode = "newest" | "clicks" | "slug";
type ExpiryPreset = "never" | "24h" | "7d" | "30d" | "custom";

function makeRandomSlug(): string {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function toDatetimeLocalValue(hoursFromNow: number): string {
  const d = new Date(Date.now() + hoursFromNow * 3600 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toDatetimeLocalFromIso(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getLinkState(item: LinkItem, nowMs: number): "live" | "timed" | "expired" {
  if (!item.expires_at) return "live";
  const exp = Date.parse(item.expires_at);
  if (Number.isNaN(exp)) return "live";
  return exp <= nowMs ? "expired" : "timed";
}

const SORT_OPTIONS: ReadonlyArray<{ value: SortMode; label: string }> = [
  { value: "newest", label: "Newest" },
  { value: "clicks", label: "Most Hits" },
  { value: "slug", label: "Slug A–Z" },
];

function RelaySortSwitch({
  value,
  onChange,
}: {
  value: SortMode;
  onChange: (next: SortMode) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = SORT_OPTIONS.find((o) => o.value === value) ?? SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !wrapRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={s.sortWrap} ref={wrapRef}>
      <button
        type="button"
        className={s.sortTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Sort short links: ${current.label}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={s.sortTag} aria-hidden>
          Sort
        </span>
        <span className={s.sortValue}>{current.label}</span>
        <ChevronDown size={14} className={s.sortChevron} aria-hidden />
      </button>

      {open && (
        <div className={s.sortMenu} role="listbox" aria-label="Sort short links">
          {SORT_OPTIONS.map((option) => {
            const active = value === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={active}
                className={s.sortOption}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                <span className={s.sortPip} aria-hidden />
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function LinkShortenerClient() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [host, setHost] = useState("");
  const [nowMs, setNowMs] = useState(0);
  const [fetching, setFetching] = useState(true);

  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [expiryPreset, setExpiryPreset] = useState<ExpiryPreset>("never");
  const [customExpiry, setCustomExpiry] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchLinks = useCallback(async () => {
    try {
      const res = await fetch("/api/link-shortener", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch links");
      const data = (await res.json()) as { links?: LinkItem[] };
      setLinks(data.links || []);
      setNowMs(Date.now());
      setError(null);
    } catch (err) {
      const e = err as Error | undefined;
      setError(e?.message || "Unknown error");
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (typeof window !== "undefined") {
        setHost(window.location.host);
        setNowMs(Date.now());
      }
      try {
        const res = await fetch("/api/link-shortener");
        if (!res.ok) throw new Error("Failed to fetch links");
        const data = (await res.json()) as { links?: LinkItem[] };
        if (!active) return;
        setLinks(data.links || []);
        setError(null);
      } catch (err) {
        if (!active) return;
        const e = err as Error | undefined;
        setError(e?.message || "Unknown error");
      } finally {
        if (active) setFetching(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  // Near-real-time traffic hit polling while tab is visible and modal is closed
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible" && !isModalOpen) {
        void fetchLinks();
      }
    }, 5000);
    const onVisibility = () => {
      if (document.visibilityState === "visible" && !isModalOpen) {
        void fetchLinks();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fetchLinks, isModalOpen]);

  const metrics = useMemo(() => {
    const totalHits = links.reduce((sum, item) => sum + (item.clicks || 0), 0);
    const timedCount = links.filter((item) => Boolean(item.expires_at)).length;
    const topGate = links.reduce<LinkItem | null>(
      (best, item) => (!best || item.clicks > best.clicks ? item : best),
      null
    );
    return {
      activeRelays: links.length,
      totalHits,
      timedCount,
      topGate,
    };
  }, [links]);

  const maxClicks = useMemo(
    () => Math.max(1, ...links.map((item) => item.clicks || 0)),
    [links]
  );

  const visibleLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = links.filter((item) => {
      const state = getLinkState(item, nowMs);
      if (filterMode === "active" && state === "expired") return false;
      if (filterMode === "timed" && state !== "timed") return false;
      if (filterMode === "expired" && state !== "expired") return false;
      if (!q) return true;
      return (
        item.slug.toLowerCase().includes(q) ||
        item.target_url.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "clicks") return (b.clicks || 0) - (a.clicks || 0);
      if (sortMode === "slug") return a.slug.localeCompare(b.slug);
      return Date.parse(b.created_at || "") - Date.parse(a.created_at || "");
    });
  }, [links, search, filterMode, sortMode, nowMs]);

  function openModal() {
    setEditingId(null);
    setUrlError(null);
    setFormError(null);
    setUrl("");
    setAlias("");
    setExpiryPreset("never");
    setCustomExpiry("");
    setIsModalOpen(true);
  }

  function openEditModal(item: LinkItem) {
    setEditingId(item.id);
    setUrlError(null);
    setFormError(null);
    setUrl(item.target_url);
    setAlias(item.slug);
    if (item.expires_at) {
      setExpiryPreset("custom");
      setCustomExpiry(toDatetimeLocalFromIso(item.expires_at));
    } else {
      setExpiryPreset("never");
      setCustomExpiry("");
    }
    setIsModalOpen(true);
  }

  function resolveExpiry(): string | null {
    if (expiryPreset === "24h") return toDatetimeLocalValue(24);
    if (expiryPreset === "7d") return toDatetimeLocalValue(24 * 7);
    if (expiryPreset === "30d") return toDatetimeLocalValue(24 * 30);
    if (expiryPreset === "custom") return customExpiry || null;
    return null;
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setUrlError(null);
    setFormError(null);
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setUrlError("Please enter a destination URL.");
      return;
    }
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setUrlError("Please enter a valid URL starting with http:// or https://.");
        return;
      }
    } catch {
      setUrlError("Please enter a valid URL starting with http:// or https://.");
      return;
    }

    if (editingId !== null && !alias.trim()) {
      setFormError("Slug cannot be empty when editing.");
      return;
    }

    setSaving(true);
    try {
      const isEditing = editingId !== null;
      const res = await fetch("/api/link-shortener", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                id: editingId,
                target_url: trimmedUrl,
                slug: alias.trim(),
                expires_at: resolveExpiry(),
              }
            : {
                target_url: trimmedUrl,
                slug: alias.trim() || undefined,
                expires_at: resolveExpiry(),
              }
        ),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(body?.error || (isEditing ? "Failed to update link" : "Failed to create link"));
        return;
      }

      setIsModalOpen(false);
      setEditingId(null);
      await fetchLinks();
    } catch (err) {
      const e = err as Error | undefined;
      setFormError(e?.message || "Network error while saving link");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy(item: LinkItem) {
    const shortUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/${item.slug}`
        : `/${item.slug}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    } catch {
      setError("Could not copy link to clipboard.");
    }
  }

  const [pendingDelete, setPendingDelete] = useState<LinkItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  function handleDelete(item: LinkItem) {
    setPendingDelete(item);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/link-shortener", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pendingDelete.id }),
      });
      if (!res.ok) {
        setError("Failed to delete link.");
        return;
      }
      setPendingDelete(null);
      await fetchLinks();
    } catch {
      setError("Network error while deleting link.");
    } finally {
      setDeleting(false);
    }
  }

  const previewSlug = alias.trim() || "<auto-slug>";
  const previewDest = url.trim() || "https://accessdlsu.com/...";

  return (
    <div className={s.wrapper}>
      {/* Telemetry Strip */}
      <section className={s.telemetry} aria-label="Relay telemetry">
        <div className={s.kpi} style={{ ["--accent" as string]: "#38e8ff" }}>
          <span className={s.kpiLabel}>Active Relays</span>
          <span className={s.kpiValue}>{metrics.activeRelays}</span>
          <span className={s.kpiSub}>Short slugs online</span>
        </div>
        <div className={s.kpi} style={{ ["--accent" as string]: "#5ee87a" }}>
          <span className={s.kpiLabel}>Total Hits</span>
          <span className={s.kpiValue}>{metrics.totalHits.toLocaleString()}</span>
          <span className={s.kpiSub}>Across all active links</span>
        </div>
        <div className={s.kpi} style={{ ["--accent" as string]: "#ffbe3b" }}>
          <span className={s.kpiLabel}>Timed Gates</span>
          <span className={s.kpiValue}>{metrics.timedCount}</span>
          <span className={s.kpiSub}>With expiration timers</span>
        </div>
        <div className={s.kpi} style={{ ["--accent" as string]: "#9f8cff" }}>
          <span className={s.kpiLabel}>Top Gate</span>
          <span className={s.kpiValue}>
            {metrics.topGate ? `/${metrics.topGate.slug}` : "—"}
          </span>
          <span className={s.kpiSub}>
            {metrics.topGate ? `${metrics.topGate.clicks} hits` : "No traffic yet"}
          </span>
        </div>
      </section>

      {/* Control Deck */}
      <div className={s.deck}>
        <div className={s.deckLeft}>
          <div className={s.searchSocket}>
            <Search size={15} color="#79f2ff" aria-hidden />
            <input
              type="search"
              placeholder="Search slug or destination..."
              aria-label="Search short links"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={s.filterTabs} role="tablist" aria-label="Filter links">
            {(["all", "active", "timed", "expired"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={filterMode === mode}
                data-active={filterMode === mode}
                className={s.filterTab}
                onClick={() => setFilterMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className={s.deckRight}>
          <RelaySortSwitch value={sortMode} onChange={setSortMode} />

          <button
            type="button"
            onClick={openModal}
            className={`${s.key} ${s.primary}`}
          >
            <Plus aria-hidden />
            <span>New Relay</span>
          </button>
        </div>
      </div>

      {error && (
        <p className={s.alert} role="alert">
          {error}
        </p>
      )}

      {/* Switchboard Table */}
      <section className={s.panel} aria-label="Short link switchboard">
        <div className={s.panelHead}>
          <h2>Active Switchboard</h2>
          <span className={s.countBadge}>
            {visibleLinks.length} / {links.length} ROUTES
          </span>
        </div>

        {fetching ? (
          <div className={s.vault} role="status">
            <h3>Scanning relays...</h3>
          </div>
        ) : visibleLinks.length === 0 ? (
          <div className={s.vault}>
            <h3>{links.length === 0 ? "No warp relays yet" : "No matching routes"}</h3>
            <p>
              {links.length === 0
                ? "Forge a short link to route ACCESS resources and events through a clean slug."
                : "Try clearing your search filter or switching tabs."}
            </p>
          </div>
        ) : (
          <div className={s.rows}>
            {visibleLinks.map((item) => {
              const state = getLinkState(item, nowMs);
              const pct = Math.round(((item.clicks || 0) / maxClicks) * 100);
              const displaySlug = host ? `${host}/${item.slug}` : `/${item.slug}`;

              return (
                <article key={item.id} className={s.row}>
                  <div className={s.rowMain}>
                    <div className={s.slugLine}>
                      <span className={s.led} data-state={state} aria-hidden />
                      <p className={s.slugText}>{displaySlug}</p>
                      <span className={s.statePill} data-state={state}>
                        {state}
                      </span>
                    </div>
                    <p className={s.target} title={item.target_url}>
                      → {item.target_url}
                    </p>
                    <div className={s.metaLine}>
                      {(item.created_by_name || item.created_by) && (
                        <span>By {item.created_by_name || item.created_by}</span>
                      )}
                      {item.expires_at && (
                        <span>
                          Expires {new Date(item.expires_at).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={s.meterCell}>
                    <div className={s.meterHead}>
                      <span>Traffic</span>
                      <span>{item.clicks} hits</span>
                    </div>
                    <div className={s.meterTrack} aria-hidden>
                      <div className={s.meterFill} style={{ width: `${Math.max(item.clicks > 0 ? 6 : 0, pct)}%` }} />
                    </div>
                  </div>

                  <div className={s.rowActions}>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className={`${s.key} ${s.keySm} ${s.outline}`}
                    >
                      {copiedId === item.id ? <Check aria-hidden /> : <Copy aria-hidden />}
                      <span>{copiedId === item.id ? "Copied" : "Copy"}</span>
                    </button>
                    <a
                      href={item.target_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${s.key} ${s.keySm} ${s.outline}`}
                      aria-label={`Open ${item.slug} destination`}
                    >
                      <ExternalLink aria-hidden />
                    </a>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className={`${s.key} ${s.keySm} ${s.secondary}`}
                    >
                      <Pencil aria-hidden />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className={`${s.key} ${s.keySm} ${s.destructive}`}
                    >
                      <Trash2 aria-hidden />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Warp Gate Forge Modal */}
      {isModalOpen && (
        <div
          className={s.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="warp-forge-title"
        >
          <div
            className={s.backdrop}
            onClick={() => setIsModalOpen(false)}
            aria-hidden
          />
          <div className={s.dialog}>
            <div className={s.dialogHead}>
              <div className={s.dialogTitleWrap}>
                <span className={s.dialogKicker}>
                  {editingId !== null ? "Relay Forge · Update Route" : "Relay Forge · New Route"}
                </span>
                <h3 id="warp-forge-title">
                  {editingId !== null ? "Edit Short Link" : "Create Short Link"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={s.closeBtn}
                aria-label="Close modal"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <div className={s.previewBox}>
              <span className={s.previewLabel}>Live Route Preview</span>
              <div className={s.previewRoute}>
                <span className={s.previewSlug}>
                  {host ? `${host}/${previewSlug}` : `/${previewSlug}`}
                </span>
                <span aria-hidden>→</span>
                <span>{previewDest}</span>
              </div>
            </div>

            <form onSubmit={handleCreate} noValidate className={s.form}>
              <div className={s.field} data-error={Boolean(urlError)}>
                <div className={s.fieldLabelRow}>
                  <label htmlFor="link-destination">Destination URL *</label>
                  <span className={s.fieldHint}>https:// required</span>
                </div>
                <div className={s.socket}>
                  <span className={s.tag} aria-hidden>URL</span>
                  <input
                    id="link-destination"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      if (urlError) setUrlError(null);
                    }}
                    type="url"
                    aria-invalid={Boolean(urlError)}
                    aria-describedby={urlError ? "link-destination-error" : undefined}
                    placeholder="https://drive.google.com/..."
                  />
                </div>
                {urlError && (
                  <p id="link-destination-error" className={s.alert} role="alert">
                    {urlError}
                  </p>
                )}
              </div>

              <div className={s.field}>
                <div className={s.fieldLabelRow}>
                  <label htmlFor="link-alias">Custom Slug</label>
                  <span className={s.fieldHint}>Optional</span>
                </div>
                <div className={s.socket}>
                  <span className={s.tag} aria-hidden>SLUG</span>
                  <input
                    id="link-alias"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    type="text"
                    placeholder="e.g. ga-2027"
                  />
                  <button
                    type="button"
                    className={s.rollBtn}
                    onClick={() => setAlias(makeRandomSlug())}
                  >
                    <Dices size={12} aria-hidden />
                    Roll
                  </button>
                </div>
              </div>

              <div className={s.field}>
                <div className={s.fieldLabelRow}>
                  <label htmlFor="link-expires">Expiration Gate</label>
                  <span className={s.fieldHint}>Optional auto-cutoff</span>
                </div>
                <div className={s.presetRow}>
                  {(
                    [
                      ["never", "Never"],
                      ["24h", "24h"],
                      ["7d", "7d"],
                      ["30d", "30d"],
                      ["custom", "Custom"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      data-active={expiryPreset === key}
                      className={s.presetChip}
                      onClick={() => setExpiryPreset(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {expiryPreset === "custom" && (
                  <div className={s.socket}>
                    <span className={s.tag} aria-hidden>EXP</span>
                    <input
                      id="link-expires"
                      value={customExpiry}
                      onChange={(e) => setCustomExpiry(e.target.value)}
                      type="datetime-local"
                    />
                  </div>
                )}
              </div>

              {formError && (
                <p className={s.alert} role="alert">
                  {formError}
                </p>
              )}

              <div className={s.formActions}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`${s.key} ${s.secondary}`}
                >
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`${s.key} ${s.primary}`}
                >
                  <Rocket aria-hidden />
                  <span>
                    {saving
                      ? editingId !== null
                        ? "Saving…"
                        : "Deploying…"
                      : editingId !== null
                        ? "Save Changes"
                        : "Deploy Relay"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Short Link"
        message={
          pendingDelete
            ? `Delete short link /${pendingDelete.slug}? Existing shared links will stop working.`
            : ""
        }
        confirmLabel="Delete Link"
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
