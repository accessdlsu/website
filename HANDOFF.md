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

## Authentication, data, and deployment contracts

- Google OAuth is restricted to `@dlsu.edu.ph` in `src/lib/auth.ts`.
- `src/proxy.ts` gates `/members/*` and `/officers/*`. Officer pages separately verify
  privilege through the D1 `officers` table; login alone is not officer authorization.
- D1 access goes through `getDB()` in `src/lib/db.ts`. Never read `process.env.DB`.
- `database/001–004` migrations are authoritative. `init_db.sql` contradicts them.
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

Run from `website\`:

```bash
node node_modules/typescript/bin/tsc --noEmit
npx eslint src/app/academics/resources src/app/about-us src/app/academics/projects src/app/academics/tutorials src/app/academics/mentorship src/app/events src/app/members src/components/home src/components/site src/components/ui/placeholder src/components/ui/page-header src/components/ui/section-header src/components/page-layout.tsx src/app/template.tsx src/app/page.tsx
git diff --check
```

All passed after the production migration. Static asset checks found no missing archive or
partner images. No automated test framework exists.

`npm run build` was attempted and stopped before compilation with:

```text
MiniflareCoreError [ERR_RUNTIME_FAILURE]
CreateDirectory: #5 Access is denied.; path = miniflare-email-store
```

This is the known local Windows Miniflare problem, not a reported TypeScript or lint failure.
`next build` does not typecheck. A successful local build would not prove Workers bindings or
deployment health.

## Next steps

1. Let the user review the new homepage and main pages in the browser. Fix reported visual or
   interaction issues without adding unsolicited UI verification.
2. Replace cropped conveyor logos with official originals and correct inferred names if needed.
3. Continue moving migration specimens into real pages only where real content and behavior
   exist. Prioritize officer tools and the link-shortener interface; do not turn demo records
   into production data.
4. Audit old `header.tsx`, global glass/navbar CSS, and website UI duplicates after all callers
   are moved. `AGENTS.md` still describes the older glass design system and needs a deliberate
   update once the new system is approved.
5. Reconcile `website\src\components\ui` with `ui\src\components\ui`, including deleted
   package shell components and the experimental alias/source directives.
6. Resolve the Miniflare email-store permission issue, then run the site build, OpenNext preview,
   and staging checks. No current production migration has been deployed.
7. Commit only after the user authorizes it. Keep website and package changes in their own
   repositories and preserve unrelated dirty work.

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
