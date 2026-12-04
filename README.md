# Apiario 🐝

A progressive web app for beginner beekeepers. Delivers seasonal task guidance, a guided hive diagnosis wizard, an inspection journal, and a curated knowledge library — no internet required after the first load.

**Target production:** https://apiario.pages.dev/ (activation requires the [Cloudflare setup](docs/cloudflare-pages.md)).

---

## Features

- **Season tab** — weekly task cards filtered by your experience level, with checkboxes that log completed tasks. Hidden "secret" tasks unlock as you check things off; in winter a climate-aware panel shows target honey stores (kg) for your zone, and northern/mediterranean climate zones shift the season boundaries by ±2 weeks.
- **Diagnose tab** — branching wizard covering queen issues, varroa, disease, swarming, and more; pre-routes from your last hive inspection automatically
- **Inspect tab** — standalone inspection journal across all colonies: queen status, varroa count, brood pattern, honey stores, queen introduction year, and harvest (kg)
- **Varroa traffic light** — each varroa count is labelled high, watch or in range against the season's threshold (3 per 100 bees May–October, 1 per 100 bees November–April) on inspections and colony cards
- **Treatment register** — cross-colony list of the treatments recorded on inspections (My Hive → Inspections), with a year filter and a CSV export (UTF-8 BOM, Excel-ready) for the Bestandsbuch
- **Learn tab** — bilingual knowledge library backed by verified sources (varroa thresholds, AFB ropiness test, honey moisture, and more), with search and difficulty levels
- **My Hive tab** — four sub-tabs: Colonies (named hives with add/edit/delete; tap a hive to drill into a detail view with trend sparklines and total harvest), Inspections, Log (activity history + custom entries), and Profile
- **Share colony status** — the colony detail's Share status button sends a short plain-text report (latest inspection, queen, brood/stores/population, varroa trend, treatment, harvest, notes) to a mentor via the system share sheet, or copies it for a chat
- **Bee year review** — "Mein Bienenjahr" at the top of My Hive → Colonies summarises one calendar year across all colonies (harvest, inspections per month, varroa, treatments, queen sightings) with a year switcher and a share button
- **About Apiario** — static German/English project description and GitHub creator credit in My Hive → Profile, below Data & backup
- **Data & backup** — export your data as a JSON file or restore it from one; privacy-first onboarding step explains that all data lives on-device only (no accounts, no cloud)
- **Three visual themes** — Honeycomb (default), Field Notebook, and Seasonal Light; switch in My Hive → Profile, persisted across sessions
- **DE / EN toggle** — full German and English support, switch instantly in any screen
- **Offline-first** — works with no signal after the first visit; all content and fonts are precached, storage is protected from browser eviction
- **Installable** — add to home screen on Android and iOS (PWA); the app icon badge shows how many urgent/important tasks are still open
- **Hands-free mode** — floating bee button activates voice control via Web Speech API, including opening the Inspect and Learn tabs

See [Backup and local-save safety](docs/backup-safety.md) for import limits,
unsaved-change retry, and failed-restore recovery.

---

## Tech stack

| Concern | Choice |
|---|---|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS 4 |
| Offline | vite-plugin-pwa + Workbox |
| Onboarding | local step state machine |
| Fonts | @fontsource-variable (self-hosted, precached) |
| State | React context + localStorage |
| Voice | Web Speech API |
| Tests | Vitest + Testing Library |
| Deploy | GitHub Actions → Cloudflare Pages |

---

## Development

Needs Node 22 (see `.nvmrc`; supported ranges are in `package.json` `engines`).

```bash
npm install              # also enables the pre-commit hook
npm run dev              # http://localhost:5173
npm run dev -- --host    # expose on local network
npm run test:run         # run all tests
npm run verify           # everything CI checks: lint, tests, timezones, build, precache budget
npm run build            # production build
npm run lint             # ESLint
```

Add `?debug` to any URL in dev mode to open the debug panel (localStorage inspector + reset buttons).

---

## Content

All content lives in bundled JSON files — no server needed:

- `src/data/seasons.json` — seasonal tasks for spring / summer / autumn / winter, bilingual (DE/EN), with secret-task unlock levels
- `src/data/diagnosis.json` — branching diagnosis tree, bilingual (DE/EN)
- `src/data/knowledge.json` — learn-library facts, bilingual (DE/EN), sourced from verified references (see `docs/research/beekeeping-facts.md`)
- `src/i18n/strings.js` — all UI strings, bilingual

---

## Architecture

See the [app reference](docs/agents/app-reference.md) for the app architecture, data model, theming system, and testing conventions. [AGENTS.md](AGENTS.md) is the entry point for coding agents.

---

## Automation

Four GitHub Actions workflows run this repo:

| Workflow | Trigger | What it does |
|---|---|---|
| `deploy.yml` | push / PR to `master` | Verifies, deploys production / trusted PR previews to Cloudflare |
| `release.yml` | push to `master` | Release Please — maintains the release PR, CHANGELOG, and tags, and starts the `build` check on that PR |
| `dependabot-automerge.yml` | `workflow_run` after deploy | Squash-merges Dependabot development patch/minor PRs once CI is green (needs the auto-merge GitHub App secrets) |
| `weekly-dependabot-audit.yml` | Thursdays 03:00 UTC + manual | Nudges conflicting PRs to rebase and files an audit issue |

### Dependabot auto-merge

Dependabot opens PRs weekly on Monday (`.github/dependabot.yml`). Auto-merge is
*reactive*: it triggers on `workflow_run` when **Deploy to Cloudflare Pages**
completes, and only acts when that run succeeded, was for a `pull_request`, and
has an associated PR.

It merges (`--squash --delete-branch`) when the update is
`version-update:semver-patch` or `version-update:semver-minor` and the change
touches only development dependencies. **Production dependency changes and
major bumps are never auto-merged** — they stay open for review.

The merge uses a short-lived GitHub App installation token, because a merge made
with `GITHUB_TOKEN` would not start the deploy run. Only the merge step gets it,
limited to contents and pull requests write. One-time setup:

1. Create a GitHub App with the repository permissions **Contents** and
   **Pull requests** (read and write), without a webhook.
2. Install it on this repository only.
3. Add its client ID and a private key as the Actions secrets
   `AUTOMERGE_APP_CLIENT_ID` and `AUTOMERGE_APP_PRIVATE_KEY`.

Without a valid client ID and key the run fails and the PR stays open.

Development dependency and Actions bumps use `chore` and `ci` commit prefixes, so
only shipped dependency updates (`fix`) lead Release Please to cut a release.

For grouped updates the reported update type is the highest severity across the
whole group, so a group containing any major bump does not match and stays open.

To stop one major from blocking the safe updates travelling with it, every group
in `.github/dependabot.yml` is scoped to `update-types: ["minor", "patch"]`:

| Group | Contents | Outcome |
|---|---|---|
| `dev-dependencies` | dev deps, excluding the testing packages | auto-merges |
| `fontsource` | `@fontsource/*` (production) | held for review |
| `testing` | vitest, `@vitest/*`, `@testing-library/*`, jsdom | auto-merges |
| `testing-major` | the same testing packages, majors only | held for review |
| _(ungrouped)_ | any other major bump | individual PR, held for review |

Two details are load-bearing:

- `dev-dependencies` matches on `dependency-type: development`, which also
  matches every testing package. Its `exclude-patterns` list is what lets the
  `testing` groups actually receive them.
- `testing-major` exists so vitest and `@vitest/ui` upgrade together. Left
  ungrouped they would arrive as separate PRs that each fail until the other
  lands, since `@vitest/ui` tracks vitest's major line.

Two guards apply before any merge:

- The CI run's `head_sha` must still equal the PR head, so a branch that moved
  after CI passed is not merged on a stale green tick.
- The update metadata is read only from a **verified commit authored by
  `dependabot[bot]`**, so an unsigned commit pushed onto the branch cannot
  authorise a merge.

> The metadata is parsed directly from the `updated-dependencies` trailer in
> Dependabot's commit message rather than via `dependabot/fetch-metadata`, which
> reads `context.payload.pull_request` and does not run on `workflow_run`
> events. The precedence rules match that action's `maxSemver` behaviour.

Because `workflow_run` workflows always execute the copy of the file on the
default branch, changes here only take effect once merged to `master`.

### Weekly audit

Every Thursday at 03:00 UTC (and on demand via **Run workflow**) the audit:

1. Ensures the `automation` and `audit` labels exist.
2. Comments `@dependabot rebase` on conflicting PRs — skipping any where a
   rebase was already requested and Dependabot has not pushed since.
3. Files a **Weekly PR Automation Audit - `<date>`** issue, labelled
   `automation` + `audit`, listing open PRs with their status (conflicting,
   CI failing, CI pending, or green), PRs merged in the last 7 days, and any
   rebases requested that run.

---

## License

MIT — see [LICENSE](LICENSE) for the full text.
