import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// SavedContext (the "My Garden" list): one shared saved-items list used by
// the Plants page, the Details page and the Saved page. It is stored with
// the useLocalStorage custom hook, so saved plants survive a refresh.
const SavedContext = createContext(null)

export function SavedProvider({ children }) {
  const [savedIds, setSavedIds] = useLocalStorage('sabzbagh-saved', [])

  // useCallback: this function keeps the same identity between renders,
  // so memoised PlantCards do not re-render without a reason.
  const toggleSaved = useCallback(
    (id) => {
      setSavedIds((prev) =>
        prev.includes(id) ? prev.filter((savedId) => savedId !== id) : [...prev, id],
      )
    },
    [setSavedIds],
  )

  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds])

  const value = useMemo(
    () => ({ savedIds, toggleSaved, isSaved }),
    [savedIds, toggleSaved, isSaved],
  )

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
}

export function useSaved() {
  return useContext(SavedContext)
}
