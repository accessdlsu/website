# HANDOFF — ACCESS DLSU website and @accessdlsu/ui

Updated **2026-12-30** from the working trees and fresh static/build checks.

Two independent Git repositories live under `D:\Dev\Projects\ACCESS\`. The repository root
is not a Git repository. Preserve all dirty work. Nothing in this handoff has been committed
or deployed by the current work.

| Repository | Branch | HEAD | Working tree |
| --- | --- | --- | --- |
| `website\` | `test` | `2f24d49 chore(eslint): ignore the local tooling temp directory` | 39 modified paths, 83 untracked status entries |
| `ui\` | `main` | `316e594 docs(skill): add the font usage rules for the package` | 23 modified, 5 deleted, 39 untracked status entries |

Untracked directories count as one status entry, so these are not file counts.

## Current objective and user preferences

Build the production site around the ACCESS green 8-bit design developed in
`/playground/migration`: original pixel artwork, game/coding/hardware references, stepped motion,
responsive top navigation and sidebar, underground account panels, and a lava cave footer.

- The user performs UI testing. Do not run browser interaction, screenshots, or automated UI
  verification unless explicitly requested. Static checks, typechecks, lint, and builds are allowed.
- Use **FastSH**, not PowerShell, for shell commands.
- Use parallel subagents for independent implementation work.
- Do not commit, push, or deploy without authorization.
- Do not invent events, members, statistics, partners, or official logo assets.
- Resource-card artwork was explicitly rejected and removed. Do not reintroduce it.
- Homepage replacement and production use of the new design are authorized.

## Repository relationship

`website\package.json` is `accessdlsu-website@0.2.0`. `ui\package.json` is the private
`@accessdlsu/ui@0.1.0` package.

The site currently renders its own components:

- `src/components/site/` is the source for the new shared navbar, footer, account controls,
  ambient characters, scroll rail, credit easter egg, and archive artwork.
- `src/components/home/` contains the new homepage.
- `src/components/ui/` still contains the older site kit and selected shared migrated pieces.
- `/playground/migration` contains many bespoke specimens whose implementations live directly
  under `src/app/playground/migration/`, not in the package.

The dirty `next.config.ts` also contains a Turbopack alias from `@accessdlsu/ui` to the sibling
package source. Do not assume this means production pages have been moved to package imports.
`src/app/globals.css` also has a sibling `@source` directive. Check the actual import before
changing either repository. The old package AppShell, Navbar, Sidebar, Topbar, and Footer
implementations were deleted during redesign; their old website counterparts still need a
dependency audit before deletion.

## Production migration completed

### Shared site chrome

`src/components/page-layout.tsx` now wraps normal pages with `SecretCredit`, `SiteNavbar`, and
`SiteFooter`. `src/app/template.tsx` retains the `/playground/navbar` bypass and hides only the
navbar on `/playground/migration`.

The shared files moved from `src/app/playground/navbar/` to `src/components/site/`:

- `PlaygroundNavbar` became `SiteNavbar`.
- `PlaygroundFooter` became `SiteFooter`.
- `/playground/navbar` now imports those shared implementations.

The navbar uses real NextAuth session, Google sign-in, and sign-out. It retains the existing
officer check and DLSU account failure handling. Sidebar clearance targets
`.header[data-sidebar="true"] ~ :is(main, [data-site-content])`.

Main-page top spacing was changed from `pt-32` to `pt-40 md:pt-28`. The home page needs no
extra top padding because its hero begins behind the floating navigation.

### Home page

`src/app/page.tsx` now renders:

1. `CampusHero` — detailed responsive pixel campus and Ace, with links to academic resources
   and About.
2. `CollaborationBelt` — duplicated conveyor track, organization cargo, pause/play control,
   archive link, and reduced-motion fallback.
3. `ArchiveHighlights` — three documented 2026 records linking to the real archive chapters:
   Hive Mind, ICpEP Delegation, and ACCESS BYTE.

The previous homepage marketing content was removed at the user's request.

Thirteen conveyor images under `public/partners/` were cropped from the documented archive
poster `public/21st-archives/partnerships/animo-christmas-sponsors.jpg`. They are not polished
standalone official assets. Some crops are tight and names were inferred from the poster/filenames.
Replace them with supplied originals when available.

### Other main pages

- About has redesigned mission, vision, history, and activity panels.
- The 21st Archives page has anchored chapters, native enlarged-photo dialogs, responsive
  galleries, and redesigned executive/committee credits. All 23 image records and 74 officer
  credits remain in their original order.
- Academics Resources has redesigned search, course filters, resource controls, loading,
  authentication notice, and empty states. Its original API calls, Drive downloads, session
  handling, DLSU restriction, officer behavior, filtering, and notifications remain intact.
- Academic project/tutorial/mentorship pages, event category pages, and member
  alumni/directory/officer pages now use compact themed unavailable states with useful links.
  They contain no invented records.
- Shared `PageHeader`, `SectionHeader`, and `Placeholder` use the new treatment. Officer tools
  that still lack implementations inherit the redesigned shared Placeholder.

Not every migration specimen is on a real page. Most custom Actions, Auth, Forms, Data Display,
Feedback, and Overlay specimens remain in `/playground/migration`. Real event/project/member
content and several officer tools are still unimplemented. The officer link-shortener interface
also retains older styling.

## Migration and 404 work already present

- `/playground/migration` is the component bench. Its inventory is
  `src/app/playground/migration/migrationItems.ts`; it includes bespoke interactive specimens
  for buttons, overlays, account flows, forms, tables, cards, meters, navigation, and states.
- The bench has custom 8-bit horizontal/vertical scrollbars, elastic overscroll, theme wipe,
  odometer, text decode, drag lift, avatar fan-out, toast stacks, search, pagination, sliders,
  and date controls.
- `ParticleLogo.tsx` is the canvas particle logo experiment using
  `public/logo/access-logo-particles.png`.
- `src/app/not-found.tsx` and `src/app/route-not-found/` provide the themed lost-level page.
- `src/app/[slug]/route.ts` resolves short links through D1. A miss fetches
  `/route-not-found?from=<path>` and serves it with status 404 and `x-robots-tag: noindex`.
  Do not add a catch-all page route that competes with this link shortener.

Historical browser evidence for these experiments is recorded in `docs/PROGRESS.md` and
older temporary probes. It is not evidence for the latest production-page changes. No UI checks
were run for the production migration.

## Accessibility preferences

The floating accessibility button opens a native settings dialog. Preferences use browser storage and restore through `src/lib/init-prefs.ts`. The page content and footer support 100–200% scaling. Pixel Plaza keeps its own canvas zoom. English and Filipino cover settings, homepage, navigation, account controls, footer and announcement controls. Other pages and officer-written posts retain their original language. Test restoration with `node --test scripts/accessibility.test.mts`. Keyboard, screen reader, mobile reflow and visual contrast checks remain with the user.

## Officer CMS Portal completed

Pixel Plaza (`/place`, About Us menu) uses `/api/place` and migrations `012`, `013` and `015`. Anyone can view the 3000×2000 board. The client loads the shared board in batches, then requests changes with `?since=<cursor>` every three seconds while visible. DLSU users can place one pixel every 30 seconds. White clears a pixel. This route uses a full-screen canvas with floating controls instead of the shared navbar and footer. Drag to pan and tap the coordinates for precision controls.

All Officer CMS modules are live locally under `/cms` and `/officers/*`, each with its own
distinct 8-bit theme, sidebar-mode spacing alignment (`padding-left: calc(18rem + 1.5rem)`),
migration-playground `ButtonActions` keys (`terrain.svg` / `lava.svg` / gold-pin navy),
stepped `.socket` + `.tag` inputs, `noValidate` inline validation, and `@media (max-width: 640px)`
mobile layouts. No CMS subpage includes a `← CMS Hub` link; navigation uses the CMS navbar.

- **CMS Navbar & Access Gating** (`src/components/site/navConfig.ts`, `SiteNavbar.tsx`):
  - Switches to `CMS_NAV_CONFIG` on `/cms`, `/cms/*`, `/officers`, `/officers/*`.
  - Hides **Database** (`/officers/database`) in both `/cms` and the CMS navbar unless signed in as `access@dlsu.edu.ph`.
  - Hides the **Members** dropdown on the main site when signed out (`/members/*` is auth-gated).
- **Announcements** (migration `014`). Officers manage drafts, schedules and optional pop-ups at `/officers/announcements` under Content. The form uses the officer’s local time. Events default to `/events/upcoming`. Visitors can find the public board at `/announcements` under Events. Public pages refresh once per minute while visible. Pop-ups exclude the board, CMS and playground. Dismissal lasts per browser until an officer revises the post. Run `node --test scripts/announcements.test.mts` for isolated API tests.
- **Dashboard Hub** (`/cms`, `src/app/cms/page.tsx`): Live D1 counts and module cards.
- **Link Shortener — Warp Relay Switchboard** (`/officers/link-shortener`): 5s live hit polling, edit modal, officer display name (`created_by_name`), custom 8-bit sort dropdown, inline URL validation.
- **Reviewers & Resources — Arcane Library** (`/officers/resources`, `src/lib/cpeCourses.ts`, `src/lib/googleDrive.ts`): 43 CpE major courses with fuzzy autocomplete, external HTTP(S) links (migration `011` distinguishes pasted URLs from managed files), direct Google Drive upload/edit/override (`COURSE_YY-YY-T#_TITLE.ext`), per-A.Y. wooden bookshelves sorted newest first, animated 8-bit Volume Inspection overlay, and auto-archive for non-current A.Y.
- **Events & Registration — Festival Stage & Live Check-In Desk** (`/officers/events`, `src/lib/googleWallet.ts`):
  - Horizontal calendar lineup rail, live check-in desk, camera QR scanner (`BarcodeDetector`), CSV attendance export, and Google Wallet RS256 `savetowallet` tickets (reuses Drive service account; requires `GOOGLE_WALLET_ISSUER_ID`).
  - 3-tab editor modal (**Event Details**, **Posters**, **Description**), custom `PixelDatePicker` and `TimeSelect` popover (both main date/time and additional sessions), rich description editor with Full Page mode, `spiritual` category, and Drive pub uploads.
  - All event pub containers and hints are sized for **1080 × 1350 px (4:5 portrait)**.
- **Members, Officers & Alumni — RPG Guild Hall** (`/officers/members`):
  - Tabbed **Members / Officers / Alumni** wings with avatar-badge roster cards, live search, CSV export, and Migration EntryForms Add/Edit modal with **Live Guild Badge** preview, 8-bit status chips, and Alumni Featured toggle.
  - Structured **Officer role selection**: `President`, `EVP` (`Internals`, `Externals`, `Operations`), `Committee` (`Academics`, `HR`, `Promotions`, `Logistics`, `Documentation`, `Finance`, `Affiliations`, `Events`, `Alliances` × `Vice President`, `Assistant Vice President`, `Junior Officer`, `Committee Officer`), and `Other`.
  - **Committee** field removed from the Members tab (cards, modal, CSV export).
  - **Root account protection**: `access@dlsu.edu.ph` cannot be deleted (UI locked as `Root`; API returns `403`) or have its email changed (`403` / `readOnly`).
  - **Per-Academic-Year auto-archiving** (`database/010_add_directory_academic_year.sql`, `src/lib/academicYear.ts`, `src/lib/requireOfficer.ts`): `members` and `officers` carry `academic_year`, `archived`, and `UNIQUE(email, academic_year)`. During the next AY (starts September), prior-AY rows auto-archive on `GET` (excluding root `access@dlsu.edu.ph`), allowing members/officers to be re-enlisted for the new AY. Officer auth checks require `archived = 0` (or root email).
- **Analytics Dashboard — Mission Control CRT** (`/officers/analytics`): Live D1 KPIs and segmented pixel bar meters for top short links, recent events turnout, resources by category, and members by status.
- **Database Center — Mainframe Vault Core** (`/officers/database`, `/api/officers/database/export`): Restricted to `access@dlsu.edu.ph` (redirect to `/cms` on page, `403` on API), displays D1 schema inventory cards and `<Link prefetch={false}>` JSON backup download.
- **Reusable 8-bit Confirm Dialog** (`src/components/ui/ConfirmDialog.tsx`, `ConfirmDialog.module.css`): Replaced all browser `confirm()` calls in Events, Link Shortener, Resources, and Directory CMS.

## Member features and publishing

On 2026-12-30, all 20 open issues in accessdlsu/website received implementation notes and were marked Done. This reflects local implementation. The changes have not been pushed or deployed. Before deploying, verify each remote schema and apply only missing migrations in order.

- `016` supports DLSU chat rooms and discussions at `/members/community`. Peer tutoring at `/academics/mentorship` reveals Discord links only to hosts and participants. Feeds cap at 100 items.
- `017` supports one response per current-year member at `/members/polls`. Officers manage single-choice voting and written feedback at `/officers/polls`. Responses are linked to accounts in storage.
- `018` powers `/blog` and `/academics/projects` with sharing controls. Officers manage publication at `/officers/posts`.
- `019` supports challenges at `/events/competitions`. Officers review evidence at `/officers/challenges`. Approval grants points, a badge and a private printable certificate.
- `020` limits Ace to 10 attempts per account each UTC day. `/academics/ace` sends prompts to Workers AI using the AI binding for questions or five-question practice exams. Provider calls were mocked in tests.
- `021` supports personal public GitHub PR tracking at `/members/contributions`. Tracking does not establish authorship.
- `022` adds private profile settings, opt-in directory listing and coursework planning at `/members`. The dashboard also shows event registrations and earned awards.
- Registration forms refer to built-in event sign-ups. The server checks capacity at insert time.
- The root CMS JSON export covers selected tables. It excludes personal planners, profiles, contribution trackers, poll answers and usage counters. Use a full D1 backup for recovery.

## Authentication, data, and deployment contracts

- Google OAuth is restricted to `@dlsu.edu.ph` in `src/lib/auth.ts`.
- `src/proxy.ts` gates `/members/*` and `/officers/*`. Officer pages separately verify
  privilege through the D1 `officers` table (`archived = 0` or `access@dlsu.edu.ph`); login alone is not officer authorization.
- D1 access goes through `getDB()` in `src/lib/db.ts`. Never read `process.env.DB`.
- `database/001–022` migrations are authoritative. `init_db.sql` contradicts them.
- **D1 migration status**:
  - Local (`access_dlsu_db --local`): `001`–`022` applied.
  - Remote (`access_dlsu_db_staging` & `access_dlsu_db`): `005`–`006` applied. **`007` through `022` still need to be applied with `--remote` before deploying.**
- Schema changes require manual D1 migration to both `access_dlsu_db_staging` and
  `access_dlsu_db`; code edits alone do nothing.
- Pushing `test` deploys staging. Pushing `public` deploys production. Run `npm run preview`
  before a manual deploy and verify staging before promotion.
- The Workers free plan limits remain binding. See `AGENTS.md` and Cloudflare optimization docs.
- Do not expose `.env.local`, auth secrets, Drive credentials, or Cloudflare tokens.

## Package status

Fresh checks in `ui\` on 2026-12-30:

- `node node_modules/typescript/bin/tsc --noEmit` — passed.
- `npm run build` — passed; `dist\index.js` 346.89 KB plus a 709.32 KB source map.
- `npm run build:registry` — `registry.json: 49 items`.
- `npm run check:conventions` — passed, 59 component files.

The package barrel has 50 `export *` lines. New uncommitted work includes feedback, overlays,
forms, data display, motion primitives, badges, avatars, project/resource cards, and supporting
lib code. Its README describes the package structure and motion behavior.

The package and website kit have drifted. Reconcile exports, props, fonts, and ownership before
making either repository the single runtime source. The README still describes some cleared
shell slots historically; inspect source and exports for current truth.

## Latest website checks

The issue implementation pass passed `npm run build`, TypeScript, scoped ESLint and 19 non-UI tests via `node --test scripts/*.test.mts scripts/test-ace-api.mts`. The production build no longer starts the local Cloudflare development proxy. The local D1 schema and dashboard queries were checked. Live OAuth, Discord, GitHub PR retrieval, social sharing, Workers AI, assistive technology, browser behavior and production Workers remain unverified.

### Earlier checks

Run from `website\`:

```bash
node node_modules/typescript/bin/tsc --noEmit
npx eslint src/app/academics/resources src/app/about-us src/app/academics/projects src/app/academics/tutorials src/app/academics/mentorship src/app/events src/app/members src/components/home src/components/site src/components/ui/placeholder src/components/ui/page-header src/components/ui/section-header src/components/page-layout.tsx src/app/template.tsx src/app/page.tsx
git diff --check
```

All passed after the Officer CMS Portal updates (with `src/app/cms`, `src/app/officers/*`, `src/app/api/officers/*`, `src/components/ui/ConfirmDialog.tsx`, `src/components/site/SiteNavbar.tsx`, `src/lib/academicYear.ts`, and `src/lib/requireOfficer.ts` all exiting `0` on both `node node_modules/typescript/bin/tsc --noEmit` and `node node_modules/eslint/bin/eslint.js`). Static asset checks found no missing archive or partner images. Node test scripts have since been added.

Note on local Windows Miniflare: `MiniflareCoreError: CreateDirectory: #5 Access is denied.; path = miniflare-email-store` is resolved when running `npm run dev` by redirecting `TEMP` and `TMP` to `d:\Dev\Projects\ACCESS\website\.wrangler\tmp`.
`next build` does not typecheck. A successful local build would not prove Workers bindings or
deployment health.

## Next steps

1. Apply pending D1 migrations **`007`, `008`, `009`, and `010`** to both `access_dlsu_db_staging` and `access_dlsu_db` via `--remote` before deploying.
2. Configure `GOOGLE_WALLET_ISSUER_ID` in Worker env/secrets if enabling live Google Wallet passes (Drive SA email/private key are reused automatically).
3. Let the user review the CMS pages and main site in the browser. Fix reported visual or interaction issues without adding unsolicited UI verification.
4. Replace cropped conveyor logos with official originals and correct inferred names if needed.
5. Audit old `header.tsx`, global glass/navbar CSS, and website UI duplicates after all callers are moved. `AGENTS.md` still describes the older glass design system and needs a deliberate update once the new system is approved.
6. Reconcile `website\src\components\ui` with `ui\src\components\ui`, including deleted package shell components and the experimental alias/source directives.
7. Run `npm run preview` and staging checks before promoting `test` to `public`.
8. Commit only after the user authorizes it. Keep website and package changes in their own repositories and preserve unrelated dirty work.

## Operational gotchas

- Use `http://localhost:3000` for the intended local preview. A port can be occupied by an
  HTTPS-only listener; inspect before starting or restarting a server.
- `npm run typecheck` first regenerates `env.d.ts` through `cf-typegen`. On this machine the npm
  script previously failed to find `tsc` on PATH; the direct Node invocation above works.
- Next 16 removed typecheck from `next build`. Always run TypeScript explicitly.
- Tailwind v4 has no config file. Utilities missing from kit components may indicate a broken
  `@source` path rather than a bad class name.
- Windows watchers can cause intermittent `ReplaceFileW … EIO (Win32 1175)` edit failures.
  Retry or shorten the patch anchor.
- `/officers/` is the real route. The historic `/offcers/` spelling is incorrect.
- Historical local route smoke results and auth checks are in older progress notes. They do
  not verify the current shared navbar, D1 state, Google flow, or deployment.

## Website UI and accessibility pass

Shared pixel controls, navigation and account actions now extend across the CMS, member tools, community, posts, announcements, events, Ace and Pixel Plaza. Tutorials reuse the resource library. Event listings use published records and Manila calendar dates through the end date. The officers page shows archived 21st team credits. Signed-in DLSU members can see featured alumni names, batches, roles, companies and bios.

Production build, TypeScript, scoped ESLint, 19 tests and event query fixtures passed. Visual and interaction checks remain with the user. No commit or deployment.
