import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { runStoredTransaction } from './useStoredState'
import { useProfile } from './useProfile'
import { useInspections } from './useInspections'
import { useTaskLog } from './useTaskLog'

export const UNDO_WINDOW_MS = 10000

/**
 * Deleting a Colony hides it at once and opens an undo window. Nothing is
 * written until the window ends, so Undo has nothing to restore: the Colony
 * and every one of its Inspections were never touched. Only one deletion is
 * open at a time; a second one commits the first. Leaving the page
 * (`pagehide`) or settling commits the open deletion; surviving a reload
 * mid-window is out of scope (#193). A commit that fails to store shows the
 * Colony again and offers a retry, like any failed deletion.
 *
 * Private to the Colony data session: callers reach it only through
 * `useColonyData().removal` and `settle`.
 */
function useColonyRemoval({ colonies, removeColony, removeInspections }) {
  const [pending, setPending] = useState(null)
  const [failedColonyId, setFailedColonyId] = useState(null)
  const pendingRef = useRef(null)
  const latest = useRef({})
  useEffect(() => {
    latest.current = { colonies, removeColony, removeInspections }
  })

  const commitRemoval = useCallback((colonyId) => {
    const { removeColony: dropColony, removeInspections: dropInspections } = latest.current
    const outcome = runStoredTransaction(() => {
      dropInspections(colonyId)
      dropColony(colonyId)
    })
    setFailedColonyId(outcome.ok ? null : colonyId)
    return outcome
  }, [])

  const commitPending = useCallback(() => {
    const open = pendingRef.current
    if (!open) return null
    pendingRef.current = null
    setPending(null)
    return commitRemoval(open.colonyId)
  }, [commitRemoval])

  const remove = useCallback((colonyId) => {
    commitPending()
    const colony = latest.current.colonies.find((candidate) => candidate.id === colonyId)
    pendingRef.current = { colonyId, name: colony?.name ?? '' }
    setPending(pendingRef.current)
    return { ok: true }
  }, [commitPending])

  const undo = useCallback(() => {
    pendingRef.current = null
    setPending(null)
  }, [])

  const retry = useCallback(() => commitRemoval(failedColonyId), [commitRemoval, failedColonyId])

  useEffect(() => {
    if (!pending) return undefined
    const timer = setTimeout(commitPending, UNDO_WINDOW_MS)
    return () => clearTimeout(timer)
  }, [pending, commitPending])

  useEffect(() => {
    window.addEventListener('pagehide', commitPending)
    return () => window.removeEventListener('pagehide', commitPending)
  }, [commitPending])

  return { remove, undo, retry, undoable: pending, failedColonyId, settle: commitPending }
}

/**
 * The Colony data session behind `ColonyDataProvider`. Read it with
 * `useColonyData()`; only the provider calls this.
 */
export function useColonyDataSession() {
  const {
    profile: storedProfile, updateProfile, completeOnboarding, addColony, updateColony, removeColony,
    persistenceError: profileError, retrySave: retryProfile,
  } = useProfile()
  const {
    inspections: storedInspections, addInspection, updateInspection, removeInspection, removeInspectionsByColonyId,
    persistenceError: inspectionError, retrySave: retryInspections,
  } = useInspections()
  const {
    log, completedTaskIds, toggleTask, addCustomEntry, deleteEntry,
    persistenceError: logError, retrySave: retryLog,
  } = useTaskLog()

  const { settle, ...removal } = useColonyRemoval({
    colonies: storedProfile.colonies ?? [],
    removeColony,
    removeInspections: removeInspectionsByColonyId,
  })

  // A Colony in its undo window is hidden from Colony data but still stored,
  // so Undo restores it, with every Inspection, exactly as it was.
  const hiddenColonyId = removal.undoable?.colonyId ?? null
  const profile = useMemo(
    () => hiddenColonyId === null
      ? storedProfile
      : { ...storedProfile, colonies: (storedProfile.colonies ?? []).filter((colony) => colony.id !== hiddenColonyId) },
    [storedProfile, hiddenColonyId]
  )
  const inspections = useMemo(
    () => hiddenColonyId === null
      ? storedInspections
      : storedInspections.filter((inspection) => inspection.colonyId !== hiddenColonyId),
    [storedInspections, hiddenColonyId]
  )

  const storageError = profileError || logError || inspectionError
  const retryStorage = useCallback(() => {
    if (profileError) retryProfile()
    if (inspectionError) retryInspections()
    if (logError) retryLog()
  }, [profileError, inspectionError, logError, retryProfile, retryInspections, retryLog])
  const storage = useMemo(() => ({ error: storageError, retry: retryStorage }), [storageError, retryStorage])

  return {
    profile, inspections, log, completedTaskIds,
    updateProfile, completeOnboarding, addColony, updateColony,
    addInspection, updateInspection, removeInspection,
    toggleTask, addCustomEntry, deleteEntry,
    storage,
    removal,
    settle,
  }
}
