"use client";

import { useState, type ReactNode } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  Code,
  Download,
  EyeOff,
  FileText,
  FolderOpen,
  GraduationCap,
  HeartHandshake,
  Library,
  Lock,
  Network,
  Trophy,
  Users,
  Video,
} from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import { SectionContainer } from "@/components/ui/section-container";
import { Hero } from "@/components/ui/hero";
import { Text } from "@/components/ui/text";
import type { TextVariant } from "@/components/ui/text/types";
import { Card } from "@/components/ui/card";
import { FeatureCard } from "@/components/ui/feature-card";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { FilterButton } from "@/components/ui/filter-button";
import { FilterGroup, type FilterOption } from "@/components/ui/filter-group";
import { Notification } from "@/components/ui/notification";
import { useNotification } from "@/components/ui/notification/useNotification";
import { AuthWarning } from "@/components/ui/auth-warning";
import { EmptyState } from "@/components/ui/empty-state";
import { Placeholder } from "@/components/ui/placeholder";
import { LoadingProgress } from "@/components/ui/loading-progress";
import { LoadingOverlay } from "@/components/ui/loading-overlay";
import {
  NavbarLink,
  NavbarDropdownTrigger,
  DropdownMenu,
  type NavItem,
} from "@/components/ui/navbar";

/* ------------------------------------------------------------------ */
/* Page sections index                                                 */
/* ------------------------------------------------------------------ */

const SECTIONS = [
  { id: "layout", label: "Layout" },
  { id: "text", label: "Text" },
  { id: "cards", label: "Cards" },
  { id: "actions", label: "Buttons & inputs" },
  { id: "feedback", label: "Feedback" },
  { id: "loading", label: "Loading" },
  { id: "navbar", label: "Navbar" },
  { id: "globals", label: "Global classes" },
] as const;

const CATEGORIES: FilterOption[] = [
  { id: "all", label: "All Resources", icon: BookOpen },
  { id: "notes", label: "Reviewers", icon: FileText },
  { id: "textbooks", label: "Textbooks", icon: BookOpen },
  { id: "videos", label: "Video Tutorials", icon: Video },
  { id: "code", label: "Code Examples", icon: Code },
];

const TEXT_SAMPLES: { variant: TextVariant; sample: string }[] = [
  { variant: "h1", sample: "Heading 1 — Poppins bold" },
  { variant: "h2", sample: "Heading 2 — Poppins bold" },
  { variant: "h3", sample: "Heading 3 — Poppins semibold" },
  { variant: "h4", sample: "Heading 4 — Poppins semibold" },
  {
    variant: "body",
    sample:
      "Body text in Manrope, used for everyday copy across pages and cards.",
  },
  {
    variant: "body-relaxed",
    sample:
      "Body-relaxed adds comfortable line-height for longer paragraphs that need room to breathe, like mission statements and histories on the About page.",
  },
  {
    variant: "description",
    sample: "Description — the larger intro copy under a page header.",
  },
  { variant: "caption", sample: "Caption — uppercase eyebrow label" },
  { variant: "label", sample: "Label — small quiet form label" },
];

const harnessButtonClass =
  "rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400";

/* ------------------------------------------------------------------ */
/* Builders                                                            */
/* ------------------------------------------------------------------ */

function ShowcaseSection({
  id,
  title,
  importPath,
  description,
  children,
}: {
  id: string;
  title: string;
  importPath: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32 space-y-8">
      <div className="space-y-3">
        <Text variant="h2">{title}</Text>
        <Text variant="body-relaxed" className="max-w-3xl">
          {description}
        </Text>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Text variant="caption">Import</Text>
          <code className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-xs text-zinc-300">
            {importPath}
          </code>
        </div>
      </div>
      {children}
    </section>
  );
}

function Demo({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4e8d1f]" />
        <Text variant="caption">{label}</Text>
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Showcase                                                            */
/* ------------------------------------------------------------------ */

export default function PlaygroundShowcase() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [standaloneFilter, setStandaloneFilter] = useState("all");
  const [progress, setProgress] = useState(42);
  const [showOverlay, setShowOverlay] = useState(false);
  const [authFading, setAuthFading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const { notification, showNotification, hideNotification } =
    useNotification();

  const toggleDropdown = (id: string) =>
    setActiveDropdown((prev) => (prev === id ? null : id));

  const dropdownItem: NavItem = {
    id: "playground-resources",
    label: "Resources",
    icon: GraduationCap,
    isDropdown: true,
    dropdownContent: [
      {
        title: "Learn",
        items: [
          { label: "Resources", href: "/academics/resources", icon: Library },
          { label: "Tutorials", href: "/academics/tutorials", icon: Video },
        ],
      },
      {
        title: "Get Involved",
        items: [
          {
            label: "Project Gallery",
            href: "/academics/projects",
            icon: FolderOpen,
          },
          {
            label: "Mentorship",
            href: "/academics/mentorship",
            icon: HeartHandshake,
          },
        ],
      },
    ],
  };

  const linkItem: NavItem = {
    id: "playground-events",
    label: "Events",
    icon: CalendarDays,
    href: "/events/workshops",
  };

  return (
    <div id="top" className="min-h-screen">
      {/* Toasts are position:fixed (top-right) — same as every other page. */}
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={hideNotification}
        />
      )}

      {showOverlay && (
        <div
          className="cursor-pointer"
          onClick={() => setShowOverlay(false)}
          role="button"
          aria-label="Dismiss loading overlay demo"
        >
          <LoadingOverlay label="Loading playground demo" />
        </div>
      )}

      <main className="mx-auto max-w-7xl px-6 pt-32 pb-20">
        <div className="space-y-20">
          {/* ------------------------------------------------ Header */}
          <div className="space-y-10">
            <div className="space-y-6 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-zinc-300">
                <EyeOff className="h-4 w-4" aria-hidden />
                Hidden page — not linked anywhere, noindex, out of the sitemap
              </span>
              <PageHeader
                title="UI Playground"
                description="Every primitive in src/components/ui — plus the global glass classes from globals.css — rendered live in one place. Most demos are interactive: type, click, and toggle away."
              />
            </div>

            <nav
              aria-label="Playground sections"
              className="flex flex-wrap justify-center gap-2"
            >
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="category-filter px-4 py-2 text-sm"
                >
                  {section.label}
                </a>
              ))}
            </nav>

            <div className="flex justify-center">
              <Button href="/playground/migration" variant="secondary">
                Explore the new-UI migration playground
              </Button>
            </div>

            <Text variant="caption" className="block text-center">
              Route /playground · excluded from sitemap.xml and robots.txt ·
              delete src/app/playground to remove this page
            </Text>
          </div>

          {/* ------------------------------------------------ Layout */}
          <ShowcaseSection
            id="layout"
            title="Layout"
            importPath="@/components/ui/page-header · section-header · section-container · hero"
            description="The structural shells every page is built from. The header at the top of this page is PageHeader centered (default); below is the left-aligned variant."
          >
            <Demo label="PageHeader — centered={false}">
              <PageHeader
                centered={false}
                title="Left-aligned header"
                description="Same component, left-aligned — description no longer capped and centered."
              />
            </Demo>

            <Demo label="SectionHeader">
              <SectionHeader title="Section heading" />
            </Demo>

            <Demo label="SectionContainer — py-20 section, max-w-7xl inner">
              <div className="overflow-hidden rounded-2xl border border-dashed border-white/15">
                <SectionContainer>
                  <Text variant="h3" className="mb-3 text-center">
                    Inside a SectionContainer
                  </Text>
                  <Text variant="body" className="text-center">
                    Generous vertical rhythm (py-20) with content capped at
                    max-w-7xl. The dashed frame is just the demo harness.
                  </Text>
                </SectionContainer>
              </div>
            </Demo>

            <Demo label="Hero — scaled frame (full viewport height in real use)">
              <div className="relative h-[460px] overflow-hidden rounded-2xl border border-white/10 bg-black/20">
                <div
                  aria-hidden
                  className="pointer-events-none absolute left-0 top-0 origin-top-left"
                  style={{ width: "166.666%", transform: "scale(0.6)" }}
                >
                  <Hero
                    title={
                      <>
                        Welcome to <span className="text-green-400">ACCESS</span>
                      </>
                    }
                    subtitle="Association of Computer Engineering Students"
                    description="Empowering the next generation of computer engineers at De La Salle University through innovation, collaboration, and excellence."
                  />
                </div>
              </div>
            </Demo>
          </ShowcaseSection>

          {/* ------------------------------------------------ Text */}
          <ShowcaseSection
            id="text"
            title="Text"
            importPath="@/components/ui/text"
            description="Typography scale. Headings render in Poppins (--font-poppins), everything else in Manrope (--font-manrope). The `as` prop overrides the rendered element without changing the style."
          >
            <div className="space-y-5">
              {TEXT_SAMPLES.map(({ variant, sample }) => (
                <div
                  key={variant}
                  className="flex items-baseline gap-6 border-b border-white/5 pb-5 last:border-b-0"
                >
                  <span className="w-28 shrink-0">
                    <Text variant="caption">{variant}</Text>
                  </span>
                  <Text variant={variant} className="flex-1">
                    {sample}
                  </Text>
                </div>
              ))}
              <div className="flex items-baseline gap-6">
                <span className="w-28 shrink-0">
                  <Text variant="caption">h3 as p</Text>
                </span>
                <Text variant="h3" as="p" className="flex-1">
                  Heading-3 style, rendered as a paragraph
                </Text>
              </div>
            </div>
          </ShowcaseSection>

          {/* ------------------------------------------------ Cards */}
          <ShowcaseSection
            id="cards"
            title="Cards"
            importPath="@/components/ui/card · feature-card · stat-card"
            description="Card is the glass surface everything else sits on (glass-card-3d). Sizes cap the width; size='full' stretches. Pass href and the whole card becomes a link."
          >
            <Demo label="Card — sizes sm / md / lg / xl / full">
              <div className="grid gap-6 md:grid-cols-2">
                {(["sm", "md", "lg", "xl"] as const).map((size) => (
                  <Card key={size} size={size} className="p-8">
                    <Text variant="h3" className="mb-2">
                      size=&quot;{size}&quot;
                    </Text>
                    <Text variant="body">
                      Width-capped glass card — max-w-
                      {size === "sm"
                        ? "sm"
                        : size === "md"
                          ? "md"
                          : size === "lg"
                            ? "lg"
                            : "xl"}
                      .
                    </Text>
                  </Card>
                ))}
                <div className="md:col-span-2">
                  <Card size="full" className="p-8">
                    <Text variant="h3" className="mb-2">
                      size=&quot;full&quot;
                    </Text>
                    <Text variant="body">
                      Stretches to the container width — the size most pages
                      use.
                    </Text>
                  </Card>
                </div>
              </div>
            </Demo>

            <Demo label="Card — with href (whole surface is a link)">
              <Card href="/about-us" size="full" className="p-8">
                <Text variant="h3" className="mb-2">
                  Linked card
                </Text>
                <Text variant="body">
                  Click anywhere on this card to go to /about-us.
                </Text>
              </Card>
            </Demo>

            <Demo label="FeatureCard">
              <div className="grid gap-8 md:grid-cols-3">
                <FeatureCard
                  icon={CalendarDays}
                  title="Events"
                  description="Join workshops, competitions, and networking events throughout the year."
                  linkText="Explore Events"
                  href="/events"
                />
                <FeatureCard
                  icon={BookOpen}
                  title="Academics"
                  description="Access learning resources, tutorials, and mentorship programs."
                  linkText="View Resources"
                  href="/academics"
                />
                <FeatureCard
                  icon={Trophy}
                  title="Excellence"
                  description="Strive for excellence in academics, leadership, and innovation."
                  linkText="Learn More"
                />
              </div>
            </Demo>

            <Demo label="StatCard">
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  icon={Users}
                  value="300+"
                  title="Active Members"
                  description="Dedicated students driving innovation and excellence in computer engineering."
                />
                <StatCard
                  icon={CalendarDays}
                  value="50+"
                  title="Events Per Year"
                  description="Workshops, competitions, and networking opportunities throughout the academic year."
                />
                <StatCard
                  icon={Network}
                  value="400+"
                  title="Alumni Network"
                  description="Strong connections with successful graduates in industry and academia."
                />
                <StatCard
                  icon={Award}
                  value="20+"
                  title="Years of Excellence"
                  description="Two decades of fostering innovation and leadership in computer engineering."
                />
              </div>
            </Demo>
          </ShowcaseSection>

          {/* ------------------------------------------------ Actions & inputs */}
          <ShowcaseSection
            id="actions"
            title="Buttons & inputs"
            importPath="@/components/ui/button · search-input · filter-group · filter-button"
            description="Button always renders a next/link (href is required) in primary (brand green) or secondary (ghost) variants. SearchInput and FilterGroup are controlled components — the state lives in the parent, echoed live under each demo."
          >
            <Demo label="Button — primary & secondary">
              <div className="flex flex-wrap justify-center gap-4">
                <Button href="#actions" variant="primary">
                  Primary action
                </Button>
                <Button href="#actions" variant="secondary">
                  Secondary action
                </Button>
              </div>
            </Demo>

            <Demo label="SearchInput — controlled">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Search the playground..."
              />
              <Text variant="caption" className="block text-center">
                Query: {query ? `“${query}”` : "—"} · {query.length} chars
              </Text>
            </Demo>

            <Demo label="FilterGroup — controlled">
              <FilterGroup
                options={CATEGORIES}
                selectedId={category}
                onSelect={setCategory}
              />
              <Text variant="caption" className="block text-center">
                Selected: {category}
              </Text>
            </Demo>

            <Demo label="FilterButton — standalone (what FilterGroup renders)">
              <div className="flex flex-wrap justify-center gap-3">
                {CATEGORIES.map((option) => (
                  <FilterButton
                    key={option.id}
                    id={option.id}
                    label={option.label}
                    icon={option.icon}
                    isActive={standaloneFilter === option.id}
                    onClick={() => setStandaloneFilter(option.id)}
                  />
                ))}
              </div>
            </Demo>
          </ShowcaseSection>

          {/* ------------------------------------------------ Feedback */}
          <ShowcaseSection
            id="feedback"
            title="Feedback"
            importPath="@/components/ui/notification · auth-warning · empty-state · placeholder"
            description="Notification is driven by the useNotification hook and renders fixed at the top-right, auto-hiding after 5 seconds. AuthWarning covers signed-out states; EmptyState fills empty lists; Placeholder marks pages still in development."
          >
            <Demo label="Notification — via useNotification() (toast appears top-right)">
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  className={harnessButtonClass}
                  onClick={() =>
                    showNotification("Document saved successfully", "success")
                  }
                >
                  Show success
                </button>
                <button
                  type="button"
                  className={harnessButtonClass}
                  onClick={() =>
                    showNotification("Failed to fetch resources", "error")
                  }
                >
                  Show error
                </button>
                <button
                  type="button"
                  className={harnessButtonClass}
                  onClick={() =>
                    showNotification("Preparing your download", "info")
                  }
                >
                  Show info
                </button>
              </div>
            </Demo>

            <Demo label="AuthWarning — isFading toggled by the harness button">
              <AuthWarning
                title="Sign in to access restricted resources"
                message="Some resources require DLSU authentication. Sign in with your @dlsu.edu.ph email to access all materials."
                isFading={authFading}
              />
              <div className="flex justify-center">
                <button
                  type="button"
                  className={harnessButtonClass}
                  onClick={() => setAuthFading((v) => !v)}
                >
                  {authFading ? "Restore warning" : "Fade warning out"}
                </button>
              </div>
            </Demo>

            <Demo label="EmptyState">
              <div className="rounded-2xl border border-dashed border-white/15 px-6">
                <EmptyState message="No resources found. Try adjusting your search or filters." />
              </div>
            </Demo>

            <Demo label="Placeholder — coming-soon card (default + compact custom)">
              <div className="grid gap-6 lg:grid-cols-2">
                <Placeholder />
                <Placeholder
                  title="Officer tools are being built"
                  message="This section of the playground is a placeholder with a custom icon and copy."
                  icon="Clock"
                  cardSize="md"
                />
              </div>
            </Demo>
          </ShowcaseSection>

          {/* ------------------------------------------------ Loading */}
          <ShowcaseSection
            id="loading"
            title="Loading"
            importPath="@/components/ui/loading-progress · loading-overlay"
            description="LoadingProgress is the inline variant (0–100 prop). LoadingOverlay is the full-screen blur used by app/loading.tsx — it can drive itself (autoProgress) or take an external progress. Drive both below."
          >
            <Demo label="LoadingProgress — drag the harness slider">
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full max-w-md accent-green-500"
                    aria-label="Loading progress demo value"
                  />
                  <Text variant="caption">{progress}%</Text>
                </div>
                <div className="overflow-x-auto">
                  <LoadingProgress progress={progress} label="Loading" />
                </div>
              </div>
            </Demo>

            <Demo label="LoadingOverlay — full-screen, click anywhere to dismiss">
              <div className="flex justify-center">
                <button
                  type="button"
                  className={harnessButtonClass}
                  onClick={() => setShowOverlay(true)}
                >
                  Show overlay
                </button>
              </div>
            </Demo>
          </ShowcaseSection>

          {/* ------------------------------------------------ Navbar */}
          <ShowcaseSection
            id="navbar"
            title="Navbar"
            importPath="@/components/ui/navbar"
            description="The building blocks src/components/header.tsx assembles into the site pill: NavbarLink for plain items, NavbarDropdownTrigger + DropdownMenu for grouped items. Click the Resources trigger — the inline menu renders into the frame below, the same panel the mobile bar uses."
          >
            <Demo label="NavbarLink + NavbarDropdownTrigger — inside the .navbar pill">
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="navbar">
                    <div className="navbar-content">
                      <nav className="navbar-links" aria-label="Playground navbar demo">
                        <NavbarLink item={linkItem} isFocusMode={false} />
                        <NavbarDropdownTrigger
                          item={dropdownItem}
                          isActive={activeDropdown === dropdownItem.id}
                          isFocusMode={false}
                          toggleDropdown={toggleDropdown}
                        />
                      </nav>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-dashed border-white/15 p-4">
                  {activeDropdown === dropdownItem.id ? (
                    <DropdownMenu
                      item={dropdownItem}
                      activeDropdown={activeDropdown}
                      isCompressed={false}
                      inline
                    />
                  ) : (
                    <Text variant="body" className="py-6 text-center">
                      DropdownMenu (inline) renders here when the Resources
                      trigger above is open.
                    </Text>
                  )}
                </div>
              </div>
            </Demo>
          </ShowcaseSection>

          {/* ------------------------------------------------ Global classes */}
          <ShowcaseSection
            id="globals"
            title="Global classes"
            importPath="src/app/globals.css"
            description="Utility classes defined in globals.css that pages compose directly (SearchInput and FilterButton already cover .search-bar and .category-filter above). Header-only chrome — .login-pill, the mobile rail — lives in src/components/header.tsx and is visible at the top of this very page."
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <Demo label=".glass-card — flat glass surface">
                <div className="glass-card p-6">
                  <Text variant="h3" className="mb-2">
                    Flat glass
                  </Text>
                  <Text variant="body">
                    Translucent surface with blur, hairline border, and layered
                    shadow — no 3D tilt on hover.
                  </Text>
                </div>
              </Demo>

              <Demo label=".glass-card-3d — the Card surface, with hover tilt">
                <div className="glass-card-3d rounded-2xl p-6">
                  <Text variant="h3" className="mb-2">
                    3D glass
                  </Text>
                  <Text variant="body">
                    The surface behind every Card component. Hover to feel the
                    tilt and sheen.
                  </Text>
                </div>
              </Demo>

              <Demo label=".course-card + .resource-button (+ locked)">
                <div className="course-card p-6">
                  <Text variant="h2" className="mb-1">
                    CSYSARC
                  </Text>
                  <Text variant="label" className="mb-6 block">
                    A.Y. 2025 - 2026 Term 2
                  </Text>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="resource-button flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white"
                      style={{ fontFamily: "var(--font-manrope)" }}
                      onClick={() =>
                        showNotification("Preparing your download", "info")
                      }
                    >
                      Reviewer PDF
                      <Download className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled
                      className="resource-button resource-button-locked flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white"
                      style={{ fontFamily: "var(--font-manrope)" }}
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden />
                      Quiz 1
                      <Download className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                </div>
              </Demo>

              <Demo label=".modal-panel">
                <div className="flex justify-center rounded-2xl border border-dashed border-white/15 bg-black/30 px-6 py-8">
                  <div className="modal-panel max-w-sm p-6">
                    <Text variant="h3" className="mb-2">
                      Modal panel
                    </Text>
                    <Text variant="body" className="mb-4">
                      Glass dialog surface used behind modal overlays.
                    </Text>
                    <button
                      type="button"
                      className="resource-button px-4 py-2.5 text-sm font-medium text-white"
                      style={{ fontFamily: "var(--font-manrope)" }}
                      onClick={() =>
                        showNotification("Modal action confirmed", "success")
                      }
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </Demo>
            </div>

            <Demo label=".brand-text — ACCESS wordmark">
              <div className="flex justify-center py-2">
                <span className="brand-text text-4xl text-white">ACCESS</span>
              </div>
            </Demo>
          </ShowcaseSection>

          <Text variant="caption" className="block text-center">
            Playground only — nothing here is linked from site navigation.
            Visit{" "}
            <a href="#top" className="underline underline-offset-4">
              #top
            </a>{" "}
            to jump back up.
          </Text>
        </div>
      </main>
    </div>
  );
}
