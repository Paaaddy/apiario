# Git hooks

This repo ships a shared `pre-commit` hook. It **blocks commits on `master`**,
then runs `npm run lint`, `npm run test:run` (tests in CI mode) and
`npm run test:timezone`, and blocks the commit if any of them fails.

It skips those three checks when:

- every staged file is Markdown (`.md`), or
- the staged content is exactly what the last `npm run verify` passed, with the
  same Node version. Stage everything verify saw, including new files; a partial
  or later-edited commit is checked again. Ignored files are not compared, so
  CI remains the authoritative run. Nor does it notice content that changes and
  changes back while verify runs, so do not edit while verify runs. Verify runs
  take turns through a lock shared by all worktrees.

The `master` block covers `git commit`. Git does not run `pre-commit` for every
other way of adding commits, such as a clean automatic merge.

The hook lives in version control (`hooks/`) so it's shared across every
harness and every clone — Claude, Codex, Cursor, plain `git`, etc.

## Enable on a fresh clone

`npm install` runs the `prepare` script, which sets `core.hooksPath` for you. To set it by hand:

```sh
git config core.hooksPath hooks
```

That's it. After this, `git commit` automatically runs the pre-commit hook.

## What it does

1. `npm run lint` — ESLint over the whole repo.
2. `npm run test:run` — Vitest in CI (non-watch) mode.
3. `npm run test:timezone` — timezone regressions.

Output is captured; only the last 40 lines of a failing check are printed.

If any command exits non-zero, the commit is aborted with a clear message.

## Notes

- When `npm`/`node` aren't installed, or `node_modules` hasn't been set up
  (`node_modules/.bin` missing), the hook prints a warning and does **not**
  block — so a fresh clone without dependencies can still commit. Run
  `npm install` and then `npm run lint` / `npm run test:run` yourself in that
  case.
- Requires no extra npm dependencies (no husky / lefthook / lint-staged).
- Written in POSIX-compatible shell.

## Disable (temporarily)

```sh
git config --unset core.hooksPath
```
