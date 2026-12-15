# App reference

Navigation reference migrated from AGENTS.md. Source files and configuration are authoritative for current implementation details.

## Commands

```bash
npm run dev          # start Vite dev server
npm run dev -- --host 0.0.0.0   # expose on local network (use device IP:5173)
npm run build        # production build (includes PWA/Workbox precache)
npm run preview      # preview production build locally
npm run lint         # ESLint (all files)
npm test             # run tests in watch mode (Vitest)
npm run test:run     # run tests once (CI mode) — use THIS for verification, not watch mode
npm run test:ui      # Vitest browser UI
npm run test:a11y    # axe WCAG 2.1 AA audit of every tab in all three themes (Playwright, builds first)
```

Run a single test file: `npx vitest run src/hooks/useProfile.test.js`

Add `?debug` in dev mode (`npm run dev`) to open the debug panel (shows localStorage state, reset buttons). Absent from production builds.

## What this is

**Apiario** — an offline-first PWA for beginner beekeepers. No backend, no account, no network required after first load. All content is static JSON bundled into the app. Fonts are self-hosted via `@fontsource` and precached by Workbox, so the app works fully offline from the very first visit. Target hosting: https://apiario.pages.dev/. See `docs/cloudflare-pages.md` for activation.

## Architecture

### App shell (`src/App.jsx`)
Single-page, tab-based. `ThemeProvider` wraps everything, then `LanguageProvider`, then `ErrorBoundary` wraps `ColonyDataProvider`, which wraps `AppContent`. `AppContent` reads `useColonyData()` (profile, Inspections and task log composed from the three slice hooks below, one merged `storage` error/retry, `removal`, `settle`) and passes props to screens; the profile's `onboardingDone` gates the onboarding flow. After onboarding, renders three tab screens plus two persistent overlays (BottomNav, BeeFab). There is no router: the shell composes `useNavigationHandoff` (see below) and renders whatever tab it reports.

### State model
- **Profile** (`useProfile`): localStorage under `apiario-profile`. Shape: `{ schemaVersion, hiveCount, climateZone, experience, onboardingDone, colonies[] }`. `schemaVersion` drives `migrateProfile()` on load and Backup restore. `experience` is a numeric level used to filter tasks. `colonies` is an array of `{ id, name, notes, createdAt }` objects managed via `addColony`, `updateColony` and `removeColony` on the hook; Colony data exposes only the first two, and deletes through `removal.remove`.
- **Locale** (`LanguageContext`): localStorage under `apiario-locale`. Defaults to `'de'`. `t()` resolves `{ de, en }` bilingual objects or passes plain strings through unchanged.
- **Theme** (`ThemeContext`): localStorage under `apiario-theme`. Values: `'a'` (Honeycomb, default), `'b'` (Field Notebook), `'c'` (Seasonal Light). Sets `data-theme` attribute on `<html>` for CSS variable cascade. `useTheme()` returns `{ theme, setTheme }`.
- **Context split convention**: each context is split into a primitive module (`src/context/*-context.js`, exports the raw `createContext(...)` only) and a provider module (`src/context/*Context.jsx`, exports the `*Provider` component). This keeps the provider file component-only, satisfying `react-refresh/only-export-components` and preserving Fast Refresh.
- **Task log** (`useTaskLog`): localStorage under `apiario-log`, a versioned collection (see below). Two entry types: `{ schemaVersion, id, type: 'task', taskId, taskName: { de, en }, completedAt }` (from season checkbox; legacy entries may lack `taskName`) and `{ schemaVersion, id, type: 'custom', text, date }` (free text). Capped at 500 entries. Exposes `completedTaskIds` Set for O(1) checkbox state lookup.
- **Versioned collections** (`versionedCollection` in `src/utils/persistedSlices.js`): Inspections and task-log entries each carry `schemaVersion` (`INSPECTION_SCHEMA_VERSION`, `LOG_SCHEMA_VERSION`, both 1), and so does the stored collection: `{ schemaVersion: 1, records: [...] }`. Version 0 is the bare array of unstamped records every build up to 2.8.0 wrote. Loading migrates each record with `migrateInspection` / `migrateLogEntry` (v0 to v1 adds only the stamp), then validates it with the current rules; it never rewrites storage, so the next ordinary write stores version 1. In memory a collection stays a plain array of stamped records; `encode` wraps it on every write. A collection or record from a newer version is refused with `storage_newer_version`, left untouched on disk, and blocks writes like any unsafe source. Adding an Inspection field means bumping the version and adding a migration step, never widening the v1 rules silently.
- **Season** (`useSeason`): pure derivation from current date + profile. Reads `src/data/seasons.json`, filters tasks by `minExperience`.
- **Inspections** (`useInspections`): localStorage under `apiario-inspections`, a versioned collection. Record shape (what `inspectionFromDraft` and `addInspection` record): `{ schemaVersion, id, colonyId, date, queenStatus, queenYear, broodPattern, honeyStores, population, temperament, varroa, treatment, harvest, notes, createdAt }`. `queenStatus` is `seen | eggs | larvae | not_seen`, `temperament` is `calm | normal | defensive`, the three scales are integers 0–5, `varroa` and `harvest` are non-negative numbers, `treatment` is a preset key (`none | varroa | feeding | queen`) or free text, and every field except `id` and `colonyId` may be null or absent. Records from 2.0.0–2.3.x lack `queenYear` and `harvest`. Exposes `addInspection`, `updateInspection`, `removeInspection`, `removeInspectionsByColonyId`, `getColonyInspections` (sorted newest-first), `getLatestInspection`. Colony deletion goes only through Colony data (`ColonyDataProvider` / `useColonyData()`, see `GLOSSARY.md`), whose private removal coordinates the Profile and Inspection changes with shared rollback/recovery; do not sequence the two durable removals independently. Deleting a Colony opens a 10 second undo window (`UNDO_WINDOW_MS`): the Colony and its Inspections are hidden from Colony data at once but stay stored, Undo simply clears the hiding, and the one `runStoredTransaction` runs only when the window ends. A second deletion commits the first; `pagehide` (reload, leaving the page) and `settle()` commit an open deletion too. Backup export and restore call `settle()` through `useBackupRestoreController`, which throws outside `ColonyDataProvider`, so screen tests that render Backup controls wrap the screen in the provider. Surviving a reload mid-window is out of scope: an app killed in the background keeps the Colony. Ordinary mutations reject structurally invalid data before changing state; Inspection forms retain rejected drafts and display de/en feedback.
- **Diagnosis** (`DiagnoseScreen`): tree traversal through `src/data/diagnosis.json`. Nodes keyed by ID; `type: 'outcome'` nodes are terminal. Accepts `inspections` prop; latest inspection auto-routes to a relevant node when queen/varroa/brood anomalies are detected. `useDiagnosisFlow` also exposes `back` (one question per press, disabled on the first) and keeps the walked path in `sessionStorage` (`apiario-diagnosis-path`, `src/utils/diagnosisPath.js`): a tab switch or reload in the same session restores the question and answers, Start over clears it, and a path that is not a valid walk of the current tree is discarded. Progress is path-based: `totalSteps` is the steps taken plus what remains only when every route onward has the same length, otherwise `null` (the screen shows the step count alone), so it never ends early or overshoots.
- **Navigation handoff** (`useNavigationHandoff`): owns the tab vocabulary (`NAV_TABS` — the single source BottomNav, voice commands and `?tab=` deep links read), the current tab, the pending next-action handoff with its monotonic selection id, the haptic tap and View Transitions API on every tab change, and the one "target no longer available" decision and notice. A handoff is dispatched once and consumed once: navigating elsewhere clears it, and the seasonal task scope a screen reports for a selection is kept for that selection only. The colony half of a target is judged against live records (a colony can be removed at any time); the task half against the scope reported when `SeasonScreen` consumed the handoff (a task only exists in the week on screen). App passes screens the seam's sanitised `handoff`, `handoffInspections` and `handoffColonyId`; no screen keeps its own copy of the decision.

### Content data
All human-readable strings in JSON are bilingual objects `{ "de": "...", "en": "..." }`. Structural fields (`id`, `urgency`, `type`, `next`, `callExpert`, `minExperience`) are plain values.

- `src/data/seasons.json` — keyed by season name. Each season: `{ label, icon, months, tasks[] }`. Tasks: `{ id, name, why, urgency, minExperience }`.
- `src/data/diagnosis.json` — flat map of node IDs. Question nodes: `{ type, question, options[] }`. Outcome nodes: `{ type, diagnosis, actions[], callExpert }`. Root node is `"root"`.
- `src/i18n/strings.js` — all UI strings as `{ de, en }` objects. Import as `import { strings as s } from '../i18n/strings'` and resolve with `t(s.key)`.

### Screen structure
- `SeasonScreen` — sticky header (theme A/B) or full-bleed seasonal hero (theme C), task cards with checkboxes
- `DiagnoseScreen` — branching wizard; runs `validateDiagnosisTree()` at module scope in dev (`if (import.meta.env.DEV)` in `src/screens/DiagnoseScreen.jsx`); dark background in theme C; `routeFromInspection()` maps latest inspection fields to a starting node (queenless / varroa-suspect / sick-brood)
- `InspectScreen` — top-level tab for all inspections across colonies, grouped by colony; uses `InspectionTab` internally
- `MyHiveScreen` — four-tab layout via `MyHiveTabStrip` (Colonies | Inspections | Log | Profile); tab strip lives in the sticky header of each theme branch
- `ColoniesSection` — named colony list with add / edit / delete; shows "last inspected" label per colony; "+ Inspect" shortcut opens `InspectionForm` overlay
- `InspectionTab` — all inspections for all colonies, grouped; `InspectionCard` renders one record with edit/delete; `InspectionForm` handles add/edit with `InspectionScaleInput` for 0–5 scales
- `LogSection` — Verlauf log with month grouping + custom entry form
- `ProfileSection` — hive count / climate / experience option groups + `ThemeSwitcher`; static bilingual About Apiario section below Data & backup with a GitHub creator credit link
- `Onboarding` — local step state machine (welcome → features → hiveCount → climateZone → experience → complete); see `src/screens/Onboarding.jsx`.

### Voice / hands-free
`useHandsFreeSession` owns command dispatch and session state; `useVoice` owns browser recognition lifetime. Listening is shown only after recognition starts. Unsupported recognition, start failures and natural termination stop the session with de/en inline Restart/Close feedback; permission failures retain the permission dialog. Intentional Stop stays quiet. Voice is a progressive enhancement; the app is fully usable without it.

### PWA / offline
`vite-plugin-pwa` with Workbox `generateSW` mode. App assets, JSON data, and font WOFF2 files are precached (the lazy `DiagnoseScreen` chunk is excluded by `globIgnores`); `npm run check:precache` enforces the size budget. Fonts are self-hosted via `@fontsource` packages imported in `main.jsx` — no CDN dependency. `registerType: 'autoUpdate'` auto-installs new service workers. Build produces the SW; `dev` does not register it.

`registerAutoUpdate` intercepts the plugin's actual reload callback. `reloadSafety` synchronously tracks failed durable writes, form drafts and pending record recovery. A blocked update becomes an explicit Apply update action once safe; it never reloads automatically after a retry. Successful deliberate Backup replacement keeps its direct reload behavior. Hourly update checks use the registered worker's `update()` method, not the plugin's activation helper. Worker activation itself is still automatic; reload protection is not protection from browser crashes or manual reloads.

## Styling

### Tailwind tokens
Use these instead of raw hex values:

| Token | Usage |
|---|---|
| `bg-honey` / `text-honey` | Primary amber accent (`#f5a623`) |
| `bg-honey-dark` | Darker amber (`#e8890c`) |
| `bg-brown` / `text-brown` | Dark headings (`#3d1f00`) |
| `text-brown-mid` | Secondary text (`#92400e`) |
| `bg-cream` | Page backgrounds (`#fffbeb`) |
| `bg-paper` | Field Notebook background (`#f4ecd8`) |
| `text-ink` / `bg-ink` | Field Notebook primary text (`#2b1d0e`) |
| `text-ink-mid` | Field Notebook secondary text (`#6b5838`) |
| `text-sage` / `bg-sage` | Field Notebook done/positive (`#6f7f56`) |
| `font-serif` | Playfair Display — headings, task names |
| `font-sans` | Inter — body, labels |

Custom animations: `animate-bob` (floating bee at rest), `animate-pulse-glow` (active voice button).

### Theme system
Three themes are defined via CSS custom properties on `[data-theme="a|b|c"]` in `index.css`. Theme-aware components read `useTheme()` and branch on `theme`:

| Theme | Description |
|---|---|
| A — Honeycomb | honey chrome headers, hex watermark SVG, hex clip-path urgency pills, hex active-tab indicator in BottomNav |
| B — Field Notebook | paper (`#f4ecd8`) backgrounds everywhere, Fraunces font for headings, JetBrains Mono for labels/dates, no colored header chrome, task rows with ruled border-bottom instead of cards, SVG outline icons in BottomNav |
| C — Seasonal Light | full-bleed seasonal gradient hero in SeasonScreen (palette shifts by month), glass morphism task list (`backdrop-filter: blur`), dark moody DiagnoseScreen, floating dark pill BottomNav |

Key CSS variables (set per theme): `--theme-bg`, `--theme-header-bg`, `--theme-ink`, `--theme-ink-mid`, `--theme-ink-light`, `--theme-accent`, `--theme-rule`, `--theme-nav-bg`, `--theme-font-head`, `--theme-font-mono`.

## Testing

Vitest + jsdom + Testing Library. Setup file: `src/test-setup.js` (imports `@testing-library/jest-dom`). Tests co-located with source files (`.test.js` / `.test.jsx`). Globals are enabled — no need to import `describe`/`it`/`expect`. Run tests with `npm run test:run` (not watch mode) when verifying your work.

Components using `useLanguage()` need a `LanguageProvider` wrapper. Components using `useTheme()` also need a `ThemeProvider` wrapper. Pattern:

```jsx
beforeEach(() => { localStorage.setItem('apiario-locale', 'en') })
afterEach(() => { localStorage.clear() })
function wrap(ui) {
  return render(<ThemeProvider><LanguageProvider>{ui}</LanguageProvider></ThemeProvider>)
}
```

Use `findByText` (not `getByText`) for post-interaction assertions to avoid React `act()` warnings.

### Accessibility audit
`e2e/a11y.e2e.js` opens the built app in Chromium and runs axe (WCAG 2.1 A and AA) on onboarding, every tab and every My Hive section, once per theme, with the Season tab repeated for each season and with a completed task. It exists because jsdom has no layout and cannot measure colour contrast. CI runs it in the `build` job after `verify`; it is not part of `verify` or the pre-commit hook. A new screen, theme or state with its own colours needs a case here. On a host without Playwright's Chromium build, set `PLAYWRIGHT_CHROMIUM_PATH` to a system Chromium. axe cannot judge text over gradients or images (the theme C hero), so those still need a look by eye.

## Deployment

GitHub Actions targets Cloudflare Pages on every push to `master`, with trusted PR previews. The build uses `/`. Setup and go-live checks: `docs/cloudflare-pages.md`.

CI gates: the `build` job runs `npm run verify`, and remains the required status check on pull requests targeting `master`. A pre-commit hook blocks commits on `master` and runs lint, tests and timezone regressions, with skips described in `hooks/README.md`; `npm install` enables it through the `prepare` script. Release PRs get their `build` check from a `workflow_dispatch` that `release.yml` starts.

Dependency automation: `dependabot-automerge.yml` squash-merges Dependabot development patch and minor PRs reactively (on `workflow_run` after **Deploy to Cloudflare Pages** succeeds); production updates, major bumps and grouped updates containing a major are left open for review. Its job runs in the `automerge` environment (deployment branches: `master` only), which holds the auto-merge App secrets; a merge refused because the PR has merge conflicts ends green with a notice, any other refusal fails. `weekly-dependabot-audit.yml` runs Thursdays at 03:00 UTC, requests rebases on conflicting PRs, and files a labelled audit issue. See `docs/automation.md`.

## Repo conventions / rules of thumb

- **Obey existing conventions.** Read the surrounding code first and match its style, structure, hooks, and patterns. Do not introduce new patterns or new libraries.
- **All user-facing strings must be bilingual.** Every human-readable string is a `{ de, en }` object — never a bare string in UI text, JSON data, or `src/i18n/strings.js`.
- **Use Tailwind tokens, not raw hex.** The tokens in the Styling table are the only sanctioned colors.
- **Keep the exported hook/test conventions.** State lives in localStorage-backed hooks; tests are co-located and exported helpers are the public API of each hook.

## Workflow tooling

This repo uses [gstack](https://github.com/paaaddy/gstack) skills for planning, review, QA, and shipping. If the harness you're running under supports it, skill commands such as `/investigate` (root-cause debugging), `/qa` (systematic QA + fix loop), `/review` (pre-landing diff review), and `/ship` (version bump + changelog + PR) may be available. Invoke a skill with `/<skill-name>`; otherwise treat these as optional — the app itself is fully testable with the npm scripts above.

If present, `GLOSSARY.md` and `docs/adr/` at repo root hold domain context, and `docs/agents/issue-tracker.md` covers GitHub Issues workflows via the `gh` CLI.
