# AGENTS.md — ACCESS DLSU Website

The official website of ACCESS DLSU (Association of Computer Engineering Students, De La Salle University). Central hub for events, academic resources, officer directory, and member benefits. Users: members (CpE students), officers (content management/analytics), general public.

**Stack**: Next.js 16 + React 19, TypeScript 6 (7-ready, see `docs/upgrades/`), TailwindCSS v4, Cloudflare Workers (D1 + opennextjs-cloudflare), NextAuth v5 (Google OAuth).

Use this file for repository instructions. Read `docs/HANDOFF.md` for current work and `docs/PROGRESS.md` for history. Verify older notes against the working tree.

- Use FastSH for local commands. Preserve unrelated work in both the website and sibling UI repository.
- Use parallel agents for independent implementation tasks when available.
- The user handles visual testing. Skip browser interaction, screenshots and automated UI checks unless explicitly requested.
- Keep commits, pushes, deployments and remote database changes within the user's explicit authorization.

## Commands (npm only, Node 24)

```bash
npm install        # install dependencies, including the local ACCESS UI package
npm run dev        # starts Next.js with scripts/dev-temp.mts on localhost:3000
npm run build      # production Next.js build
npm run typecheck  # regenerate Cloudflare types and run tsc --noEmit
npm run lint
node --test scripts/*.test.mts scripts/test-ace-api.mts
npm run preview    # opennextjs-cloudflare build + preview (use before deploy)
npm run deploy     # opennextjs-cloudflare build + deploy
npm run cf-typegen # regenerates env.d.ts after wrangler.jsonc binding changes (env.d.ts is gitignored, like next-env.d.ts)
```

Use Node’s built-in test runner. For a quick check with existing binding types, run `node node_modules/typescript/bin/tsc --noEmit`. Run scoped ESLint and `git diff --check` before handoff.

## Branches & deployment (repo reality)

- Push to `test` → auto-deploys staging (`wrangler deploy --env staging`, staging.accessdlsu.com).
- Push to `public` → auto-deploys production (accessdlsu.com). Both via `.github/workflows/deploy.yml`.
- `old-test` / `old-public` are archived branches. CONTRIBUTING.md's `dev`/`main` flow is outdated — there is no `dev` or `main`.
- `npm run preview` before any manual `npm run deploy`. Verify on staging (`test`) before promoting to `public`.
- CI env: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (GitHub secrets). No lockfile → CI uses `npm install`, not `npm ci`.

## Env

Copy `.env.example` → `.env.local`: `AUTH_SECRET` (`openssl rand -base64 32`), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_URL=http://localhost:3000`. Production `AUTH_URL`/`AUTH_TRUST_HOST` live in `wrangler.jsonc` (`staging` env too), not `.env`.

## Architecture (what agents get wrong)

- Path alias `@/*` → `./src/*`. Fonts (Poppins 700 brand / Manrope 400–700 UI) load in `src/app/layout.tsx` as CSS vars `--font-poppins` / `--font-manrope` — always use the vars.
- Cloudflare bindings: D1 via `getDB()` from `src/lib/db.ts` (wraps `getCloudflareContext()`; generated binding types are optional, so never destructure `env.DB` directly). Never `process.env.DB`. `initOpenNextCloudflareForDev()` in `next.config.ts` makes this work in dev — don't remove.
- Apply numbered SQL migrations in `database/` in order. The current sequence ends at `022_member_workspace.sql`. The legacy `init_db.sql` is incomplete. Track local, staging and production migration status separately.
- Google OAuth and route protection live in `src/lib/auth.ts` and `src/proxy.ts`. Use `requireOfficerOrRedirect()` for officer pages and `requireOfficerApi()` for APIs from `src/lib/requireOfficer.ts`. Preserve active academic year and archive checks.
- Public routes, the member workspace, `/cms` and `/officers` live under `src/app/`. Keep server-side access checks on private data and mutations. Short links resolve through `/[slug]`.

- Sitemap: `scripts/generate-sitemap.mts` runs as wrangler `build.command` — keep it working when routes change. (fallow flags it "unused"; it's not.)
- OpenNext emits `.open-next/worker.js` and `.open-next/assets`. Keep D1 and Workers AI bindings aligned in the production and staging sections of `wrangler.jsonc`. Local AI calls can use remote resources.

## Design system

- Follow the ACCESS green pixel-art design. Use Manrope for body copy, Poppins for branding and Press Start 2P sparingly for short labels. Use CSS font variables from `src/app/layout.tsx`.
- Find interactive examples at `/playground/ui` and navigation examples at `/playground/navbar`. Keep the gallery in sync with new components. The playground stays out of the sitemap.
- Reuse `@accessdlsu/ui` components such as `Switch` and `Select`, website primitives in `src/components/ui/` and shared actions in `src/components/site/PixelControls.module.css`. The sibling UI repository is packaged as a local tarball under `vendor/`. Rebuild and repack it when updating the library. Keep clean website installs independent of sibling paths.
- Preserve keyboard focus, 44px touch targets, reduced motion, high contrast and text scaling through 200%. Keep preference keys aligned between `src/lib/init-prefs.ts` and `AccessibilitySettings.tsx`.
- Maintain English and Filipino copy in translated surfaces. Keep CMS menus visually distinct from public navigation. Resource cards use real course data and CSS themes without illustrations.

## Conventions

- Files: `PascalCase.tsx` for components, `camelCase` otherwise, `kebab-case` routes. Route is `/officers/` — spelling matters (historic typo `/offcers/`).
- Branch/commit: Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- Components `"use client"` when interactive; ARIA labels on interactive elements, `aria-hidden` on decorative icons.
- Icon imports from `lucide-react` stay tree-shakeable (`optimizePackageImports` set; see `docs/upgrades/`).
- Line endings: LF everywhere (`.gitattributes`). Don't generate `.md` files unless instructed.
- Tooling available: `codegraph` (index in gitignored `.codegraph/`, run `codegraph init -i` if missing) and `fallow` (dead-code/duplication scan; 2 documented false positives: `eslint-config-next`, sitemap script).

## Gotchas

1. **Free plan only**: the site runs on the Workers **free** plan — no Queues, 10 ms CPU/request (watch the `pdf-lib` route), D1 100k writes/day, KV 1k writes/day. Any new binding/route must fit free limits (numbers: `docs/cloudflare-optimization.md`).
2. A successful Next.js build does not verify Worker bindings. Use `npm run preview` for Worker runtime checks.
3. Tailwind v4 (`@import "tailwindcss"`, `@tailwindcss/postcss`) — no `tailwind.config.js`; globals.css custom classes can override utilities.
4. NextAuth v5 is beta; API surface can shift on package bumps.
5. React 19 / Next 16: async APIs (params, searchParams are Promises; sync access fully removed) — follow existing page patterns.
6. DB changes need wrangler D1 migration on the real DB — staging (`access_dlsu_db_staging`) and production (`access_dlsu_db`) are separate databases; apply only to the authorized environment.
7. Browserslist: `defaults, Safari >= 14` — keep `-webkit-backdrop-filter` prefixes.
8. npm install-scripts: `allowScripts` in package.json must stay unpinned (`workerd`, `esbuild`, `sharp`, `@tailwindcss/oxide`, `unrs-resolver`) — pinned entries break CI on version drift since there is no lockfile.
9. `npm run lint` flags the new react-hooks v6 rules (`set-state-in-effect`, refs-during-render) — fix patterns, don't disable rules.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
