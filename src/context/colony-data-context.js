import { createContext } from 'react'

// No default value: a caller outside ColonyDataProvider must fail loudly, so
// a Backup screen can never skip settling an open Colony removal.
// Kept apart from the provider so that file exports only a component
// (`react-refresh/only-export-components`).
export const ColonyDataContext = createContext(null)
