// Records which content `npm run verify` passed, so the pre-commit hook can skip rechecking it.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

function git(args, env = process.env) {
  return execFileSync('git', args, { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

// Per worktree, inside the git directory.
const stampPath = () => resolve(git(['rev-parse', '--git-path', 'verify-stamp']))
const stampFor = (tree) => `${tree} ${process.version}\n`

// Tree of everything in the working directory that is not ignored, built in a throwaway
// index so the real one stays untouched.
export function worktreeStamp() {
  const directory = mkdtempSync(join(tmpdir(), 'verify-index-'))
  const env = { ...process.env, GIT_INDEX_FILE: join(directory, 'index') }
  try {
    const root = git(['rev-parse', '--show-toplevel'])
    git(['-C', root, 'read-tree', 'HEAD'], env)
    git(['-C', root, 'add', '--all'], env)
    return stampFor(git(['-C', root, 'write-tree'], env))
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

export function clearStamp() {
  rmSync(stampPath(), { force: true })
}

export function writeStamp(stamp) {
  writeFileSync(stampPath(), stamp)
}

// CLI for the hook: prints "verified" only when the index being committed is what verify passed.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    if (readFileSync(stampPath(), 'utf8') === stampFor(git(['write-tree']))) console.log('verified')
  } catch {
    // No readable stamp means unverified.
  }
}
