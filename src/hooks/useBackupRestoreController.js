import { useCallback, useState } from 'react'
import { useDataPort } from './useDataPort'
import { backupErrorOutcome } from '../utils/backupFormat'
import { strings as s } from '../i18n/strings'
import { useColonyData } from './useColonyData'

function messageFor(result, t) {
  return t(s[result.messageKey])
}

export function useBackupRestoreController(t, reload = () => window.location.reload()) {
  const { exportBackup, importData, canRecover, recoverPreviousData: recover } = useDataPort()
  // Backup reads and replaces storage directly: commit an open Colony removal
  // first, so an export matches the screen and a restore is never followed by
  // a late deletion of a restored Colony with the same id.
  const { settle } = useColonyData()
  const [outcome, setOutcome] = useState(() => canRecover ? backupErrorOutcome('recovery') : null)
  const displayedOutcome = outcome?.error === 'recovery' && !canRecover
    ? { ok: true, messageKey: 'data_import_recovered' }
    : outcome
  const status = displayedOutcome ? { kind: displayedOutcome.ok ? 'success' : 'error', message: messageFor(displayedOutcome, t) } : null

  const exportBackupFile = useCallback(() => {
    settle()
    const result = exportBackup()
    setOutcome(result)
    return result
  }, [exportBackup, settle])

  const restoreBackupFile = useCallback(async (file) => {
    if (!file) return null
    settle()
    const result = await importData(file)
    setOutcome(result)
    if (result.ok && result.requiresReload) reload()
    return result
  }, [importData, reload, settle])

  const restoreFromInput = useCallback(async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    return restoreBackupFile(file)
  }, [restoreBackupFile])

  const recoverPreviousData = useCallback(() => {
    const result = recover()
    setOutcome(result)
    return result
  }, [recover])

  return {
    status,
    exportBackupFile,
    restoreBackupFile,
    restoreFromInput,
    canRecover,
    recoverPreviousData,
  }
}
