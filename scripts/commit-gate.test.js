// @vitest-environment node
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const fixtures = []
// Inside the pre-commit hook, inherited GIT_* variables would point at the real repository.
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')))
const scripts = fileURLToPath(new URL('.', import.meta.url))
const hook = fileURLToPath(new URL('../hooks/pre-commit', import.meta.url))

afterEach(() => {
  for (const directory of fixtures.splice(0)) rmSync(directory, { recursive: true, force: true })
})

function temporary() {
  const directory = mkdtempSync(join(tmpdir(), 'apiario-gate-'))
  fixtures.push(directory)
  return directory
}

// A repository on a feature branch that runs the real hook, with a fake npm that logs each call.
function project() {
  const root = temporary()
  const bin = temporary()
  const log = join(bin, 'npm.log')
  writeFileSync(join(bin, 'npm'), '#!/bin/sh\necho "$*" >> "$CHECK_LOG"\nif [ "$2" = "$FAIL_CHECK" ]; then exit 7; fi\nif [ "$2" = "$MUTATE_CHECK" ]; then echo changed >> app.js; fi\nif [ "$2" = "$STAMP_CHECK" ]; then "$NODE" --input-type=module -e "$STAMP_SCRIPT"; fi\n', { mode: 0o700 })
  const env = { ...cleanEnv, PATH: `${bin}:${process.env.PATH}`, CHECK_LOG: log, FAIL_CHECK: 'none', MUTATE_CHECK: 'none',
    STAMP_CHECK: 'none', NODE: process.execPath,
    STAMP_SCRIPT: `const s = await import(${JSON.stringify(new URL('verify-stamp.mjs', import.meta.url).href)}); s.writeStamp(s.worktreeStamp())` }
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env }).trim()
  git('init', '-b', 'master')
  git('config', 'user.name', 'Gate test')
  git('config', 'user.email', 'gate-test@example.invalid')
  git('config', 'core.hooksPath', '/dev/null')
  mkdirSync(join(root, 'scripts'))
  mkdirSync(join(root, 'node_modules/.bin'), { recursive: true })
  writeFileSync(join(root, 'node_modules/.bin/vitest'), '', { mode: 0o700 })
  writeFileSync(join(root, '.gitignore'), 'node_modules\n')
  writeFileSync(join(root, 'scripts/verify-stamp.mjs'), readFileSync(join(scripts, 'verify-stamp.mjs')))
  writeFileSync(join(root, 'app.js'), 'original\n')
  git('add', '.')
  git('commit', '-m', 'fixture')
  git('switch', '-c', 'feature')
  const verify = (extra = {}) => spawnSync(process.execPath, [join(scripts, 'verify.mjs')], { cwd: root, encoding: 'utf8', env: { ...env, ...extra } })
  // Returns the hook's result and the checks it ran.
  const commitGate = () => {
    rmSync(log, { force: true })
    const result = spawnSync('sh', [hook], { cwd: root, encoding: 'utf8', env })
    const checks = existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : []
    return { ...result, checks }
  }
  const write = (path, text) => writeFileSync(join(root, path), text)
  return { root, git, verify, commitGate, write }
}

const ALL_CHECKS = ['run lint', 'run test:run', 'run test:timezone']

it('refuses commits on master', () => {
  const { git, commitGate } = project()
  git('switch', 'master')
  const result = commitGate()
  expect(result.status).toBe(1)
  expect(result.stdout).toContain('master')
  expect(result.checks).toEqual([])
})

it('still refuses commits on master when a tag has the same name', () => {
  const { git, commitGate } = project()
  git('switch', 'master')
  git('tag', 'master')
  expect(commitGate().status).toBe(1)
})

it('runs checks when the stamp helper exits cleanly without confirming a match', () => {
  const { git, write, commitGate } = project()
  write('scripts/verify-stamp.mjs', '')
  git('add', '.')
  expect(commitGate().checks).toEqual(ALL_CHECKS)
})

it('drops the stamp of an overlapping run when verify fails', () => {
  const { git, write, verify, commitGate } = project()
  write('app.js', 'edited\n')
  // The fake npm stamps this content mid-run, as a concurrent passing verify would.
  verify({ FAIL_CHECK: 'build', STAMP_CHECK: 'check:precache' })
  git('add', '.')
  expect(commitGate().checks).toEqual(ALL_CHECKS)
})

it('runs every check for an unverified change', () => {
  const { git, write, commitGate } = project()
  write('app.js', 'edited\n')
  git('add', '.')
  const result = commitGate()
  expect(result.status).toBe(0)
  expect(result.checks).toEqual(ALL_CHECKS)
})

it('skips checks when the staged content is exactly what verify passed', () => {
  const { git, write, verify, commitGate } = project()
  write('app.js', 'edited\n')
  write('new.js', 'untracked at verify time\n')
  expect(verify().status).toBe(0)
  git('add', '.')
  const result = commitGate()
  expect(result.status).toBe(0)
  expect(result.checks).toEqual([])
})

it.each([
  ['leaves a verified file unstaged', ({ git }) => git('add', 'app.js')],
  ['edits after verify', ({ git, root }) => { appendFileSync(join(root, 'app.js'), 'later\n'); git('add', '.') }],
])('runs checks when the commit %s', (_, change) => {
  const gate = project()
  gate.write('app.js', 'edited\n')
  gate.write('new.js', 'new\n')
  expect(gate.verify().status).toBe(0)
  change(gate)
  expect(gate.commitGate().checks).toEqual(ALL_CHECKS)
})

it.each([
  ['fails', { FAIL_CHECK: 'build' }],
  ['sees the content change while it runs', { MUTATE_CHECK: 'build' }],
])('forgets an earlier pass when verify %s', (_, extra) => {
  const { git, write, verify, commitGate } = project()
  write('app.js', 'edited\n')
  expect(verify().status).toBe(0)
  verify(extra)
  git('add', '.')
  expect(commitGate().checks).toEqual(ALL_CHECKS)
})

it('skips checks for a Markdown-only commit', () => {
  const { git, write, commitGate } = project()
  write('notes.md', 'docs\n')
  git('add', '.')
  const result = commitGate()
  expect(result.status).toBe(0)
  expect(result.checks).toEqual([])
})

it('runs checks when code is renamed to Markdown', () => {
  const { git, commitGate } = project()
  git('mv', 'app.js', 'app.md')
  expect(commitGate().checks).toEqual(ALL_CHECKS)
})
