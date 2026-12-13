# Contributing to Apiario

## Setup

You need Node 22 (see `.nvmrc`; supported ranges are in `package.json` `engines`).

```bash
git clone https://github.com/Paaaddy/apiario.git
cd apiario
npm install
npm run dev
```

`npm install` also enables the [pre-commit hook](hooks/README.md), which blocks
commits on `master` and runs lint, tests and the timezone regressions.

App runs at `http://localhost:5173`. Add `?debug` in dev mode to open the debug panel.

## Tests

```bash
npm run test:run   # unit and component tests, once
npm test           # watch mode
npm run test:a11y  # accessibility audit in a real browser, all three themes
```

The accessibility audit needs Chromium: run `npx playwright install chromium` once, or point
`PLAYWRIGHT_CHROMIUM_PATH` at a system Chromium. CI runs it on every pull request. A new
screen, theme or state with its own colours needs a case in `e2e/a11y.e2e.js`.

## Lint

```bash
npm run lint
```

## Submitting changes

1. Fork the repo
2. Create a branch: `git checkout -b feat/your-change`
3. Make changes with tests where applicable
4. Ensure `npm run verify` passes. CI runs it as the required `build` check, alongside the accessibility audit, a production dependency audit and a secret scan
5. Open a pull request against `master`

## Text and content

Every user-facing string is a `{ de, en }` pair in `src/i18n/strings.js`; an ESLint rule rejects hardcoded text. Tasks, diagnosis nodes and library facts live in `src/data/` as bilingual JSON. A content change should name its source; the existing ones are in [`docs/research/beekeeping-facts.md`](docs/research/beekeeping-facts.md).

## Architecture notes

See the [app reference](docs/agents/app-reference.md) for the app architecture, data model, and theming system, and the [docs index](docs/README.md) for everything else.
