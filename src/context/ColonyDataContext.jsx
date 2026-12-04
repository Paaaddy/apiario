import { ColonyDataContext } from './colony-data-context'
import { useColonyDataSession } from '../hooks/useColonyDataSession'

export function ColonyDataProvider({ children }) {
  const session = useColonyDataSession()
  return <ColonyDataContext.Provider value={session}>{children}</ColonyDataContext.Provider>
}
