<div align="center">

<img src="public/bee-192.png" alt="" width="96" height="96">

# Apiario

**A beekeeping companion for your first years with bees.**<br>
Weekly tasks, a diagnosis wizard, an inspection journal and a small library, on your phone, at the hive, without a signal.

[![Deploy](https://github.com/Paaaddy/apiario/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/Paaaddy/apiario/actions/workflows/deploy.yml)
[![Release](https://img.shields.io/github/v/release/Paaaddy/apiario)](https://github.com/Paaaddy/apiario/releases)
[![License: MIT](https://img.shields.io/github/license/Paaaddy/apiario)](LICENSE)

[**Open the app**](https://apiario.pages.dev/) · [Documentation](docs/README.md) · [Changelog](CHANGELOG.md) · [Report a bug](https://github.com/Paaaddy/apiario/issues/new/choose)

</div>

<p align="center">
  <img src="docs/screenshots/season-honeycomb.png" alt="Season tab in the Honeycomb theme: this week's tasks" width="195">
  <img src="docs/screenshots/my-hive-field-notebook.png" alt="My Hive tab in the Field Notebook theme: colonies with varroa status" width="195">
  <img src="docs/screenshots/season-seasonal-light.png" alt="Season tab in the Seasonal Light theme" width="195">
  <img src="docs/screenshots/diagnose-seasonal-light.png" alt="Diagnosis wizard in the Seasonal Light theme" width="195">
</p>

## What it is

Apiario is a progressive web app for beginner beekeepers, in German and English. It answers one question each week: what should I do with my bees now? It has no backend. Everything you enter stays on your device, and after the first visit it works offline.

The guidance follows EU and German practice and is checked against published sources, listed in [`docs/research/beekeeping-facts.md`](docs/research/beekeeping-facts.md). It does not replace a mentor or a vet. Where a finding needs an expert, the app says so.

## Features

**Guidance**

- **Season**: task cards for the current week, filtered by your experience level and shifted for your climate zone. Tasks that can harm bees carry a welfare note. In winter you see the honey stores your zone needs.
- **Next actions**: the app reads your latest inspections and points at what needs attention first.
- **Diagnose**: a branching wizard for queen problems, varroa, brood disease, swarming and more. It can start from your last inspection.
- **Learn**: a searchable library of short, sourced facts with difficulty levels.

**Records**

- **Inspection journal**: queen status, brood pattern, honey stores, population, varroa count, treatment and harvest, per colony.
- **Varroa traffic light**: every mite count is rated against the threshold for its season.
- **Treatment register**: all recorded treatments across colonies, with a year filter and a CSV export for the Bestandsbuch.
- **Bee year review**: one calendar year across all colonies, ready to share.
- **Share colony status**: a short text report for your mentor, through the system share sheet.
- **Backup**: export everything to a JSON file and restore it later. See [backup and local-save safety](docs/backup-safety.md).

**The app itself**

- **Offline first**: content and fonts are precached, and storage is protected from browser eviction.
- **Private**: no account, no cloud, no tracking.
- **Installable**: add it to the home screen on Android and iOS. The app icon shows how many urgent tasks are open.
- **Hands-free**: voice commands for when your gloves are sticky.
- **Three themes**: Honeycomb, Field Notebook and Seasonal Light.
- **Accessible**: every tab is checked against WCAG 2.1 AA in all three themes on each pull request. One known gap: pinch zoom is disabled.

## Use it

Open **<https://apiario.pages.dev/>** on your phone and add it to the home screen. Nothing to install, nothing to sign up for.

Your data lives in that browser on that device. Export a backup from My Hive → Profile before you switch phones or clear browser data.

## Development

You need Node 22 (see `.nvmrc`; `package.json` lists the supported ranges).

```bash
git clone https://github.com/Paaaddy/apiario.git
cd apiario
npm install        # also enables the pre-commit hook
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev -- --host` | Dev server reachable from your phone on the local network |
| `npm run test:run` | Unit and component tests, once |
| `npm run verify` | Everything the required CI check runs: lint, tests, timezone regressions, build, precache budget |
| `npm run test:a11y` | axe audit of every tab in all three themes, in a real browser (builds first) |
| `npm run build` | Production build with the service worker |

Add `?debug` to the URL in dev mode for a panel that shows stored data and reset buttons.

### Where things are

| Path | Contents |
|---|---|
| `src/screens/` | One file per tab and its sections |
| `src/components/`, `src/hooks/`, `src/utils/` | UI parts, state hooks backed by localStorage, pure logic |
| `src/data/` | Seasonal tasks, the diagnosis tree and the library, as bilingual JSON |
| `src/i18n/strings.js` | Every UI string as a `{ de, en }` pair |
| `e2e/` | The browser accessibility audit |
| `docs/` | Architecture reference, deployment, automation and research |

Content changes need no code: edit the JSON in `src/data/`, and the validators in the test suite check the structure.

### Tech stack

| Concern | Choice |
|---|---|
| Framework | React 19, Vite 8 |
| Styling | Tailwind CSS 4, three themes on CSS custom properties |
| Offline | vite-plugin-pwa with Workbox |
| State | React context and localStorage, no backend |
| Fonts | @fontsource-variable, self-hosted and precached |
| Voice | Web Speech API |
| Tests | Vitest and Testing Library; Playwright with axe for accessibility |
| Deploy | GitHub Actions to Cloudflare Pages |

## Documentation

| Document | For |
|---|---|
| [App reference](docs/agents/app-reference.md) | Architecture, state model, theming and testing conventions |
| [Backup and local-save safety](docs/backup-safety.md) | Import limits, failed saves and restore recovery |
| [Cloudflare Pages deployment](docs/cloudflare-pages.md) | Hosting setup and go-live checks |
| [Automation](docs/automation.md) | CI, releases and Dependabot auto-merge |
| [Beekeeping facts](docs/research/beekeeping-facts.md) | The sources behind the content |
| [Glossary](GLOSSARY.md) | Domain terms used in code and docs |
| [All docs](docs/README.md) | The full index |

Coding agents start at [AGENTS.md](AGENTS.md).

## Contributing

Bug reports, content corrections and pull requests are welcome. Beekeeping practice differs by region, so a correction with a source is especially useful. Read [CONTRIBUTING.md](CONTRIBUTING.md) first; `npm run verify` has to pass before a pull request can merge.

## License

[MIT](LICENSE)
