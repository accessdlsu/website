"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { memberEditions, officerEdition } from "@/lib/cardEditions";
import { blankProfile, profileFields, profileFlags, type Profile } from "@/lib/alumni";
import { X } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import s from "./DirectoryCms.module.css";

type DirectoryTab = "members" | "officers" | "alumni";

interface MemberRow {
  card_edition: string | null;
  id: number;
  name: string;
  email: string;
  id_number: string | null;
  batch: string | null;
  committee: string | null;
  status: "active" | "inactive" | "pending";
  notes: string | null;
  academic_year: string;
  archived: number;
}

interface OfficerRow {
  publish_card: number;
  id: number;
  name: string;
  email: string;
  position: string;
  academic_year: string;
  archived: number;
}

interface AlumniRow {
  id: number;
  name: string;
  email: string | null;
  batch: string | null;
  company: string | null;
  role: string | null;
  linkedin_url: string | null;
  bio: string | null;
  featured: number;
  profile: string;
}

type AnyRow = MemberRow | OfficerRow | AlumniRow;

interface FormState {
  card_edition: string;
  publish_card: boolean;
  name: string;
  email: string;
  position: string;
  id_number: string;
  batch: string;
  committee: string;
  status: "active" | "inactive" | "pending";
  notes: string;
  academic_year: string;
  company: string;
  role: string;
  linkedin_url: string;
  bio: string;
  featured: boolean;
  profile: Profile;
}

const EMPTY_FORM: FormState = {
  card_edition: "",
  publish_card: false,
  name: "",
  email: "",
  position: "",
  id_number: "",
  batch: "",
  committee: "",
  status: "active",
  notes: "",
  academic_year: "",
  company: "",
  role: "",
  linkedin_url: "",
  bio: "",
  featured: false,
  profile: blankProfile,
};

type OfficerTier = "president" | "evp" | "committee" | "other";

const EVP_BRANCHES = ["Internals", "Externals", "Operations"] as const;

const COMMITTEES = [
  "Academics",
  "HR",
  "Promotions",
  "Logistics",
  "Documentation",
  "Finance",
  "Affiliations",
  "Events",
  "Alliances",
] as const;

const COMMITTEE_RANKS = [
  "Vice President",
  "Assistant Vice President",
  "Junior Officer",
  "Committee Officer",
] as const;

function composeOfficerPosition(
  tier: OfficerTier,
  evpBranch: string,
  committeeRank: string,
  committeeName: string,
  customPosition: string
): string {
  if (tier === "president") return "President";
  if (tier === "evp") return `Executive Vice President for ${evpBranch}`;
  if (tier === "committee") return `${committeeRank} for ${committeeName}`;
  return customPosition.trim();
}

function parseOfficerPosition(position: string): {
  tier: OfficerTier;
  evpBranch: string;
  committeeRank: string;
  committeeName: string;
  customPosition: string;
} {
  const trimmed = position.trim();
  if (trimmed.toLowerCase() === "president") {
    return {
      tier: "president",
      evpBranch: EVP_BRANCHES[0],
      committeeRank: COMMITTEE_RANKS[0],
      committeeName: COMMITTEES[0],
      customPosition: "",
    };
  }
  const evpMatch = EVP_BRANCHES.find(
    (b) => trimmed.toLowerCase() === `executive vice president for ${b.toLowerCase()}`
  );
  if (evpMatch) {
    return {
      tier: "evp",
      evpBranch: evpMatch,
      committeeRank: COMMITTEE_RANKS[0],
      committeeName: COMMITTEES[0],
      customPosition: "",
    };
  }
  for (const rank of COMMITTEE_RANKS) {
    for (const comm of COMMITTEES) {
      if (trimmed.toLowerCase() === `${rank.toLowerCase()} for ${comm.toLowerCase()}`) {
        return {
          tier: "committee",
          evpBranch: EVP_BRANCHES[0],
          committeeRank: rank,
          committeeName: comm,
          customPosition: "",
        };
      }
    }
  }
  return {
    tier: "other",
    evpBranch: EVP_BRANCHES[0],
    committeeRank: COMMITTEE_RANKS[0],
    committeeName: COMMITTEES[0],
    customPosition: trimmed,
  };
}

function csvEscape(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DirectoryCmsClient({
  currentOfficerEmail,
  initialCounts,
}: {
  currentOfficerEmail: string;
  initialCounts: Record<DirectoryTab, number>;
}) {
  const [tab, setTab] = useState<DirectoryTab>("members");
  const [rows, setRows] = useState<AnyRow[]>([]);
  const [counts, setCounts] = useState<Record<DirectoryTab, number>>(initialCounts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [currentAy, setCurrentAy] = useState<string>("");
  const [ayFilter, setAyFilter] = useState<string>("active");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AnyRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [roleTier, setRoleTier] = useState<OfficerTier>("president");
  const [evpBranch, setEvpBranch] = useState<string>(EVP_BRANCHES[0]);
  const [committeeRank, setCommitteeRank] = useState<string>(COMMITTEE_RANKS[0]);
  const [committeeName, setCommitteeName] = useState<string>(COMMITTEES[0]);

  function applyOfficerRole(
    nextTier: OfficerTier,
    nextBranch: string,
    nextRank: string,
    nextCommittee: string,
    nextCustom = form.position
  ) {
    setRoleTier(nextTier);
    setEvpBranch(nextBranch);
    setCommitteeRank(nextRank);
    setCommitteeName(nextCommittee);
    setForm((prev) => ({
      ...prev,
      position: composeOfficerPosition(
        nextTier,
        nextBranch,
        nextRank,
        nextCommittee,
        nextTier === "other" ? nextCustom : ""
      ),
    }));
  }

  const loadTab = useCallback(async (targetTab: DirectoryTab) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/officers/directory?tab=${targetTab}`);
      const data = (await res.json()) as {
        rows?: AnyRow[];
        currentAy?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? `Failed to load ${targetTab}`);
        return;
      }
      const nextRows = data.rows ?? [];
      if (data.currentAy) setCurrentAy(data.currentAy);
      setRows(nextRows);
      setCounts((prev) => ({
        ...prev,
        [targetTab]:
          targetTab === "alumni"
            ? nextRows.length
            : nextRows.filter((r) => !(r as MemberRow | OfficerRow).archived).length,
      }));
      setError(null);
    } catch {
      setError(`Network error while loading ${targetTab}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/officers/directory?tab=${tab}`);
        const data = (await res.json()) as {
          rows?: AnyRow[];
          currentAy?: string;
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? `Failed to load ${tab}`);
          return;
        }
        const nextRows = data.rows ?? [];
        if (data.currentAy) setCurrentAy(data.currentAy);
        setRows(nextRows);
        setCounts((prev) => ({
          ...prev,
          [tab]:
            tab === "alumni"
              ? nextRows.length
              : nextRows.filter((r) => !(r as MemberRow | OfficerRow).archived).length,
        }));
        setError(null);
      } catch {
        if (active) setError(`Network error while loading ${tab}`);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [tab]);

  function switchTab(next: DirectoryTab) {
    if (next === tab) return;
    setLoading(true);
    setRows([]);
    setSearch("");
    setAyFilter("active");
    setError(null);
    setTab(next);
  }

  const archivedAys = useMemo(() => {
    if (tab === "alumni") return [];
    const set = new Set<string>();
    for (const row of rows) {
      const r = row as MemberRow | OfficerRow;
      if (r.archived && r.academic_year) set.add(r.academic_year);
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [rows, tab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (tab !== "alumni") {
        const r = row as MemberRow | OfficerRow;
        if (ayFilter === "active" && r.archived) return false;
        if (ayFilter !== "active" && ayFilter !== "all" && r.academic_year !== ayFilter) {
          return false;
        }
      }
      if (!q) return true;
      return JSON.stringify(row).toLowerCase().includes(q);
    });
  }, [rows, search, tab, ayFilter]);

  function openCreate() {
    setEditingId(null);
    setForm(
      tab === "officers"
        ? { ...EMPTY_FORM, position: "President", academic_year: currentAy }
        : { ...EMPTY_FORM, academic_year: currentAy }
    );
    setRoleTier("president");
    setEvpBranch(EVP_BRANCHES[0]);
    setCommitteeRank(COMMITTEE_RANKS[0]);
    setCommitteeName(COMMITTEES[0]);
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEdit(row: AnyRow) {
    setEditingId(row.id);
    setFormError(null);
    setFieldErrors({});
    if (tab === "officers") {
      const o = row as OfficerRow;
      const parsed = parseOfficerPosition(o.position);
      setRoleTier(parsed.tier);
      setEvpBranch(parsed.evpBranch);
      setCommitteeRank(parsed.committeeRank);
      setCommitteeName(parsed.committeeName);
      setForm({
        ...EMPTY_FORM,
        publish_card: !!o.publish_card,
        name: o.name,
        email: o.email,
        position: o.position,
        academic_year: o.academic_year || currentAy,
      });
    } else if (tab === "alumni") {
      const a = row as AlumniRow;
      setForm({
        ...EMPTY_FORM,
        name: a.name,
        email: a.email ?? "",
        batch: a.batch ?? "",
        company: a.company ?? "",
        role: a.role ?? "",
        linkedin_url: a.linkedin_url ?? "",
        bio: a.bio ?? "",
        featured: Boolean(a.featured),
        profile: { ...blankProfile, ...JSON.parse(a.profile || "{}") },
      });
    } else {
      const m = row as MemberRow;
      setForm({
        ...EMPTY_FORM,
        card_edition: m.card_edition ?? "",
        name: m.name,
        email: m.email,
        id_number: m.id_number ?? "",
        batch: m.batch ?? "",
        committee: m.committee ?? "",
        status: m.status,
        notes: m.notes ?? "",
        academic_year: m.academic_year || currentAy,
      });
    }
    setModalOpen(true);
  }

  function validateForm(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) {
      errs.name = "Full name is required.";
    }
    if (tab !== "alumni" && !form.email.trim()) {
      errs.email = "Email address is required.";
    } else if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (tab === "officers" && !form.position.trim()) {
      errs.position = "Officer position is required.";
    }
    if (tab === "alumni" && form.linkedin_url.trim()) {
      try {
        new URL(form.linkedin_url.trim());
      } catch {
        errs.linkedin_url = "Enter a valid URL starting with https://.";
      }
    }
    return errs;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    setFormError(null);

    try {
      const endpoint = editingId
        ? `/api/officers/directory/${editingId}?tab=${tab}`
        : "/api/officers/directory";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tab }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ?? "Failed to save record");
        return;
      }
      setModalOpen(false);
      await loadTab(tab);
    } catch {
      setFormError("Network error while saving record");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/officers/directory/${pendingDelete.id}?tab=${tab}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Failed to delete record");
        return;
      }
      setPendingDelete(null);
      await loadTab(tab);
    } catch {
      setError("Network error while deleting record");
    } finally {
      setDeleting(false);
    }
  }

  function exportCsv() {
    if (filtered.length === 0) return;
    const keys =
      tab === "officers"
        ? ["id", "name", "email", "position", "academic_year", "archived"]
        : tab === "alumni"
          ? ["id", "name", "email", "batch", "company", "role", "linkedin_url", "featured"]
          : ["id", "name", "email", "id_number", "batch", "status", "academic_year", "archived"];

    const lines = [
      keys.join(","),
      ...filtered.map((row) =>
        keys.map((k) => csvEscape((row as unknown as Record<string, unknown>)[k])).join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `access-${tab}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const labelSingular = tab === "officers" ? "Officer" : tab === "alumni" ? "Alumni" : "Member";

  return (
    <>
      <div className={s.wingBar} role="tablist" aria-label="Guild Hall wings">
        <button
          type="button"
          role="tab"
          data-wing="members"
          aria-selected={tab === "members"}
          data-active={tab === "members"}
          className={s.wingTab}
          onClick={() => switchTab("members")}
        >
          <span className={s.wingMeta}>
            <span className={s.wingName}>Members</span>
            <span className={s.wingDesc}>Active CpE guild roster</span>
          </span>
          <span className={s.wingBadge}>{counts.members}</span>
        </button>

        <button
          type="button"
          role="tab"
          data-wing="officers"
          aria-selected={tab === "officers"}
          data-active={tab === "officers"}
          className={s.wingTab}
          onClick={() => switchTab("officers")}
        >
          <span className={s.wingMeta}>
            <span className={s.wingName}>Officers</span>
            <span className={s.wingDesc}>Executive board access</span>
          </span>
          <span className={s.wingBadge}>{counts.officers}</span>
        </button>

        <button
          type="button"
          role="tab"
          data-wing="alumni"
          aria-selected={tab === "alumni"}
          data-active={tab === "alumni"}
          className={s.wingTab}
          onClick={() => switchTab("alumni")}
        >
          <span className={s.wingMeta}>
            <span className={s.wingName}>Alumni</span>
            <span className={s.wingDesc}>Graduate legends network</span>
          </span>
          <span className={s.wingBadge}>{counts.alumni}</span>
        </button>
      </div>

      {tab !== "alumni" && (
        <div className={s.ayBar} role="tablist" aria-label="Academic Year filter">
          <button
            type="button"
            role="tab"
            aria-selected={ayFilter === "active"}
            data-active={ayFilter === "active"}
            className={s.ayChip}
            onClick={() => setAyFilter("active")}
          >
            Active {currentAy ? `(AY ${currentAy})` : ""}
          </button>
          {archivedAys.map((ay) => (
            <button
              key={ay}
              type="button"
              role="tab"
              aria-selected={ayFilter === ay}
              data-active={ayFilter === ay}
              className={s.ayChip}
              onClick={() => setAyFilter(ay)}
            >
              Archive · AY {ay}
            </button>
          ))}
          <button
            type="button"
            role="tab"
            aria-selected={ayFilter === "all"}
            data-active={ayFilter === "all"}
            className={s.ayChip}
            onClick={() => setAyFilter("all")}
          >
            All AYs
          </button>
        </div>
      )}

      <div className={s.deck}>
        <div className={s.searchWrap}>
          <input
            type="search"
            className={s.searchInput}
            placeholder={`Search ${tab} roster...`}
            aria-label={`Search ${tab}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className={s.deckActions}>
          <button
            type="button"
            className={`${s.key} ${s.secondary}`}
            onClick={exportCsv}
            disabled={filtered.length === 0}
          >
            Export CSV
          </button>
          <button type="button" className={`${s.key} ${s.primary}`} onClick={openCreate}>
            + Add {labelSingular}
          </button>
        </div>
      </div>

      {error && (
        <div className={s.errorBanner} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className={s.empty} role="status">
          <h3>Summoning {tab} roster...</h3>
        </div>
      ) : filtered.length === 0 ? (
        <div className={s.empty}>
          <h3>No {tab} records found</h3>
          {search.trim() ? (
            <button type="button" className={s.key} onClick={() => setSearch("")}>Clear search</button>
          ) : (
            <p>Use &quot;Add {labelSingular}&quot; to enlist the first entry in this wing.</p>
          )}
        </div>
      ) : (
        <div className={s.rosterGrid}>
          {filtered.map((row) => {
            const isRoot =
              tab === "officers" &&
              (row as OfficerRow).email.toLowerCase() === "access@dlsu.edu.ph";
            const isSelf =
              tab === "officers" &&
              (row as OfficerRow).email.toLowerCase() === currentOfficerEmail.toLowerCase();
            const lockDelete = isRoot || isSelf;

            return (
              <article key={row.id} className={s.rosterCard} data-wing={tab}>
                <div className={s.cardHead}>
                  <div className={s.avatarBox} aria-hidden="true">
                    {getInitials(row.name)}
                  </div>
                  <div className={s.cardIdentity}>
                    <h2 className={s.cardName}>{row.name}</h2>
                    {tab === "officers" && (
                      <p className={s.cardSub}>{(row as OfficerRow).email}</p>
                    )}
                    {tab === "members" && (
                      <p className={s.cardSub}>{(row as MemberRow).email}</p>
                    )}
                    {tab === "alumni" && (
                      <p className={s.cardSub}>
                        {(row as AlumniRow).role || "Alumnus"}
                        {(row as AlumniRow).company ? ` · ${(row as AlumniRow).company}` : ""}
                      </p>
                    )}
                  </div>
                  {tab === "members" && (
                    <span
                      className={s.statusBadge}
                      data-status={
                        (row as MemberRow).archived ? "inactive" : (row as MemberRow).status
                      }
                    >
                      {(row as MemberRow).archived ? "Archived" : (row as MemberRow).status}
                    </span>
                  )}
                  {tab === "officers" && (
                    <span
                      className={s.statusBadge}
                      data-status={(row as OfficerRow).archived ? "inactive" : "officer"}
                    >
                      {(row as OfficerRow).archived
                        ? "Archived"
                        : isRoot
                          ? "Root"
                          : isSelf
                            ? "You"
                            : "Board"}
                    </span>
                  )}
                  {tab === "alumni" && Boolean((row as AlumniRow).featured) && (
                    <span className={s.statusBadge} data-status="featured">
                      Published
                    </span>
                  )}
                </div>

                {tab === "officers" && (
                  <div className={s.statRows}>
                    <div className={s.statCell}>
                      <span className={s.statCellLabel}>Position</span>
                      <span className={s.statCellValue}>{(row as OfficerRow).position}</span>
                    </div>
                    <div className={s.statCell}>
                      <span className={s.statCellLabel}>Academic Year</span>
                      <span className={s.statCellValue}>
                        {(row as OfficerRow).academic_year || currentAy || "—"}
                      </span>
                    </div>
                  </div>
                )}

                {tab === "members" && (
                  <div className={s.statRows}>
                    <div className={s.statCell}>
                      <span className={s.statCellLabel}>ID #</span>
                      <span className={s.statCellValue}>{(row as MemberRow).id_number || "—"}</span>
                    </div>
                    <div className={s.statCell}>
                      <span className={s.statCellLabel}>Batch</span>
                      <span className={s.statCellValue}>{(row as MemberRow).batch || "—"}</span>
                    </div>
                    <div className={s.statCell} style={{ gridColumn: "1 / -1" }}>
                      <span className={s.statCellLabel}>Academic Year</span>
                      <span className={s.statCellValue}>
                        {(row as MemberRow).academic_year || currentAy || "—"}
                      </span>
                    </div>
                  </div>
                )}

                {tab === "alumni" && (
                  <div className={s.statRows}>
                    <div className={s.statCell}>
                      <span className={s.statCellLabel}>Batch</span>
                      <span className={s.statCellValue}>{(row as AlumniRow).batch || "—"}</span>
                    </div>
                    <div className={s.statCell}>
                      <span className={s.statCellLabel}>Company</span>
                      <span className={s.statCellValue}>{(row as AlumniRow).company || "—"}</span>
                    </div>
                  </div>
                )}

                {tab === "members" && (row as MemberRow).notes && (
                  <p className={s.cardNotes}>{(row as MemberRow).notes}</p>
                )}

                {tab === "alumni" && (row as AlumniRow).bio && (
                  <p className={s.cardNotes}>{(row as AlumniRow).bio}</p>
                )}

                {tab === "alumni" && (row as AlumniRow).linkedin_url && (
                  <div style={{ paddingLeft: 6 }}>
                    <a
                      href={(row as AlumniRow).linkedin_url ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={s.cardLink}
                    >
                      LinkedIn Profile ↗
                    </a>
                  </div>
                )}

                <div className={s.cardFooter}>
                  <button
                    type="button"
                    className={`${s.key} ${s.secondary} ${s.cardKey}`}
                    onClick={() => openEdit(row)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={`${s.key} ${s.destructive} ${s.cardKey}`}
                    disabled={lockDelete}
                    title={
                      isRoot
                        ? "Root access@dlsu.edu.ph account cannot be removed"
                        : isSelf
                          ? "Cannot delete your own officer account"
                          : undefined
                    }
                    onClick={() => setPendingDelete(row)}
                  >
                    {isRoot ? "Root" : isSelf ? "Locked" : "Delete"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div
          className={s.backdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dir-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className={s.modal} data-wing={tab}>
            <div className={s.modalHeader}>
              <div className={s.dialogTitleWrap}>
                <span className={s.dialogKicker}>
                  Guild Registry · {tab === "officers" ? "Board Wing" : tab === "alumni" ? "Alumni Wing" : "Member Wing"}
                </span>
                <h3 id="dir-modal-title">
                  {editingId ? `Edit ${labelSingular}` : `Add ${labelSingular}`}
                </h3>
              </div>
              <button
                type="button"
                className={s.closeBtn}
                aria-label="Close dialog"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className={s.previewCard} data-wing={tab} aria-label="Live guild badge preview">
              <div className={s.previewAvatar} aria-hidden="true">
                {getInitials(form.name || labelSingular)}
              </div>
              <div className={s.previewMeta}>
                <span className={s.previewKicker}>Live Guild Badge</span>
                <span className={s.previewName}>{form.name.trim() || `New ${labelSingular}`}</span>
                <span className={s.previewSub}>
                  {tab === "officers"
                    ? form.position.trim() || form.email.trim() || "Board Position"
                    : tab === "alumni"
                      ? [form.role.trim(), form.company.trim()].filter(Boolean).join(" · ") ||
                        form.email.trim() ||
                        "Alumni Profile"
                      : form.email.trim() || "name@dlsu.edu.ph"}
                </span>
              </div>
              {tab === "members" && (
                <span className={s.statusBadge} data-status={form.status}>
                  {form.status}
                </span>
              )}
              {tab === "officers" && (
                <span className={s.statusBadge} data-status="officer">
                  Board
                </span>
              )}
              {tab === "alumni" && form.featured && (
                <span className={s.statusBadge} data-status="featured">
                  Published
                </span>
              )}
            </div>

            {formError && (
              <div className={s.errorBanner} role="alert">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className={s.formGrid}>
                <div className={s.field} data-error={Boolean(fieldErrors.name)}>
                  <label htmlFor="dir-name" className={s.fieldLabel}>
                    Full Name *
                  </label>
                  <div className={s.socket}>
                    <span className={s.tag}>NAME</span>
                    <input
                      id="dir-name"
                      placeholder="Juan Dela Cruz"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  {fieldErrors.name && <span className={s.fieldError}>{fieldErrors.name}</span>}
                </div>

                <div className={s.field} data-error={Boolean(fieldErrors.email)}>
                  <label htmlFor="dir-email" className={s.fieldLabel}>
                    Email {tab === "alumni" ? "" : "*"}
                  </label>
                  <div className={s.socket}>
                    <span className={s.tag}>MAIL</span>
                    <input
                      id="dir-email"
                      type="email"
                      readOnly={
                        tab === "officers" &&
                        editingId !== null &&
                        form.email.trim().toLowerCase() === "access@dlsu.edu.ph"
                      }
                      placeholder={tab === "officers" ? "name@dlsu.edu.ph" : "email@example.com"}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  {fieldErrors.email && <span className={s.fieldError}>{fieldErrors.email}</span>}
                </div>

                {tab !== "alumni" && (
                  <div className={`${s.field} ${s.fullSpan}`}>
                    <label htmlFor="dir-ay" className={s.fieldLabel}>
                      Academic Year (Auto-archives when AY ends)
                    </label>
                    <div className={s.socket}>
                      <span className={s.tag}>AY</span>
                      <input
                        id="dir-ay"
                        placeholder={currentAy || "2026-2027"}
                        value={form.academic_year}
                        onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {tab === "officers" && (
                  <div
                    className={`${s.field} ${s.fullSpan}`}
                    data-error={Boolean(fieldErrors.position)}
                  >
                    <span className={s.fieldLabel}>Role Tier *</span>
                    <div className={s.roleChipRow} role="radiogroup" aria-label="Officer role tier">
                      {(
                        [
                          { id: "president", label: "President" },
                          { id: "evp", label: "EVP" },
                          { id: "committee", label: "Committee" },
                          { id: "other", label: "Other" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={roleTier === opt.id}
                          data-active={roleTier === opt.id}
                          className={s.roleChip}
                          onClick={() =>
                            applyOfficerRole(
                              opt.id,
                              evpBranch,
                              committeeRank,
                              committeeName,
                              opt.id === "other" ? form.position : ""
                            )
                          }
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {roleTier === "evp" && (
                      <>
                        <span className={s.fieldLabel}>Executive Branch *</span>
                        <div className={s.roleChipRow} role="radiogroup" aria-label="EVP branch">
                          {EVP_BRANCHES.map((branch) => (
                            <button
                              key={branch}
                              type="button"
                              role="radio"
                              aria-checked={evpBranch === branch}
                              data-active={evpBranch === branch}
                              className={s.roleChip}
                              onClick={() =>
                                applyOfficerRole("evp", branch, committeeRank, committeeName)
                              }
                            >
                              {branch}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {roleTier === "committee" && (
                      <>
                        <span className={s.fieldLabel}>Committee *</span>
                        <div className={s.roleChipRow} role="radiogroup" aria-label="Committee">
                          {COMMITTEES.map((comm) => (
                            <button
                              key={comm}
                              type="button"
                              role="radio"
                              aria-checked={committeeName === comm}
                              data-active={committeeName === comm}
                              className={s.roleChip}
                              onClick={() =>
                                applyOfficerRole("committee", evpBranch, committeeRank, comm)
                              }
                            >
                              {comm}
                            </button>
                          ))}
                        </div>

                        <span className={s.fieldLabel}>Committee Position *</span>
                        <div className={s.roleChipRow} role="radiogroup" aria-label="Committee position">
                          {COMMITTEE_RANKS.map((rank) => (
                            <button
                              key={rank}
                              type="button"
                              role="radio"
                              aria-checked={committeeRank === rank}
                              data-active={committeeRank === rank}
                              className={s.roleChip}
                              onClick={() =>
                                applyOfficerRole("committee", evpBranch, rank, committeeName)
                              }
                            >
                              {rank}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {roleTier === "other" && (
                      <div className={s.socket}>
                        <span className={s.tag}>ROLE</span>
                        <input
                          id="dir-position"
                          placeholder="e.g. Organization Email, Adviser..."
                          value={form.position}
                          onChange={(e) => setForm({ ...form, position: e.target.value })}
                        />
                      </div>
                    )}

                    {roleTier !== "other" && (
                      <div className={s.rolePreviewLine}>
                        Assigned: <strong>{form.position}</strong>
                      </div>
                    )}

                    <button type="button" className={s.toggleBtn} role="switch" data-active={form.publish_card}
                      aria-checked={form.publish_card} onClick={() => setForm({ ...form, publish_card: !form.publish_card })}>
                      <span>Publish officer card</span>
                      <span>{officerEdition(form.position)}</span>
                      <span className={s.togglePip}>{form.publish_card ? "ON" : "OFF"}</span>
                    </button>
                    {fieldErrors.position && (
                      <span className={s.fieldError}>{fieldErrors.position}</span>
                    )}
                  </div>
                )}

                {tab === "members" && (
                  <>
                    <div className={`${s.field} ${s.fullSpan}`}>
                      <span className={s.fieldLabel}>Member card</span>
                      <div className={s.roleChipRow} role="group" aria-label="Member card">
                        {["", ...memberEditions].map(edition => (
                          <button key={edition} type="button" className={s.roleChip} data-active={form.card_edition === edition}
                            aria-pressed={form.card_edition === edition} onClick={() => setForm({ ...form, card_edition: edition })}>
                            {edition || "Automatic"}
                          </button>
                        ))}
                      </div>
                      <p>Honorary cards recognize contributions to ACCESS. Active members for the current academic year appear by name in the directory. Use their DLSU sign-in email to link their card.</p>
                    </div>
                    <div className={s.field}>
                      <label htmlFor="dir-id" className={s.fieldLabel}>
                        ID Number
                      </label>
                      <div className={s.socket}>
                        <span className={s.tag}>ID#</span>
                        <input
                          id="dir-id"
                          placeholder="122xxxxx"
                          value={form.id_number}
                          onChange={(e) => setForm({ ...form, id_number: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className={s.field}>
                      <label htmlFor="dir-batch" className={s.fieldLabel}>
                        Batch
                      </label>
                      <div className={s.socket}>
                        <span className={s.tag}>BATCH</span>
                        <input
                          id="dir-batch"
                          placeholder="122"
                          value={form.batch}
                          onChange={(e) => setForm({ ...form, batch: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className={`${s.field} ${s.fullSpan}`}>
                      <span className={s.fieldLabel}>Status</span>
                      <div className={s.chipRow} role="radiogroup" aria-label="Member status">
                        {(["active", "pending", "inactive"] as const).map((statusVal) => (
                          <button
                            key={statusVal}
                            type="button"
                            role="radio"
                            aria-checked={form.status === statusVal}
                            data-tone={statusVal}
                            data-active={form.status === statusVal}
                            className={s.statusChip}
                            onClick={() => setForm({ ...form, status: statusVal })}
                          >
                            {statusVal}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={`${s.field} ${s.fullSpan}`}>
                      <label htmlFor="dir-notes" className={s.fieldLabel}>
                        Notes
                      </label>
                      <div className={`${s.socket} ${s.socketArea}`}>
                        <span className={s.tag}>NOTE</span>
                        <textarea
                          id="dir-notes"
                          rows={2}
                          placeholder="Optional roster notes..."
                          value={form.notes}
                          onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        />
                      </div>
                    </div>
                  </>
                )}

                {tab === "alumni" && (
                  <>
                    <div className={s.field}>
                      <label htmlFor="dir-al-batch" className={s.fieldLabel}>
                        Batch
                      </label>
                      <div className={s.socket}>
                        <span className={s.tag}>BATCH</span>
                        <input
                          id="dir-al-batch"
                          placeholder="119"
                          value={form.batch}
                          onChange={(e) => setForm({ ...form, batch: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className={s.field}>
                      <label htmlFor="dir-company" className={s.fieldLabel}>
                        Company
                      </label>
                      <div className={s.socket}>
                        <span className={s.tag}>ORG</span>
                        <input
                          id="dir-company"
                          placeholder="Company name"
                          value={form.company}
                          onChange={(e) => setForm({ ...form, company: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className={s.field}>
                      <label htmlFor="dir-role" className={s.fieldLabel}>
                        Role
                      </label>
                      <div className={s.socket}>
                        <span className={s.tag}>ROLE</span>
                        <input
                          id="dir-role"
                          placeholder="Software Engineer"
                          value={form.role}
                          onChange={(e) => setForm({ ...form, role: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className={s.field} data-error={Boolean(fieldErrors.linkedin_url)}>
                      <label htmlFor="dir-linkedin" className={s.fieldLabel}>
                        LinkedIn URL
                      </label>
                      <div className={s.socket}>
                        <span className={s.tag}>LINK</span>
                        <input
                          id="dir-linkedin"
                          type="url"
                          placeholder="https://linkedin.com/in/..."
                          value={form.linkedin_url}
                          onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                        />
                      </div>
                      {fieldErrors.linkedin_url && (
                        <span className={s.fieldError}>{fieldErrors.linkedin_url}</span>
                      )}
                    </div>
                    <div className={`${s.field} ${s.fullSpan}`}>
                      <label htmlFor="dir-bio" className={s.fieldLabel}>
                        Bio
                      </label>
                      <div className={`${s.socket} ${s.socketArea}`}>
                        <span className={s.tag}>BIO</span>
                        <textarea
                          id="dir-bio"
                          rows={2}
                          placeholder="Short alumni highlight..."
                          value={form.bio}
                          onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        />
                      </div>
                    </div>
                    {(Object.keys(profileFields) as (keyof typeof profileFields)[]).map(key => (
                      <div key={key} className={`${s.field} ${s.fullSpan}`}>
                        <label className={s.fieldLabel} htmlFor={"alumni-" + key}>{profileFields[key]}</label>
                        <div className={`${s.socket} ${s.socketArea}`}>
                          <textarea id={"alumni-" + key} rows={key === "career" || key === "positions" ? 3 : 1}
                            maxLength={key === "industry" ? 100 : 2000} value={form.profile[key]}
                            onChange={e => setForm({ ...form, profile: { ...form.profile, [key]: e.target.value } })} />
                        </div>
                      </div>
                    ))}
                    <div className={`${s.field} ${s.fullSpan}`}>
                      <p>Only share details approved by the graduate. Email stays private.</p>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={form.featured}
                        data-active={form.featured}
                        className={s.toggleBtn}
                        onClick={() => setForm({ ...form, featured: !form.featured })}
                      >
                        <span>Show name, batch, role, company and bio in the DLSU alumni network</span>
                        <span className={s.togglePip}>{form.featured ? "ON" : "OFF"}</span>
                      </button>
                      {(Object.keys(profileFlags) as (keyof typeof profileFlags)[]).map(key => (
                        <button key={key} type="button" role="switch" className={s.toggleBtn}
                          aria-checked={form.profile[key]} data-active={form.profile[key]}
                          onClick={() => setForm({ ...form, profile: { ...form.profile, [key]: !form.profile[key] } })}>
                          <span>{profileFlags[key]}</span>
                          <span className={s.togglePip}>{form.profile[key] ? "ON" : "OFF"}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className={s.modalActions}>
                <button
                  type="button"
                  className={`${s.key} ${s.outline}`}
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`${s.key} ${s.primary}`}
                  disabled={saving}
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : `Add ${labelSingular}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete ${labelSingular}`}
        message={
          pendingDelete
            ? `Are you sure you want to remove "${pendingDelete.name}" from ${tab}? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
