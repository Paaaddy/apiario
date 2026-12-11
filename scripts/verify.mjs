import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { clearStamp, worktreeStamp, writeStamp } from './verify-stamp.mjs'

// Parallel runs on a small machine starve each other until tests time out, so every
// worktree of this repository shares one lock and runs take turns.
const LOCK_POLL_MS = 500

function lockPath() {
  try {
    const common = execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    return join(resolve(common.trim()), 'verify.lock')
  } catch {
    console.warn('verify: not in a git repository, running without the shared lock')
    return null
  }
}

function isAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}

// mkdir is atomic: whoever creates the directory holds the lock.
function acquire(lock) {
  let announced = false
  for (;;) {
    try {
      mkdirSync(lock)
      writeFileSync(join(lock, 'pid'), `${process.pid}\n`)
      return
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
    let pid = NaN
    try {
      pid = Number.parseInt(readFileSync(join(lock, 'pid'), 'utf8'), 10)
    } catch {
      // The holder has created the directory but not yet written its pid.
    }
    if (Number.isInteger(pid) && !isAlive(pid)) {
      console.log(`verify: taking over the lock of pid ${pid}, which is no longer running`)
      rmSync(lock, { recursive: true, force: true })
      continue
    }
    if (!announced) {
      console.log(`verify: waiting for the verify run of pid ${pid} (lock ${lock})`)
      announced = true
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, LOCK_POLL_MS)
  }
}

const lock = lockPath()
if (lock) {
  acquire(lock)
  // A run killed by a signal leaves the lock behind; the next run sees its pid is gone and takes over.
  process.on('exit', () => rmSync(lock, { recursive: true, force: true }))
}

const checks = [
  ['lint'],
  ['test:run'],
  ['test:timezone'],
  ['build', '--', '--base', '/'],
  ['check:precache'],
]
// Stamping only saves the hook a rerun, so verification itself never depends on it.
function stamping(action) {
  try {
    return action()
  } catch (error) {
    console.warn(`verify: no stamp, pre-commit will rerun checks (${error.message.split('\n')[0]})`)
  }
}
stamping(clearStamp)
const before = stamping(worktreeStamp)
const failures = []
for (const args of checks) {
  const result = spawnSync('npm', ['run', ...args], { stdio: 'inherit' })
  const status = result.status ?? 1
  console.log(`npm run ${args.join(' ')}: exit ${status}`)
  if (result.error) console.error(result.error.message)
  if (status !== 0) failures.push(args[0])
}
const failed = failures.length > 0
if (failed) {
  // A run that overlapped this one may have stamped the same content.
  stamping(clearStamp)
} else if (before) {
  stamping(() => {
    if (worktreeStamp() === before) writeStamp(before)
  })
}
// Agents wait for this line: it is always the last one.
console.log(failed ? `verify: FAIL (${failures.join(', ')})` : 'verify: PASS')
process.exitCode = failed ? 1 : 0
