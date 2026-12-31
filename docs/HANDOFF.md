# HANDOFF — ACCESS Website

Read this first for current contracts. See [PROGRESS.md](PROGRESS.md) for history. Verify older notes against the working tree.

## Repositories and working rules

- Website: `D:/Dev/Projects/ACCESS/website`, branch `test`, pushed HEAD `b2219c6`. Pushing `test` deploys staging.
- UI package: `D:/Dev/Projects/ACCESS/ui`, branch `main`, HEAD `33d359b`. It is an independent repository.
- Preserve uncommitted work in both repositories. Use npm in this workspace, never pnpm.
- Use FastSH for shell commands. Use parallel agents for independent implementation.
- The user handles visual testing. Skip browser interaction, screenshots and automated UI checks unless requested. Static checks and builds are allowed.
- Commits, pushes, deployments and remote database changes require explicit authorization.
- Design uses ACCESS green, original 8-bit artwork, readable typography, stepped motion, and responsive navbar/sidebar layouts.
- Do not invent events, members, statistics, partners or official assets. Resource-card illustrations were rejected.
- OG Ace is `Ace({ index: 0 })`. Profile pictures use `headOnly`. Do not replace Ace with the rejected cat-like mascot.

## Current implementation

Shared navigation, footer, command search and accessibility settings are in place. Locales cover English, Filipino, Simplified Chinese and Traditional Chinese in `src/lib/locales/`. Browser-default detection is supported. ACCESS remains untranslated.

The account pop-up checks `/api/officers/check` when opened. Display roles are privately cached for 60 seconds. Authorization still checks D1.

Immersive pages cover Home, About, Events airport, Competitions, Announcements, Blog, Alumni, Polls, Bingo, DP Blast, Pixel Plaza, Grand Library, Tape Vault, Grand Museum and Study Hall.

All real pages now use unique, page-themed auth gates. Deprecated `AuthLockNotice` remains only in `src/app/playground/ui/Gallery.tsx` (component showcase) and `src/components/ui/feedback/*` (library definition).

### Uncommitted session updates (2026-12-31)

- **ACCESS Plaza presence pop-up (`/members/community`)**: `Plaza.tsx` and `Plaza.module.css` — rebuilt the `0 visible` pop-up into an 8-bit Town Register / Sign-In Book using `@/components/ui/Rocker` (`LanternSprite`), `QuietLampArt` for `0 visible`, stepped pixel caret, and outside-click + `Escape` dismissal.
- **Polls & Surveys (`/members/polls`)**: `VotingHall.tsx`, `VoterPass.tsx`, `Ballots.tsx`, `PollForm.tsx`, `polls.module.css`, and `page.tsx` — ACCESS Civic Arcade / Voting Hall with day/night windows, Poll Clerk OG Ace, periodically peeking hidden Ace (stands on the floor outside the left booth once found), collapsible Voter Pass (Civic Ranks, 5 milestone stamps, 4 stub ink colors), punch-card radios, perforated `I VOTED` tear-off stubs, and bespoke Voting Machine / Parchment Ballot Slip `Select`.
- **Alumni Network (`/members/alumni`)**: `Directory.tsx`, `directory.module.css`, and `page.tsx` — 2-column 8-bit LinkedIn layout with sticky left rail (Network Pulse, Network Scout 4-badge tracker, Top Industries/Skills, Explore ACCESS), interactive `SkylineBanner` with rooftop OG Ace + peeking hidden Ace, `#MENTOR` badge & bookmarking, expandable Companies/Batches cards, full profile `<dialog>`, and Executive Rolodex `Select` dropdowns (gold for Batch, sky blue for Industry).
- **Grand Library (`/academics/resources`)**: `LibraryHall.tsx`, `LibraryHall.module.css`, `library-wall.svg`, `ResourceLibrary.tsx`, and `resources.module.css` — 8-bit Reading Room hero with Librarian OG Ace & hidden stack Ace, collapsible Study Desk, immersive repeating bookshelf wall, Walnut & Brass Card Catalog with custom Library `Select`, `Cards` vs `Shelves` view toggle, theme-matched `.pinBtn`, 8-color hardcover CSS book spines (no card illustrations), **B1 · The Basement Archives** separating past academic years, and custom Circulation Desk / Library Borrower's Card auth gate replacing `AuthLockNotice`.
- **Ace & Mock Exams removed**: deleted `src/app/academics/ace/`, `src/app/api/academics/ace/`, and `scripts/test-ace-api.mts`; cleaned references in `src/components/site/navConfig.ts`, `src/app/members/page.tsx`, `src/app/academics/resources/ResourceLibrary.tsx`, `src/components/site/QuestIcon.tsx`, and `src/lib/locales/zh-Hans.json` / `zh-Hant.json`.
- **Tutorials (`/academics/tutorials`)**: `TapeVault.tsx`, `TapeVault.module.css`, `tape-wall.svg`, and `page.tsx` — asymmetric split-screen CRT TV + Hi-Fi VCR console & vertical VHS rental spine rack, working power collapse, channel-switch static burst, spinning spoked VCR reels, Ace broadcast studio corner, custom CRT OSD toast, custom Member Rental Pass auth gate, custom CRT tracking loader, VCR `Select`, and Mystery Tape `#00`.
- **Bingo (`/bingo`)**: `Bingo.tsx` and `bingo.module.css` — replaced deprecated `AuthLockNotice` with a bespoke Bingo Hall Admission Booth / Ticket Gate (`.ticketBooth`) matching Bingo's violet/gold arcade palette.
- **Project Gallery (`/academics/projects`)**: `MuseumHall.tsx`, `page.tsx`, and `museum.module.css` — full-bleed Grand Classical Greek Museum (Acropolis Parthenon hero with Daylight / Night at the Museum toggle, 6 fluted white marble columns with Ionic capitals, animated clouds/dove/braziers/fireflies, 4 interactive Ace curators/guests with dialogue nameplate, Explorer Pass persisted in `access-museum-pass` tracking 3 hidden relics + wax-seal exhibit stamps, CSS fluted white marble colonnade pillars, Greek meander frieze, and Rotunda single-exhibit view).
- **Peer Tutoring / Study Hall (`/academics/mentorship`)**: `page.tsx`, `Classroom.tsx`, and `Classroom.module.css` — removed silent `redirect("/")` so signed-out visitors can open the page and see a custom DLSU Student ID & Hall Pass Gate (`/api/academics/mentorship` polling stays gated behind `signedIn`); full-bleed animated Room 204 classroom with browser-local day/night windows, gliding paper airplane, clickable chalkboard cycling 5 CpE lessons, clickable brass wall bell, interactive Ace cast + peeking Ace behind textbooks (nested `<g>` transforms), Honor Roll & 4 collectible stickers persisted in `access-classroom-stickers`, visual pixel chair seat rows on real tutoring desks, 25m/5m Pomodoro desk timer, and Quick CpE Flashcard flip.

### Member directory

- `/members/directory` provides a trading-card binder, page turns, filters, search, list view, inspection and own-card PNG export.
- Current-academic-year active, unarchived CMS `members` rows determine membership and names.
- DLSU email matching is case-insensitive. `directoryCards` does not return emails.
- Program and bio are optional through `member_profiles.listed`.

### Officer HQ

- `/members/officers` provides an explorable skyscraper, elevator, nine departments, executive floors, reception and Hall of Legends.
- `publish_card` controls inclusion.
- `src/app/members/officers/roster.ts` maps CMS titles and legacy abbreviations.

### ACCESS Plaza

- `/members/community` provides an interactive town, passport stamps, accessories, emotes and hidden OG Ace.
- `database/029_plaza.sql` adds places, replies and reactions.
- Old rooms map to `campfire`; old discussions map to `board`.
- Café, arcade and campfire are rooms. Library, workshop and board are threads.
- Post Office delivers replies to owned posts, owned-topic activity and full-name mentions.
- Reactions are heart, cheer and star. Ace stickers remain editable text tokens.
- Member cards require active CMS membership. Optional details honor listing settings.
- Existing moderation and deletion behavior is preserved.
- Peer tutoring remains separate and keeps its Discord visibility rules.

### Live Plaza

- `src/lib/plazaHub.ts` contains the Durable Object for change, presence and typing events.
- D1 API stores message bodies.
- `PLAZA` binding and `plaza-v1` migration are configured in `wrangler.jsonc`.
- `worker.ts` authenticates WebSocket upgrades.
- Each open page uses one socket. Room changes update its watch target.
- Presence is off by default. Hidden users do not broadcast.
- Development fallback uses `src/app/api/members/community/live/route.ts` and `BroadcastChannel`.
- Local migration `029` is applied. Staging and production still need it.

### GitHub contributions

- `/members/contributions` shows shared GitHub activity. Latest Commits contains the 30 newest unique commits across all branches.
- GitHub App configuration uses `GITHUB_APP_ID`, `GITHUB_APP_INSTALLATION_ID` and the full PEM in `GITHUB_APP_PRIVATE_KEY`. No client secret is needed. Never commit keys.
- `ACCESS_PUBLIC_GITHUB_TOKEN` is the development fallback.
- `githubApp.ts` signs the JWT and renews installation tokens.
- `activityCache.ts` stores the shared D1 `github_activity` snapshot.
- Development refreshes every 30 seconds through `instrumentation.ts`.
- Production uses a one-minute cron in `worker.ts`, with a second refresh inside each minute.
- Open contribution pages refresh every 30 seconds from the shared snapshot.
- The last good snapshot is retained on failure.
- Remote secrets, migration and deployment were not performed.

## Preserved contracts

- Numbered migrations are authoritative. `init_db.sql` contradicts them.
- Access D1 through `getDB()`, never `process.env.DB`.
- Google OAuth is restricted to `@dlsu.edu.ph`.
- Officer authorization requires an unarchived D1 officer row or root `access@dlsu.edu.ph`.
- Root cannot be deleted or change email. Database Center is restricted to root.
- Events use Google Wallet RS256 where configured. Event pub images target 1080×1350, a 4:5 ratio.
- Migrations `017` through `028` cover polls, posts/projects, challenges, Ace, contributions, workspaces, poll settings, alumni profiles, DP frames/uploads, card editions and broadcasts.
- Historical notes report implementation notes on all 20 then-open GitHub issues. Verify the tracker before calling remote work complete or deployed.
- Earlier remote inspection found only `005` and `006` recorded on both remotes. This may be stale. Inspect both remotes and apply every missing migration through `029` in order before deployment.
- Pushing `public` deploys production. Verify staging first.
- Keep `.env.local`, OAuth settings, Drive settings, PEM keys and Cloudflare secrets private.

## Latest verification

Uncommitted session changes (2026-12-31, awaiting user visual review before commit/push):

- `rg -n "AuthLockNotice" src/app/` confirmed only `src/app/playground/ui/Gallery.tsx` (lines 323, 376) still references it.
- `node node_modules/typescript/bin/tsc --noEmit` passed (0 errors; fixed `published_at: string | null` on `RotundaExhibit` in `src/app/academics/projects/MuseumHall.tsx`).
- Scoped `eslint` passed with 0 errors and 0 warnings across `src/app/academics/projects`, `src/app/academics/mentorship`, `src/app/academics/resources`, `src/app/bingo`, and earlier edited directories.
- `node --test scripts/*.test.mts` passed (51/51 after removing `scripts/test-ace-api.mts`); targeted rerun of `scripts/access-posts.test.mts scripts/community-016.test.mts` passed (6/6), and `scripts/bingo.test.mts` passed in the prior run (11/11 combined).
- `git diff --check` passed (only CRLF→LF informational warnings on pre-existing files).
- Dev server was restarted outside the sandbox on `http://localhost:3000` (`http://100.85.1.19:3000`). No browser testing, commits, pushes, or deployments were performed.

After the six-commit push through `b2219c6`:

- 52 tests passed with `node --test scripts/*.test.mts scripts/test-ace-api.mts`.
- TypeScript passed.
- `node node_modules/eslint/bin/eslint.js src worker.ts scripts` passed.
- `npm run build` passed.
- Production and staging Wrangler dry runs passed.
- Two local Miniflare WebSocket clients verified change/typing delivery and hidden-user privacy.
- Local D1 has Plaza tables and no unassigned community topics.
- Earlier UI package checks passed: TypeScript, build, 49-item registry and conventions.
- No browser testing was performed. Live OAuth, deployed Durable Objects, remote migrations/bindings and visual behavior remain unverified.

## Operations and next steps

- Development server: `http://localhost:3000`. Inspect the listener before restarting it.
- `scripts/dev-temp.mts` redirects TEMP and TMP to `.wrangler/tmp`, avoiding Windows Miniflare email-store access errors.
- Next 16 build does not typecheck. Run `tsc --noEmit` explicitly.
- `npm run typecheck` regenerates `env.d.ts`. Direct `tsc --noEmit` avoids machine PATH issues.
- Tailwind v4 has no config file.
- Windows watcher `ReplaceFileW … EIO (Win32 1175)` errors are intermittent.
- Correct route is `/officers/`, not `/offcers/`.
- Next: inspect remote migrations, configure GitHub App secrets, deploy staging, then verify OAuth, GitHub refresh and Plaza sockets before user visual review.
- Later: reconcile the website UI kit with the sibling package and audit old navbar/header CSS.
