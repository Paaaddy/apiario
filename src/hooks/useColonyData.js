import { useContext } from 'react'
import { ColonyDataContext } from '../context/colony-data-context'

/**
 * Colony data as the beekeeper currently sees it: profile, Inspections and
 * task log, with a Colony in its undo window already hidden. Also the only
 * way to delete a Colony (`removal`), the merged storage status (`storage`),
 * and `settle()`, which commits an open removal before anything reads
 * storage directly, such as a Backup export or restore.
 */
export function useColonyData() {
  const session = useContext(ColonyDataContext)
  if (!session) throw new Error('useColonyData must be used inside ColonyDataProvider')
  return session
}
