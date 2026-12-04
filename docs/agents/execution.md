# Isolated execution and evidence

## Parallel work

Create one worktree per writer or independent PR verification:

```bash
npm run agent:worktree -- /tmp/opencode/apiario-task HEAD
```

Pass the printed absolute directory and resolved commit to the agent. Set every tool's working directory there; OpenCode can use `session_move` when the new tree is the session's primary directory. Install dependencies in that tree with `npm ci`. This creates a detached tree, preserving the original working directory and all existing changes. Commit in the task tree and integrate deliberately; never reset the shared tree. Parallel writers leave `README.md` and `CHANGELOG.md` alone; the coordinator updates README after the merges, and Release Please writes CHANGELOG.

Uncommitted source changes are not copied by this command. If a task depends on WIP, first agree on a checkpoint commit or explicitly transfer and verify the required patch in its isolated tree. A shared-file handoff is complete only after the receiving agent has the exact revision and the previous writer has stopped.

## Review without shell permissions

The coordinator generates an immutable review input before dispatch:

```bash
npm run agent:review-packet -- <base-commit> /tmp/opencode/apiario-review.diff
```

The packet includes tracked changes against the resolved base, source contents of non-ignored untracked files, working-tree status and revision metadata. Inspect it for secrets/user-owned material before sharing. Supply the packet path (or its contents), issue/spec, standards paths, and snapshot source directory to the reviewer. Snapshot reviewers' source in a separate worktree if writers are still active. Reviewers need file-read access, not shell or nested delegation. If the packet cannot be read, report the blocked review rather than substituting source inspection for diff coverage.

## Verification completion

Run `npm run verify` in the foreground in the target tree, with the Bash tool's `timeout: 600000` and without redirecting its output. It waits for every check, prints each exit status and ends on one line, `verify: PASS` or `verify: FAIL (<checks>)`; done means that line. Runs from every worktree of the repository take turns through a shared lock, so a parallel run first prints `verify: waiting for ...`. If the tool moves the run to the background, wait for its completion notification. For PR evidence, record the exact revision, command, terminal exit and test totals. A background process is pending, never passed; if background execution is necessary, collect its completion notification and terminal outcomes before the final report.

CI also runs timezone regressions, as does pre-commit unless it skips (see `hooks/README.md`). Existing subprocess tests enforce Berlin and Los Angeles regardless of host timezone; the additional matrix runs the entire chronology test file under both zones. Mocking a clock alone does not test timezone semantics.

## Waiting on CI

Block on checks with `gh pr checks <n> --watch`. Merge only the head CI checked: after `gh pr update-branch <n>`, read the new head with `gh pr view <n> --json headRefOid`, watch its checks, then `gh pr merge <n> --merge --match-head-commit <sha>`. `master` does not require up-to-date branches (Dependabot's auto-merge depends on that), so this flag is the guard. The harness rejects foreground `sleep` polls; use Monitor with an until-loop only for conditions `--watch` cannot express.
