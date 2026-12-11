# Automation

Four GitHub Actions workflows run this repo:

| Workflow | Trigger | What it does |
|---|---|---|
| `deploy.yml` | push / PR to `master` | Runs `npm run verify` and the accessibility audit, then deploys production or a trusted PR preview to Cloudflare |
| `release.yml` | push to `master` | Release Please — maintains the release PR, CHANGELOG, and tags, and starts the `build` check on that PR |
| `dependabot-automerge.yml` | `workflow_run` after deploy | Squash-merges Dependabot development patch/minor PRs once CI is green (needs the auto-merge GitHub App secrets) |
| `weekly-dependabot-audit.yml` | Thursdays 03:00 UTC + manual | Nudges conflicting PRs to rebase and files an audit issue |

## Dependabot auto-merge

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
3. Create an environment named `automerge` (Settings → Environments) and set
   its deployment branches to **Selected branches**, with `master` only.
4. Add the App's client ID and a private key to that environment as the secrets
   `AUTOMERGE_APP_CLIENT_ID` and `AUTOMERGE_APP_PRIVATE_KEY`. Do not add them as
   repository secrets: any workflow can read those, and this key can merge PRs.

Without a valid client ID and key the run fails and the PR stays open.

If the merge is refused only because the PR now has merge conflicts
(a sibling bump merged first), the run ends green with a notice: Dependabot
rebases the PR and a later run merges it. Any other refusal fails the run.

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

## Weekly audit

Every Thursday at 03:00 UTC (and on demand via **Run workflow**) the audit:

1. Ensures the `automation` and `audit` labels exist.
2. Comments `@dependabot rebase` on conflicting PRs — skipping any where a
   rebase was already requested and Dependabot has not pushed since.
3. Files a **Weekly PR Automation Audit - `<date>`** issue, labelled
   `automation` + `audit`, listing open PRs with their status (conflicting,
   CI failing, CI pending, or green), PRs merged in the last 7 days, and any
   rebases requested that run.
