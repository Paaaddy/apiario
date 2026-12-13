# Documentation

The [project README](../README.md) covers what Apiario is and how to run it. This folder holds the detail.

## For users and operators

| Document | Contents |
|---|---|
| [Backup and local-save safety](backup-safety.md) | What a backup contains, import limits, what happens when a save or a restore fails |
| [Cloudflare Pages deployment](cloudflare-pages.md) | One-time hosting setup, secrets, go-live checks |
| [Automation](automation.md) | The four GitHub Actions workflows, Dependabot auto-merge and the weekly audit |

## For contributors

| Document | Contents |
|---|---|
| [Contributing](../CONTRIBUTING.md) | Setup, checks and how to send a change |
| [App reference](agents/app-reference.md) | Architecture, state model, content data, theming, testing, the accessibility audit |
| [Coding standards](../CODING_STANDARDS.md) | What review checks |
| [Glossary](../GLOSSARY.md) | Domain terms: Colony, Inspection, Backup and the rest |
| [Pre-commit hook](../hooks/README.md) | What the hook runs and when it skips |

## Research

| Document | Contents |
|---|---|
| [Beekeeping facts](research/beekeeping-facts.md) | Sourced facts behind the tasks, the diagnosis tree and the library |
| [Persona review, December 2026](research/persona-review-2026-12.md) | Five personas, where the app fell short for them, and the features built in response |

## For coding agents

[AGENTS.md](../AGENTS.md) is the entry point. It routes to the files in [`agents/`](agents/):

| Document | Contents |
|---|---|
| [app-reference.md](agents/app-reference.md) | The same reference contributors use |
| [domain.md](agents/domain.md) | How to use the glossary and decision records |
| [execution.md](agents/execution.md) | Worktrees and review packets for parallel work |
| [issue-tracker.md](agents/issue-tracker.md) | GitHub Issues workflow |
| [triage-labels.md](agents/triage-labels.md) | Label vocabulary for triage |
| [claude-reference.md](agents/claude-reference.md) | Claude-specific workflows |

## Screenshots

[`screenshots/`](screenshots/) holds the images the README shows. They are taken from the live app at a 390 px wide viewport; retake them when a theme changes visibly.
