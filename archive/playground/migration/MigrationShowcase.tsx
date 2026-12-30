"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type {
  Dispatch,
  ReactElement,
  ReactNode,
  SetStateAction,
} from "react";
import {
  Bell,
  FormInput,
  LayoutGrid,
  Layers,
  MousePointerClick,
  PanelLeft,
  Palette,
  Table,
  Type,
  Upload,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  Download,
  Loader2,
  Pin,
  Minus,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
  User,
  X,
  type LucideIcon,
} from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { PixelSearch } from "./PixelSearch";
import { FilterGroup, type FilterOption } from "@/components/ui/filter-group";
import { EmptyState } from "@/components/ui/empty-state";
import { ThemeToggle } from "@accessdlsu/ui";

import {
  BlockBg,
  BTN_BASE,
  BTN_SIZE,
  BTN_VARIANT,
  Rivets,
} from "@/components/ui/ButtonPlate";
import {
  ITEMS,
  type CategoryId,
  type MigrationItem,
  type Visual,
} from "./migrationItems";
import { ClientOnly, KIT_SPECIMENS, PENDING_EXPORT_NOTE } from "./kitSpecimens";
import { ParticleLogo } from "./ParticleLogo";

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

const CATEGORY_DEFS: { id: CategoryId; label: string; icon: LucideIcon }[] = [
  { id: "shell", label: "Shell & navigation", icon: PanelLeft },
  { id: "forms", label: "Forms & inputs", icon: FormInput },
  { id: "data", label: "Data display", icon: Table },
  { id: "overlays", label: "Overlays", icon: Layers },
  { id: "auth", label: "Auth & account", icon: User },
  { id: "feedback", label: "Feedback & states", icon: Bell },
  { id: "actions", label: "Actions", icon: MousePointerClick },
];

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> =
  Object.fromEntries(CATEGORY_DEFS.map((c) => [c.id, c.icon])) as Record<
    CategoryId,
    LucideIcon
  >;

const CATEGORY_LABELS: Record<CategoryId, string> = Object.fromEntries(
  CATEGORY_DEFS.map((c) => [c.id, c.label]),
) as Record<CategoryId, string>;

/**
 * Items that already have a working ACCESS/ui implementation. These render
 * live, straight on the page — no dashed placeholder card, no spec table.
 */
// Specimens drawn with the site's CURRENT components. They stay registered for
// the entries the kit does not cover yet; anything the kit ships wins below.
const LEGACY_SPECIMENS: Record<string, () => ReactElement> = {
  Button: ButtonSpecimen,
  IconButton: IconButtonSpecimen,
  "ButtonGroup / SplitButton": ButtonGroupSpecimen,
  "Dialog / Modal": DialogSpecimen,
  "Text / Typography": TypeSpecimen,
};

// The real components, straight from @accessdlsu/ui. The kit's specimen wins
// whenever both exist — the bench should show the target, not today's site.
const SPECIMENS: Record<string, (() => ReactElement) | null> = {
  ...LEGACY_SPECIMENS,
  ...KIT_SPECIMENS,
};

const PREVIEW_COPY: Record<string, string> = {
  shell: "Explore page layouts, switch device sizes, or use Ctrl / ⌘ + K to open the command palette.",
  forms: "Try the controls, pick a date, or stage a file. Files and form entries stay in this playground.",
  data: "Edit the intro screen, explore the course catalog, or tap the animated text. All examples use demo data.",
  actions: "Try the controls, flip a bit, or run a simulated build. The hardware examples run locally in this playground.",
  feedback: "Stack a notification, reconnect a dropped link, or try a keycard. All examples use simulated data.",
  auth: "Try a demo sign-in, switch roles, or explore a member profile. Your account stays unchanged.",
  overlays: "Inspect a reviewer, publish a module, or try the file controls. Changes stay in this demo.",
};

function LiveSpecimen({ item }: { item: MigrationItem }) {
  const Icon = CATEGORY_ICONS[item.category];
  const Specimen = SPECIMENS[item.name];
  const fromKit = Boolean(KIT_SPECIMENS[item.name]);
  const pixelPreview = Boolean(PREVIEW_COPY[item.category]);
  if (!Specimen) return null;
  return (
    <section
      aria-label={item.name}
      className={`flex min-w-0 flex-col gap-3 ${item.span === "full" ? "md:col-span-2" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/5">
            <Icon className="h-3.5 w-3.5 text-green-400" aria-hidden />
          </span>
          <h3
            className="text-lg font-bold leading-none text-zinc-950 dark:text-white"
            style={{ fontFamily: "var(--font-poppins)" }}
          >
            {item.name}
          </h3>
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${
            fromKit
              ? "border-green-700/30 bg-green-500/15 text-green-900 dark:border-green-400/40 dark:text-green-300"
              : "border-zinc-900/15 bg-zinc-950/5 text-zinc-700 dark:border-white/20 dark:bg-white/10 dark:text-zinc-300"
          }`}
          style={{ lineHeight: "16px" }}
        >
          {pixelPreview ? "8-BIT PREVIEW" : fromKit ? "LIVE · @accessdlsu/ui" : "CURRENT UI"}
        </span>
      </div>
      <div className={pixelPreview ? "min-w-0 flex-1 border-2 border-[#34483d] bg-[#101914] p-4 shadow-[0_4px_0_#09100b,inset_0_3px_#23352a] sm:p-5" : "rounded-xl border border-zinc-900/15 bg-[#101210] p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] dark:border-white/15 dark:bg-white/[0.02]"}>
        {/* Specimens that mount overlays (sheet, dialog, palette, popover) portal
            into document.body, which the server cannot render — hydrate them
            client-side only so the bench does not trip a hydration mismatch. */}
        <ClientOnly>
          <Specimen />
        </ClientOnly>
      </div>
    </section>
  );
}

const FILTER_OPTIONS: FilterOption[] = [
  { id: "all", label: "All components", icon: LayoutGrid },
  ...CATEGORY_DEFS,
];

// Components are built in the separate private ACCESS/ui repository
// (D:\Dev\Projects\ACCESS\ui, accessdlsu GitHub org), not in this
// website repo. That repo mirrors the shadcn-ui/ui project structure
// (src/components/ui/<kebab-case>.tsx) and is set up as an npm module
// (@accessdlsu/ui). Each placeholder shows its target path there.
const FILE_OVERRIDES: Record<string, string> = {
  "Avatar + AvatarGroup": "avatar.tsx",
  "Toast system": "toast.tsx",
  "Skeleton set": "skeleton.tsx",
};

function kebabFileName(item: MigrationItem): string {
  const override = FILE_OVERRIDES[item.name];
  if (override) return override;
  const base = item.name
    .split("(")[0]
    .split("/")[0]
    .replace(/\+.*$/, "")
    .replace(/\s+/g, "");
  const kebab = base
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
  return `${kebab}.tsx`;
}

function targetPathFor(item: MigrationItem): string {
  return `src/components/ui/${kebabFileName(item)}`;
}

/* ------------------------------------------------------------------ */
/* Skeleton artwork inside each placeholder                            */
/* ------------------------------------------------------------------ */

function Sk({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`rounded bg-white/10 ${className}`} />;
}
function VisualArt({ type }: { type: Visual }) {
  switch (type) {
    case "shell":
      return (
        <div className="flex h-full gap-3">
          <div className="w-1/4 space-y-2 border-r border-white/10 pr-3">
            <Sk className="h-8 w-4/5" />
            <Sk className="h-6 w-full" />
            <Sk className="h-6 w-full" />
            <Sk className="h-6 w-full" />
            <Sk className="h-6 w-3/4" />
            <Sk className="h-6 w-5/6" />
          </div>
          <div className="flex-1 space-y-3">
            <Sk className="h-9 w-full" />
            <Sk className="h-24 w-full" />
            <div className="grid grid-cols-2 gap-3">
              <Sk className="h-20 w-full" />
              <Sk className="h-20 w-full" />
            </div>
          </div>
        </div>
      );
    case "table":
      return (
        <div className="flex h-full flex-col gap-2">
          <div className="flex gap-2 border-b border-white/15 pb-2">
            <Sk className="h-5 w-1/4 bg-white/20" />
            <Sk className="h-5 flex-1 bg-white/20" />
            <Sk className="h-5 w-1/5 bg-white/20" />
            <Sk className="h-5 w-16 bg-white/20" />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Sk className="h-4 w-1/4" />
              <Sk className="h-4 flex-1" />
              <Sk className="h-4 w-1/5" />
              <Sk className="h-7 w-16 rounded-full" />
            </div>
          ))}
          <div className="mt-auto flex justify-end gap-2 pt-2">
            <Sk className="h-7 w-20 rounded-full" />
            <Sk className="h-7 w-20 rounded-full" />
          </div>
        </div>
      );
    case "form":
      return (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Sk className="h-3 w-1/3" />
              <Sk className="h-10 w-full" />
            </div>
          ))}
          <div className="flex gap-3">
            <Sk className="h-10 flex-1 rounded-full" />
            <Sk className="h-10 w-24 rounded-full" />
          </div>
        </div>
      );
    case "modal":
      return (
        <div className="flex h-full items-center justify-center">
          <div className="w-2/3 max-w-sm space-y-3 rounded-xl border border-white/20 bg-white/5 p-4">
            <Sk className="h-5 w-1/2 bg-white/20" />
            <Sk className="h-3 w-full" />
            <Sk className="h-3 w-5/6" />
            <Sk className="h-3 w-2/3" />
            <div className="flex justify-end gap-2 pt-2">
              <Sk className="h-8 w-20 rounded-full" />
              <Sk className="h-8 w-20 rounded-full bg-[#4e8d1f]/60" />
            </div>
          </div>
        </div>
      );
    case "drawer":
      return (
        <div className="flex h-full justify-end">
          <div className="w-2/5 space-y-3 border-l border-white/15 p-3">
            <div className="flex items-center justify-between">
              <Sk className="h-5 w-1/2 bg-white/20" />
              <Sk className="h-6 w-6 rounded-full" />
            </div>
            {[0, 1, 2, 3, 4].map((i) => (
              <Sk key={i} className="h-8 w-full" />
            ))}
          </div>
        </div>
      );
    case "chart":
      return (
        <div className="flex h-full flex-col">
          <div className="flex flex-1 items-end gap-2 border-b border-l border-white/15 p-3">
            {[38, 58, 44, 72, 54, 86, 66, 92].map((h, i) => (
              <div
                key={i}
                aria-hidden
                className="flex-1 rounded-t bg-[#4e8d1f]/50"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex gap-2 px-3 pt-2">
            {[0, 1, 2, 3].map((i) => (
              <Sk key={i} className="h-3 flex-1" />
            ))}
          </div>
        </div>
      );
    case "gallery":
      return (
        <div className="grid h-full grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Sk className="h-24 w-full" />
              <Sk className="h-4 w-4/5 bg-white/20" />
              <Sk className="h-3 w-3/5" />
            </div>
          ))}
        </div>
      );
    case "skeleton":
      return (
        <div className="animate-pulse space-y-3" aria-hidden>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-white/15" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded bg-white/15" />
              <div className="h-3 w-2/3 rounded bg-white/10" />
            </div>
          </div>
          <div className="h-4 w-full rounded bg-white/15" />
          <div className="h-4 w-5/6 rounded bg-white/10" />
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="h-20 rounded bg-white/10" />
            <div className="h-20 rounded bg-white/15" />
            <div className="h-20 rounded bg-white/10" />
          </div>
        </div>
      );
    case "upload":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/25 p-6 text-center">
          <Upload className="h-10 w-10 text-green-400" aria-hidden />
          <Sk className="h-4 w-1/2 bg-white/20" />
          <Sk className="h-3 w-1/3" />
          <Sk className="h-9 w-36 rounded-full bg-[#4e8d1f]/60" />
        </div>
      );
    case "buttons":
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Sk className="h-10 w-28 rounded-full bg-[#4e8d1f]/70" />
            <Sk className="h-10 w-28 rounded-full" />
            <Sk className="h-10 w-24 rounded-full" />
            <Sk className="h-10 w-28 rounded-full bg-red-500/50" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Sk className="h-8 w-20 rounded-full bg-[#4e8d1f]/70" />
            <Sk className="h-8 w-20 rounded-full" />
            <Sk className="h-8 w-9 rounded-full" />
            <Sk className="h-8 w-9 rounded-full" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Sk className="h-12 w-36 rounded-full bg-[#4e8d1f]/70" />
            <Sk className="h-12 w-36 rounded-full" />
          </div>
        </div>
      );
    case "avatars":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <div className="flex -space-x-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                aria-hidden
                className="h-14 w-14 rounded-full border-2 border-black/40 bg-white/15"
              />
            ))}
          </div>
          <Sk className="h-4 w-1/3 bg-white/20" />
          <Sk className="h-3 w-1/4" />
        </div>
      );
    case "calendar":
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between pb-1">
            <Sk className="h-4 w-24 bg-white/20" />
            <div className="flex gap-1">
              <Sk className="h-6 w-6 rounded-full" />
              <Sk className="h-6 w-6 rounded-full" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 21 }).map((_, i) => (
              <Sk
                key={i}
                className={`h-8 w-full ${i === 10 ? "bg-[#4e8d1f]/70" : ""}`}
              />
            ))}
          </div>
        </div>
      );
    default:
      return (
        <div className="space-y-2.5">
          <Sk className="h-4 w-full bg-white/20" />
          <Sk className="h-4 w-5/6" />
          <Sk className="h-4 w-full" />
          <Sk className="h-4 w-3/6" />
          <div className="flex gap-2 pt-1">
            <Sk className="h-8 w-24 rounded-full bg-[#4e8d1f]/60" />
            <Sk className="h-8 w-24 rounded-full" />
          </div>
        </div>
      );
  }
}
/* ------------------------------------------------------------------ */
/* One big placeholder block                                           */
/* ------------------------------------------------------------------ */

type StoredListener = () => void;

const storedListeners = new Map<string, Set<StoredListener>>();

function subscribeStored(key: string, listener: StoredListener) {
  let set = storedListeners.get(key);
  if (!set) {
    set = new Set();
    storedListeners.set(key, set);
  }
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}

function notifyStored(key: string) {
  storedListeners.get(key)?.forEach((listener) => listener());
}

function parseStored<T>(raw: string | null, initial: T): T {
  if (raw === null) return initial;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return initial;
  }
}

function usePersistedState<T>(
  key: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const raw = useSyncExternalStore(
    useCallback(
      (onStoreChange) => subscribeStored(key, onStoreChange),
      [key],
    ),
    useCallback(() => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }, [key]),
    () => null,
  );

  const value = parseStored(raw, initial);

  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (action) => {
      try {
        const currentRaw = window.localStorage.getItem(key);
        const current = parseStored(currentRaw, initial);
        const next =
          typeof action === "function"
            ? (action as (prev: T) => T)(current)
            : action;
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage unavailable; state still updates via listeners below.
      }
      notifyStored(key);
    },
    [key, initial],
  );

  return [value, setValue];
}
function ColorsShowcase() {
  const [mode, setMode] = usePersistedState<"dark" | "light">("migration.colorsMode", "dark");
  const [copied, setCopied] = useState("");

  type Swatch = { name: string; dark: string; light: string; role: string };

  const groups: { title: string; colors: Swatch[] }[] = [
    {
      title: "Brand",
      colors: [
        { name: "Primary green", dark: "#599132", light: "#599132", role: "Primary actions (sampled from favicon)" },
        { name: "Hover green", dark: "#4B8333", light: "#4B8333", role: "Hover state of primary green" },
        { name: "Accent green", dark: "#8FB573", light: "#7DA05F", role: "Highlights and active states" },
        { name: "Brand gradient", dark: "linear-gradient(90deg, #6A9A48, #557A3B)", light: "linear-gradient(90deg, #6A9A48, #557A3B)", role: "Heroes and featured surfaces" },
      ],
    },
    {
      title: "Backgrounds",
      colors: [
        { name: "Page background", dark: "#0a0a0a", light: "#ffffff", role: "Page canvas" },
        { name: "Surface", dark: "#18181b", light: "#fafafa", role: "Cards and raised panels" },
        { name: "Raised / elevated", dark: "#27272a", light: "#f4f4f5", role: "Menus, popovers, hover cards" },
        { name: "Inset / sunken", dark: "#09090b", light: "#e4e4e7", role: "Wells, inputs, code blocks" },
      ],
    },
    {
      title: "Text",
      colors: [
        { name: "Primary text", dark: "#f1f5f9", light: "#18181b", role: "Headings and body copy" },
        { name: "Secondary text", dark: "#a1a1aa", light: "#52525b", role: "Captions and supporting copy" },
        { name: "Muted text", dark: "#71717a", light: "#a1a1aa", role: "Placeholders and tertiary copy" },
        { name: "Disabled text", dark: "#52525b", light: "#d4d4d8", role: "Disabled labels and values" },
        { name: "Text on brand", dark: "#ffffff", light: "#ffffff", role: "Text on primary green fills" },
      ],
    },
    {
      title: "Borders and focus",
      colors: [
        { name: "Border subtle", dark: "rgba(255,255,255,0.05)", light: "rgba(0,0,0,0.06)", role: "Hairline dividers" },
        { name: "Border default", dark: "rgba(255,255,255,0.2)", light: "rgba(0,0,0,0.15)", role: "Default control borders" },
        { name: "Border strong", dark: "rgba(255,255,255,0.4)", light: "rgba(0,0,0,0.3)", role: "Emphasized preview borders" },
        { name: "Focus ring", dark: "#8FB573", light: "#4B8333", role: "Keyboard focus outline" },
      ],
    },
    {
      title: "Semantic",
      colors: [
        { name: "Success", dark: "#66B26B", light: "#3E7C46", role: "Confirmations and positive states" },
        { name: "Success soft", dark: "rgba(102,178,107,0.16)", light: "#E3EFE0", role: "Success badges and alerts" },
        { name: "Warning", dark: "#E3B341", light: "#96690F", role: "Cautions and pending states" },
        { name: "Warning soft", dark: "rgba(227,179,65,0.16)", light: "#F7EED3", role: "Warning badges and alerts" },
        { name: "Danger", dark: "#E06C60", light: "#B23A2E", role: "Errors and destructive actions" },
        { name: "Danger soft", dark: "rgba(224,108,96,0.16)", light: "#F9E4E1", role: "Error badges and alerts" },
        { name: "Info", dark: "#6FA8D8", light: "#3A6EA8", role: "Informational states" },
        { name: "Info soft", dark: "rgba(111,168,216,0.16)", light: "#E1EAF2", role: "Info badges and alerts" },
      ],
    },
    {
      title: "States and overlays",
      colors: [
        { name: "Hover wash", dark: "rgba(255,255,255,0.06)", light: "rgba(0,0,0,0.04)", role: "Row and card hover fill" },
        { name: "Pressed wash", dark: "rgba(255,255,255,0.1)", light: "rgba(0,0,0,0.08)", role: "Active pressed fill" },
        { name: "Disabled fill", dark: "rgba(255,255,255,0.04)", light: "rgba(0,0,0,0.04)", role: "Disabled controls background" },
        { name: "Scrim / overlay", dark: "rgba(0,0,0,0.6)", light: "rgba(0,0,0,0.4)", role: "Modal and drawer backdrop" },
        { name: "Selection", dark: "rgba(78,141,31,0.35)", light: "rgba(78,141,31,0.25)", role: "Text selection highlight" },
      ],
    },
    {
      title: "Charts",
      colors: [
        { name: "Chart 1", dark: "#92B46B", light: "#6E8F56", role: "Series 1" },
        { name: "Chart 2", dark: "#E5CF9E", light: "#B49A63", role: "Series 2" },
        { name: "Chart 3", dark: "#A9BFD3", light: "#728FA9", role: "Series 3" },
        { name: "Chart 4", dark: "#E0A8A2", light: "#B87C74", role: "Series 4" },
        { name: "Chart 5", dark: "#C3B2D9", light: "#9783B8", role: "Series 5" },
        { name: "Chart 6", dark: "#93B8B2", light: "#6E9891", role: "Series 6" },
      ],
    },
  ];

  const toggleClass =
    "rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white fb-tap hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 aria-pressed:bg-green-600 aria-pressed:border-green-500";

  const valueOf = (swatch: Swatch) => (mode === "dark" ? swatch.dark : swatch.light);

  const preview =
    mode === "dark"
      ? {
          page: "#0a0a0a",
          surface: "#18181b",
          raised: "#27272a",
          textPrimary: "#f1f5f9",
          textSecondary: "#a1a1aa",
          border: "rgba(255,255,255,0.2)",
          brand: "#599132",
          success: "#66B26B",
          successSoft: "rgba(102,178,107,0.16)",
        }
      : {
          page: "#ffffff",
          surface: "#fafafa",
          raised: "#f4f4f5",
          textPrimary: "#18181b",
          textSecondary: "#52525b",
          border: "rgba(0,0,0,0.15)",
          brand: "#599132",
          success: "#3E7C46",
          successSoft: "#E3EFE0",
        };

  async function copyColor(value: string, name: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(name);
      window.setTimeout(() => setCopied(""), 1500);
    } catch {
      // Clipboard unavailable; the value stays visible for manual copy.
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <Text variant="h2">Page colors</Text>
        <Text variant="body" className="mt-2 max-w-2xl">
          Design-system palette for the new UI, in dark (default) and
          light. Muted and pastel overall, with alert colors in clear mid-tones so priority reads at a glance. Click any swatch to
          copy its value for the active mode.
        </Text>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            aria-pressed={mode === "dark"}
            className={toggleClass}
            onClick={() => setMode("dark")}
          >
            Dark mode
          </button>
          <button
            type="button"
            aria-pressed={mode === "light"}
            className={toggleClass}
            onClick={() => setMode("light")}
          >
            Light mode
          </button>
        </div>
      </div>

      <div
        className="rounded-xl border-2 p-6"
        style={{ background: preview.page, borderColor: preview.border }}
      >
        <div
          className="rounded-lg border p-5"
          style={{
            background: preview.surface,
            borderColor: preview.border,
          }}
        >
          <p
            className="text-base font-semibold"
            style={{ color: preview.textPrimary }}
          >
            Surface card preview
          </p>
          <p
            className="mt-1 text-sm"
            style={{ color: preview.textSecondary }}
          >
            Secondary text on the raised surface, with the default border.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span
              className="rounded-md px-4 py-2 text-sm font-semibold text-white"
              style={{ background: preview.brand }}
            >
              Primary button
            </span>
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                background: preview.successSoft,
                color: preview.success,
              }}
            >
              Success soft
            </span>
            <span
              className="rounded-md border px-3 py-1 text-xs"
              style={{
                background: preview.raised,
                borderColor: preview.border,
                color: preview.textSecondary,
              }}
            >
              Inset chip
            </span>
          </div>
        </div>
      </div>

      {groups.map((group) => (
        <div key={group.title} className="space-y-3">
          <Text variant="h3">{group.title}</Text>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {group.colors.map((color) => (
              <button
                key={color.name}
                type="button"
                onClick={() => void copyColor(valueOf(color), color.name)}
                className="rounded-xl border-2 border-white/40 bg-black/40 p-3 text-left fb-tap hover:border-white/60"
              >
                <span
                  className="block h-20 overflow-hidden rounded-lg border border-white/20"
                  style={{
                    background: mode === "dark" ? "#0a0a0a" : "#ffffff",
                  }}
                >
                  <span
                    className="block h-full w-full"
                    style={{ background: valueOf(color) }}
                  />
                </span>
                <span className="mt-3 block text-sm font-semibold text-white">
                  {color.name}
                </span>
                <span className="mt-0.5 block break-all font-mono text-xs text-zinc-400">
                  {copied === color.name ? "Copied!" : valueOf(color)}
                </span>
                <span className="mt-1 block text-xs text-zinc-500">
                  {color.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
function TypeShowcase() {
  const specimenBox = "rounded-xl border-2 border-white/40 bg-black/40 p-5";
  const specimenLabel =
    "mb-3 font-mono text-[11px] uppercase tracking-widest text-zinc-400";
  return (
    <div className="space-y-6">
      <div>
        <Text variant="h2">Typography</Text>
        <Text variant="body" className="mt-2 max-w-2xl">
          Proposed type system for the new UI. Space Grotesk carries
          headings, Inter carries everything meant to be read, and
          Press Start 2P appears only as a pixel accent.
        </Text>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>
          Pixel accent — Press Start 2P, minimal use only
        </p>
        <p
          className="text-[8px] leading-none tracking-widest text-green-400"
          style={{ fontFamily: "var(--font-pixel)" }}
        >
          TYPE SYSTEM
        </p>
        <p
          className="mt-3 text-base leading-none text-green-300"
          style={{ fontFamily: "var(--font-pixel)" }}
        >
          PLAYER ONE
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>
          Display / H1 — Space Grotesk 700 uppercase
        </p>
        <p
          className="text-5xl font-bold uppercase leading-none tracking-tight text-white"
          style={{ fontFamily: "var(--font-sg)" }}
        >
          Blocky by design
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>Heading / H2 — Space Grotesk 700</p>
        <p
          className="text-3xl font-bold text-white"
          style={{ fontFamily: "var(--font-sg)" }}
        >
          Section heading
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>Heading / H3 — Space Grotesk 700</p>
        <p
          className="text-xl font-bold text-white"
          style={{ fontFamily: "var(--font-sg)" }}
        >
          Card heading
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>
          Heading / H4 — Space Grotesk 700 uppercase
        </p>
        <p
          className="text-base font-bold uppercase tracking-wide text-white"
          style={{ fontFamily: "var(--font-sg)" }}
        >
          Eyebrow heading
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>Body — Inter 400</p>
        <p
          className="max-w-2xl text-base text-zinc-300"
          style={{ fontFamily: "var(--font-interx)" }}
        >
          Body copy stays in Inter. Descriptions, forms, and officer
          tools read comfortably at any size, in any posture, on
          phones, foldables, and desktops.
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>Description — Inter 400 large</p>
        <p
          className="max-w-2xl text-xl text-zinc-300"
          style={{ fontFamily: "var(--font-interx)" }}
        >
          Page and section descriptions sit at this size — big enough
          to anchor the layout, light enough to stay secondary.
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>Caption — Inter 400 small</p>
        <p
          className="text-sm text-zinc-400"
          style={{ fontFamily: "var(--font-interx)" }}
        >
          Caption text for counts, hints, and secondary metadata.
        </p>
      </div>

      <div className={specimenBox}>
        <p className={specimenLabel}>Label — Inter 600</p>
        <p
          className="text-sm font-semibold text-zinc-200"
          style={{ fontFamily: "var(--font-interx)" }}
        >
          Form and field labels
        </p>
      </div>
    </div>
  );
}
function DialogSpecimen() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md border border-[#4e8d1f] bg-[#4e8d1f] px-4 py-2 text-sm font-semibold text-white fb-tap hover:bg-[#3d7018]"
      >
        Open dialog
      </button>
      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setOpen(false);
          }
        }}
        className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-md border border-white/15 bg-[#18181b]/80 p-6 text-zinc-100 shadow-none outline-none backdrop-blur-md backdrop-saturate-150 backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => setOpen(false)}
            className="absolute right-0 top-0 inline-flex h-8 w-8 items-center justify-center rounded-sm fb-tap opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5fa526]"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
          <Text variant="h3">Dialog / Modal</Text>
          <Text variant="body" className="mt-2">
            Frosted-blur panel over a soft scrim. Small radius, flat border,
            no liquid-glass highlights. This preview mirrors the real
            component in ACCESS/ui.
          </Text>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-zinc-200 fb-tap hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border border-[#4e8d1f] bg-[#4e8d1f] px-4 py-2 text-sm font-semibold text-white fb-tap hover:bg-[#3d7018]"
            >
              Confirm
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}// Nested controls highlight inward. The outer tray keeps the flat neutral wash
// that fills the whole cell; a control inside a control draws a brand-green
// hairline on its own inner edge with almost no fill. Same language, different
// distance — the ring says depth, the wash says row.
//
// There is exactly one frame in a nested stack: the outer tray's. The inner
// group is a recessed well with no outline of its own, and the seams between
// its cells are short ticks that touch nothing. Anything else gives two
// hairlines per edge, and dividers crossing a corner read as a mistake.
//
// The state ring is an outline inset 2px from the cell edge, not an inset
// shadow flush with it: flush would butt against the group frame and read as a
// second border again. The gap is the point.
const NEST_SEG =
  "border-transparent bg-transparent text-zinc-300 transition-[background-color,color,outline-color] duration-150 ease-out hover:bg-[#4e8d1f]/12 hover:text-white hover:outline hover:outline-1 hover:-outline-offset-2 hover:outline-[#5fa526]/75 focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-[#5fa526] active:bg-[#4e8d1f]/25 active:outline active:outline-1 active:-outline-offset-2 active:outline-[#5fa526]";
const NEST_SEG_CHANGED =
  "border-transparent bg-[#4e8d1f]/20 text-white outline outline-1 -outline-offset-2 outline-[#5fa526]/75 hover:bg-[#4e8d1f]/30 hover:outline-[#5fa526]";

// Text-only link in the same technical language as the filled buttons: no
// bullet, no frame — just the label with an arrow-up-right glyph that steps
// out of the line, and a hairline rule that draws in from the left on hover
// or keyboard focus. Rest state keeps a single accent so it still reads as
// interactive without decorating the text.
function LinkButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      className="group relative -mx-[3px] inline-flex h-auto items-center gap-[6px] rounded-[2px] px-[3px] py-[6px] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8fb573] fb-tap hover:text-[#a8cf8b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5fa526] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
    >
      <span className="relative -mb-[5px] pb-[5px] [background-image:linear-gradient(currentColor,currentColor)] [background-position:left_bottom] [background-repeat:no-repeat] [background-size:0%_1px] transition-[background-size] duration-200 ease-out group-hover:[background-size:100%_1px] group-focus-visible:[background-size:100%_1px]">
        {children}
      </span>
      <ArrowUpRight
        aria-hidden
        className="size-[13px] shrink-0 stroke-[1.75] opacity-50 transition-all duration-200 ease-out group-hover:-translate-y-[1.5px] group-hover:translate-x-[1.5px] group-hover:opacity-100 group-focus-visible:-translate-y-[1.5px] group-focus-visible:translate-x-[1.5px] group-focus-visible:opacity-100"
      />
    </button>
  );
}

function ButtonSpecimen() {
  const [pinned, setPinned] = useState(false);
  const [muted, setMuted] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          <span
            aria-hidden
            className="text-[8px] leading-none tracking-normal opacity-80 [font-family:var(--font-pixel)]"
          >
            ACC
          </span>
          Primary
          <Rivets />
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.secondary}`}
        >
          <BlockBg tone="secondary" />
          Secondary
          <Rivets />
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.outline}`}
        >
          Outline
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.ghost}`}
        >
          Ghost
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.destructive}`}
        >
          <BlockBg tone="destructive" />
          Destructive
          <Rivets />
        </button>
        <LinkButton>External link</LinkButton>
        <LinkButton>Documentation</LinkButton>
      </div>
      {/* Icon slots ride inside the label flow, so a label and its glyph stay
          optically centred as one unit instead of being pinned to an edge. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          <Download aria-hidden />
          Download
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.secondary}`}
        >
          <BlockBg tone="secondary" />
          Continue
          <ArrowRight aria-hidden />
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.outline}`}
        >
          <Plus aria-hidden />
          New item
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.ghost}`}
        >
          <Search aria-hidden />
          Search
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          <Check aria-hidden />
          Confirmed
          <ArrowRight aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          Small
        </button>
        <button
          type="button"
          className={`${BTN_BASE} ${BTN_SIZE.lg} ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          Large
        </button>
        <button
          type="button"
          disabled
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.primary}`}
        >
          <Loader2 className="animate-spin" aria-hidden />
          Loading
        </button>
        <button
          type="button"
          disabled
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.secondary}`}
        >
          Disabled
        </button>
      </div>
      {/* Press and toggle are states, not decorations: a click drops the label
          1px and slams the block grid back into place, and aria-pressed keeps
          the toggle legible after the pointer leaves. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <button
          type="button"
          aria-pressed={pinned}
          onClick={() => setPinned((v) => !v)}
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          <Pin aria-hidden />
          {pinned ? "Pinned" : "Pin to top"}
          <Rivets />
        </button>
        <button
          type="button"
          aria-pressed={muted}
          onClick={() => setMuted((v) => !v)}
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.outline}`}
        >
          {muted ? "Muted" : "Mute"}
        </button>
        <button
          type="button"
          aria-pressed={saved}
          onClick={() => setSaved((v) => !v)}
          className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.ghost}`}
        >
          <Bookmark aria-hidden />
          {saved ? "Saved" : "Save"}
        </button>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-600">
          press · aria-pressed
        </span>
      </div>
    </div>
  );
}

function IconButtonSpecimen() {
  // Loading is state, not decoration: the square keeps its exact footprint, the
  // glyph swaps for a spinner, the control stops taking presses, and the label
  // stays readable to assistive tech while aria-busy is on.
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );
  const runTask = () => {
    if (busy) return;
    setBusy(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setBusy(false);
    }, 1400);
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-label="Add item"
          title="Add item"
          className={`${BTN_BASE} h-10 w-10 ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          <Plus aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Delete item"
          title="Delete item"
          className={`${BTN_BASE} h-10 w-10 ${BTN_VARIANT.outline}`}
        >
          <Trash2 aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Download"
          title="Download"
          className={`${BTN_BASE} h-10 w-10 ${BTN_VARIANT.ghost}`}
        >
          <Download aria-hidden />
        </button>
        <button
          type="button"
          disabled
          aria-label="Add item"
          title="Add item"
          className={`${BTN_BASE} h-10 w-10 ${BTN_VARIANT.primary}`}
        >
          <Plus aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-label={busy ? "Saving changes" : "Save changes"}
          title={busy ? "Saving changes" : "Save changes"}
          aria-busy={busy || undefined}
          disabled={busy}
          onClick={runTask}
          className={`${BTN_BASE} h-10 w-10 disabled:opacity-100 ${BTN_VARIANT.primary}`}
        >
          <BlockBg tone="primary" />
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
        </button>
        <button
          type="button"
          disabled
          aria-busy="true"
          aria-label="Saving"
          title="Saving"
          className={`${BTN_BASE} h-10 w-10 disabled:opacity-100 ${BTN_VARIANT.secondary}`}
        >
          <BlockBg tone="secondary" />
          <Loader2 className="animate-spin" aria-hidden />
        </button>
        <button
          type="button"
          disabled
          aria-busy="true"
          aria-label="Loading"
          title="Loading"
          className={`${BTN_BASE} h-8 w-8 disabled:opacity-100 ${BTN_VARIANT.outline}`}
        >
          <Loader2 className="animate-spin" aria-hidden />
        </button>
        <button
          type="button"
          disabled
          aria-busy="true"
          aria-label="Loading"
          title="Loading"
          className={`${BTN_BASE} h-11 w-11 disabled:opacity-100 ${BTN_VARIANT.ghost}`}
        >
          <Loader2 className="animate-spin" aria-hidden />
        </button>
      </div>
    </div>
  );
}

function ButtonGroupSpecimen() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [peek, setPeek] = useState(false);
  const [lastAction, setLastAction] = useState("");
  const [segment, setSegment] = useState<"Day" | "Week" | "Month">("Week");
  const [zoom, setZoom] = useState(100);
  // Hover intent: the shell stays open while the pointer travels from the chip
  // into the pop-up, so the list is clickable the moment it is reachable.
  const peekTimer = useRef<number | null>(null);
  const holdPanel = () => {
    if (peekTimer.current !== null) window.clearTimeout(peekTimer.current);
    peekTimer.current = null;
    setPeek(true);
  };
  const releasePanel = () => {
    if (peekTimer.current !== null) window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => {
      peekTimer.current = null;
      setPeek(false);
    }, 130);
  };
  useEffect(
    () => () => {
      if (peekTimer.current !== null) window.clearTimeout(peekTimer.current);
    },
    [],
  );
  const expandPanel = menuOpen || peek;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Range"
          className="inline-flex items-center [&>*]:rounded-none [&>*:first-child]:rounded-l-[4px] [&>*:last-child]:rounded-r-[4px] [&>*:not(:first-child)]:-ml-px"
        >
          {(["Day", "Week", "Month"] as const).map((label) => {
            const active = label === segment;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSegment(label);
                  setLastAction(`Group: ${label}`);
                }}
                className={`${BTN_BASE} ${BTN_SIZE.default} ${
                  active ? BTN_VARIANT.primary : BTN_VARIANT.secondary
                }`}
              >
                <BlockBg
                  tone="secondary"
                  overlay="primary"
                  overlayActive={active}
                  fallOnHover={!active}
                />
                {label}
              </button>
            );
          })}
        </div>
        <div className="relative z-30 inline-flex items-center gap-1">
          {/* One surface, morphing: the tray starts as the chip's footprint and grows into a
              shell that carries the split row plus the formats list. Nothing is glued on, and
              the chip never changes box, so the row cannot shift while it opens. */}

          <button
            type="button"
            onClick={() => setLastAction("Split: Download")}
            className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.primary} relative z-10 rounded-[4px]`}
          >
            <BlockBg tone="primary" />
            <Download aria-hidden />
            Download
          </button>
          <span
            className="relative z-10 inline-flex"
            onPointerEnter={holdPanel}
            onPointerLeave={releasePanel}
          >
            <button
              type="button"
              aria-label="More download formats"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => {
                // A click is authoritative: it drops the hover preview lock so the
                // chip does not look dead while the pointer still sits on it.
                setMenuOpen((value) => !value);
                setPeek(false);
                if (peekTimer.current !== null) {
                  window.clearTimeout(peekTimer.current);
                  peekTimer.current = null;
                }
              }}
              onFocus={() => setPeek(true)}
              onBlur={() => setPeek(false)}
              style={{
                // Same rule for the chip: it must not paint its own box while the
                // shell is still open behind it, or the two surfaces fight.
                transitionDelay: expandPanel ? "0ms" : "240ms",
              }}
              className={`${BTN_BASE} ${BTN_SIZE.default} relative w-8 rounded-[4px] px-0 text-zinc-100 transition-colors duration-[120ms] ${
                expandPanel
                  ? "border-transparent bg-transparent"
                  : "border-white/15 bg-[#18181b]/95 hover:bg-[#18181b]"
              }`}
            >
              <ChevronDown
                aria-hidden
                className={`transition-transform duration-200 ease-out ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </span>
          <div
            role="menu"
            aria-hidden={!expandPanel}
            inert={!expandPanel}
            onPointerEnter={holdPanel}
            onPointerLeave={releasePanel}
            style={{
              // The outline belongs to the shell, not to the closing footprint:
              // hold it until the morph has landed, then let it drop.
              transitionDelay: expandPanel ? "0ms, 0ms" : "0ms, 240ms",
            }}
            className={`absolute -right-1 -top-1 z-0 flex w-[calc(100%+8px)] flex-col rounded-[6px] border bg-[#18181b]/95 pt-1 shadow-[4px_4px_0_0_rgba(0,0,0,0.85)] backdrop-blur-md transition-[clip-path,border-color] duration-[260ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
              expandPanel
                ? "pointer-events-auto border-white/15 [clip-path:inset(-1px_-1px_-1px_-1px_round_6px)]"
                : "pointer-events-none border-transparent [clip-path:inset(4px_4px_2px_calc(100%-46px)_round_4px)]"
            }`}
          >
            <div aria-hidden className="h-10 shrink-0" />
            {/* Layer 2: the list band unfolds under the row... */}
            <div
              className={`grid transition-[grid-template-rows] duration-[260ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
                expandPanel ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                {/* ...layer 3: each item arrives on its own beat, after the surface
                    has finished unfolding, so no label is readable mid-morph. */}
                <div className="p-1">
                  {["Download as PDF", "Download as TXT"].map((label, index) => (
                    <button
                      key={label}
                      type="button"
                      role="menuitem"
                      tabIndex={expandPanel ? 0 : -1}
                      onClick={() => {
                        setLastAction(`Split: ${label}`);
                        setMenuOpen(false);
                        setPeek(false);
                      }}
                      style={{
                        // In: staggered after the surface. Out: quick and together,
                        // so nothing drifts while the shell collapses underneath.
                        transitionDelay: expandPanel ? `${210 + index * 55}ms` : "0ms",
                        transitionDuration: expandPanel ? "200ms" : "110ms",
                      }}
                      className={`relative flex h-7 w-full items-center rounded-[2px] px-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-100 transition-[opacity,background-color] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none before:absolute before:left-0 before:top-1/2 before:h-3.5 before:w-[2px] before:-translate-y-1/2 before:scale-y-0 before:rounded-full before:bg-[#5fa526] before:transition-transform before:duration-200 before:ease-out [&>span]:transition-transform [&>span]:duration-200 [&>span]:ease-out hover:bg-white/10 hover:before:scale-y-100 hover:[&>span]:translate-x-[2px] ${
                        expandPanel ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Two buttons touching: one block, one seam. Only the outer corners are
          rounded and the inner pair pulls together by a hairline, so the shared
          edge reads as a join instead of a gap. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <div
          role="group"
          aria-label="Publish"
          className="inline-flex items-center [&>button]:rounded-none [&>button:first-child]:rounded-l-[4px] [&>button:last-child]:rounded-r-[4px] [&>button:not(:first-child)]:-ml-px [&>button:hover]:relative [&>button:hover]:z-10"
        >
          <button
            type="button"
            onClick={() => setLastAction("Pair: Publish")}
            className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.primary}`}
          >
            <BlockBg tone="primary" />
            Publish
          </button>
          <button
            type="button"
            onClick={() => setLastAction("Pair: Schedule")}
            className={`${BTN_BASE} ${BTN_SIZE.default} ${BTN_VARIANT.secondary}`}
          >
            <BlockBg tone="secondary" />
            Schedule
          </button>
        </div>
        <div
          role="group"
          aria-label="Range"
          className="inline-flex items-center [&>button]:rounded-none [&>button:first-child]:rounded-l-[4px] [&>button:last-child]:rounded-r-[4px] [&>button:not(:first-child)]:-ml-px [&>button:hover]:relative [&>button:hover]:z-10"
        >
          {(["Month", "Year"] as const).map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => setLastAction(`Pair: ${label}`)}
              className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.outline}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {/* Nested group: an outer tray holding a second group. The outer frame is
          the only one with padding, so the inner trio reads as a control inside
          a control rather than as one longer row. The tray carries no inset top
          highlight: a 1px light strip inside the top border reads as the inner
          surface sitting a pixel low, which is exactly the seam it was meant to
          soften. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <div
          role="group"
          aria-label="Canvas"
          className="inline-flex items-center gap-1 rounded-[5px] border border-white/15 bg-[#18181b]/95 p-1"
        >
          <button
            type="button"
            onClick={() => setLastAction("Nested: Fit")}
            className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.ghost}`}
          >
            Fit
          </button>
          <div
            role="group"
            aria-label="Zoom"
            className="inline-flex items-center overflow-hidden rounded-[4px] bg-[#0b0b0d] [&>button]:rounded-none [&>button:not(:first-child)]:-ml-px [&>button+button]:before:absolute [&>button+button]:before:left-0 [&>button+button]:before:top-[7px] [&>button+button]:before:bottom-[7px] [&>button+button]:before:w-px [&>button+button]:before:bg-white/[0.12] [&>button+button]:before:content-[''] [&>button:hover]:relative [&>button:hover]:z-10"
          >
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((value) => Math.max(25, value - 25))}
              className={`${BTN_BASE} h-8 w-8 ${NEST_SEG}`}
            >
              <Minus aria-hidden />
            </button>
            <button
              type="button"
              aria-label={`Zoom level ${zoom}%, reset`}
              onClick={() => setZoom(100)}
              className={`${BTN_BASE} h-8 min-w-[54px] px-2 text-[10px] tabular-nums ${zoom === 100 ? NEST_SEG : NEST_SEG_CHANGED}`}
            >
              {zoom}%
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((value) => Math.min(200, value + 25))}
              className={`${BTN_BASE} h-8 w-8 ${NEST_SEG}`}
            >
              <ZoomIn aria-hidden />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setLastAction("Nested: Fill")}
            className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.ghost}`}
          >
            Fill
          </button>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px]/[16px] uppercase tracking-[0.12em] text-zinc-500">
          <ZoomOut aria-hidden className="size-3.5" />
          nested controls highlight inward
        </span>
      </div>
      {lastAction ? (
        <Text variant="caption">Last action: {lastAction}</Text>
      ) : null}
    </div>
  );
}

function TypeSpecimen() {
  return (
    <div className="space-y-5">
      <p
        className="text-[8px] leading-none tracking-widest text-green-400"
        style={{ fontFamily: "var(--font-pixel)" }}
      >
        TYPE SYSTEM
      </p>
      <p
        className="text-4xl font-bold uppercase leading-none tracking-tight text-white"
        style={{ fontFamily: "var(--font-sg)" }}
      >
        Blocky by design
      </p>
      <p
        className="text-2xl font-bold text-white"
        style={{ fontFamily: "var(--font-sg)" }}
      >
        Section heading
      </p>
      <p
        className="max-w-xl text-base text-zinc-300"
        style={{ fontFamily: "var(--font-interx)" }}
      >
        Body copy stays in Inter. Descriptions, forms, and officer
        tools read comfortably at any size, in any posture.
      </p>
      <div
        className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm text-zinc-400"
        style={{ fontFamily: "var(--font-interx)" }}
      >
        <span>Caption in Inter</span>
        <span className="font-semibold text-zinc-200">Label in Inter 600</span>
      </div>
    </div>
  );
}
const PRIORITY_STYLES: Record<MigrationItem["priority"], string> = {
  P0: "border-red-400/40 bg-red-500/15 text-red-300",
  P1: "border-amber-400/40 bg-amber-500/15 text-amber-300",
  P2: "border-white/20 bg-white/10 text-zinc-300",
};

function MigrationPlaceholder({ item }: { item: MigrationItem }) {
  if (SPECIMENS[item.name] === null) {
    return (
      <section className={item.span === "full" ? "md:col-span-2" : undefined}>
        <h3 className="mb-3 text-lg font-bold text-zinc-950 dark:text-white">{item.name}</h3>
        <div aria-hidden className="h-32 rounded-xl border border-dashed border-zinc-900/20 dark:border-white/20" />
      </section>
    );
  }
  if (SPECIMENS[item.name]) {
    return <LiveSpecimen item={item} />;
  }

  const Icon = CATEGORY_ICONS[item.category];
  const hatch =
    "repeating-linear-gradient(45deg, rgba(255,255,255,0.025) 0 12px, transparent 12px 24px)";
  return (
    <article
      className={`flex flex-col gap-4 overflow-hidden rounded-2xl border-2 border-dashed border-[#4e8d1f]/50 bg-black/20 p-5 ${
        item.span === "full" ? "md:col-span-2" : ""
      }`}
      style={{
        minHeight: item.minHeight,
        backgroundImage: hatch,
        backgroundSize: "auto",
      }}
    >
      {/* Chips carry an explicit 16px leading. 11px text with the default 1.5
          ratio is 16.5px, and a single half pixel here shifts every later card in
          the grid by half a pixel, which paints 1px borders as two faint rows. */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5">
            <Icon className="h-5 w-5 text-green-400" aria-hidden />
          </span>
          <div>
            <h3
              className="text-xl font-bold text-white"
              style={{ fontFamily: "var(--font-poppins)" }}
            >
              {item.name}
            </h3>
            <Text variant="caption">{CATEGORY_LABELS[item.category]}</Text>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${PRIORITY_STYLES[item.priority]}`}
            style={{ lineHeight: "16px" }}
          >
            {item.priority}
          </span>
          <span
            className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300"
            style={{ lineHeight: "16px" }}
          >
            BUILT · NOT EXPORTED
          </span>
        </div>
      </header>

      <Text variant="body" className="max-w-2xl">
        {item.purpose}
      </Text>

      <Text variant="body" className="max-w-2xl text-amber-200/90">
        {PENDING_EXPORT_NOTE}
      </Text>

      <div className="min-h-[130px] flex-1 overflow-visible">
        <VisualArt type={item.visual} />
      </div>

      <dl className="grid gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3 grid-cols-2">
        <div>
          <dt>
            <Text variant="caption">Used by</Text>
          </dt>
          <dd className="mt-1">
            <Text variant="label" className="text-zinc-200">
              {item.usedBy.join(" · ")}
            </Text>
          </dd>
        </div>
        <div>
          <dt>
            <Text variant="caption">Target size</Text>
          </dt>
          <dd className="mt-1">
            <Text variant="label" className="font-mono text-zinc-200">
              {item.span === "full" ? "full-width" : "half-width"} ×{" "}
              {item.minHeight}px
            </Text>
          </dd>
        </div>
        <div>
          <dt>
            <Text variant="caption">Origin</Text>
          </dt>
          <dd className="mt-1">
            <Text variant="label" className="text-zinc-200">
              {item.origin}
            </Text>
          </dd>
        </div>
        <div>
          <dt>
            <Text variant="caption">Lives in</Text>
          </dt>
          <dd className="mt-1">
            <Text variant="label" className="font-mono text-green-300">
              ACCESS/ui/{targetPathFor(item)}
            </Text>
          </dd>
        </div>
      </dl>

      <details>
        <summary className="cursor-pointer text-sm font-semibold text-zinc-200 transition hover:text-white">
          Implementation spec
        </summary>
        <div className="grid gap-4 pt-3 sm:grid-cols-2">
          <div>
            <Text variant="caption" className="mb-2 block">
              Proposed props
            </Text>
            <ul className="flex flex-wrap gap-1.5">
              {item.props.map((prop) => (
                <li
                  key={prop}
                  className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-300"
                  style={{ lineHeight: "16px" }}
                >
                  {prop}
                </li>
              ))}
            </ul>
          </div>
          {item.notes && (
            <div>
              <Text variant="caption" className="mb-2 block">
                Migration note
              </Text>
              <Text variant="body">{item.notes}</Text>
            </div>
          )}
        </div>
      </details>
    </article>
  );
}

function CategoryBlock({
  item,
  showHeading,
  shipped,
  pending,
}: {
  item: MigrationItem;
  showHeading: boolean;
  shipped: number;
  pending: number;
}) {
  return (
    <>
      {showHeading && (
        <div className="flex items-baseline gap-4 pt-6 md:col-span-2">
          <Text variant="h3">{CATEGORY_LABELS[item.category]}</Text>
          <Text variant="caption">
            {shipped} shipped{pending > 0 ? ` · ${pending} pending` : ""}
          </Text>
        </div>
      )}
      <MigrationPlaceholder item={item} />
    </>
  );
}
/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function MigrationShowcase() {
  const [query, setQuery] = usePersistedState("migration.query", "");
  const [category, setCategory] = usePersistedState("migration.category", "all");
  const [view, setView] = usePersistedState<
    "components" | "typography" | "colors" | "particles"
  >("migration.view", "components");

  const needle = query.trim().toLowerCase();
  const filtered = ITEMS.filter((item) => {
    const inCategory = category === "all" || item.category === category;
    if (!inCategory) return false;
    if (!needle) return true;
    const haystack = [
      item.name,
      item.purpose,
      item.origin,
      ...item.props,
      ...item.usedBy,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-7xl px-6 pt-10 pb-20">
        <div className="space-y-14">
          <section aria-label="Introduction" className="space-y-4">
            <div className="flex justify-end">
              <ThemeToggle className="bg-[#101210] text-zinc-100" />
            </div>
            <PageHeader
              title="New UI Migration"
              description="Explore the ACCESS component library and try the latest interactive prototypes."
            />
          </section>
          {/* Explorer controls */}
          <section aria-label="Find a component" className="space-y-6">
            <FilterGroup
              options={[
                { id: "components", label: "Components", icon: LayoutGrid },
                { id: "typography", label: "Typography", icon: Type },
                { id: "colors", label: "Page Colors", icon: Palette },
                { id: "particles", label: "Particle Logo", icon: Sparkles },
              ]}
              selectedId={view}
              onSelect={(id) =>
                setView(id as "components" | "typography" | "colors" | "particles")
              }
            />
            {view === "components" && (
              <>
            <PixelSearch
              count={filtered.length}
              value={query}
              onChange={setQuery}
              placeholder="Search components, props, pages…"
            />
            <FilterGroup
              options={FILTER_OPTIONS}
              selectedId={category}
              onSelect={setCategory}
            />
              </>
            )}
          </section>

          {/* Placeholders */}
          {view === "components" && (
          <section
            aria-label="Component bench"
            className="space-y-6"
          >
            <div className="space-y-1">
              <Text variant="h2">{category === "actions" ? "Actions lab" : CATEGORY_DEFS.find(item => item.id === category)?.label ?? "Component bench"}</Text>
              <Text variant="body">{PREVIEW_COPY[category] ?? "Explore the components and try their controls."}</Text>
            </div>
            {filtered.length === 0 ? (
              <EmptyState message="No migration components match that search. Try a different name, page, or prop." />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filtered.map((item, index) => {
                  const showHeading =
                    index === 0 || filtered[index - 1].category !== item.category;
                  const inCategory = ITEMS.filter((i) => i.category === item.category);
                  return (
                    <CategoryBlock
                      key={item.name}
                      item={item}
                      showHeading={showHeading}
                      shipped={inCategory.filter((i) => SPECIMENS[i.name]).length}
                      pending={inCategory.filter((i) => !SPECIMENS[i.name]).length}
                    />
                  );
                })}
              </div>
            )}
          </section>
          )}

          {view === "typography" && (
          <section aria-label="Typography specimens" className="space-y-6">
            <TypeShowcase />
          </section>
          )}

          {view === "colors" && (
          <section aria-label="Page colors" className="space-y-6">
            <ColorsShowcase />
          </section>
          )}

          {view === "particles" && (
          <section aria-label="Particle logo" className="space-y-6">
            <Text variant="h2">Particle Logo</Text>
            <ParticleLogo />
          </section>
          )}

          <section
            aria-label="Next steps"
            className="flex flex-col items-center gap-4 pt-4"
          >
            <Button href="/playground" variant="secondary">
              Compare with current UI
            </Button>
          </section>
        </div>
      </main>
    </div>
  );
}
