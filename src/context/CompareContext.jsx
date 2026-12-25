import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// CompareContext: up to 3 plants the visitor wants to compare side by side
// on the Compare page.
const CompareContext = createContext(null)

export const MAX_COMPARE = 3

export function CompareProvider({ children }) {
  const [compareIds, setCompareIds] = useLocalStorage('sabzbagh-compare', [])

  const toggleCompare = useCallback(
    (id) => {
      let result = 'added'
      setCompareIds((prev) => {
        if (prev.includes(id)) {
          result = 'removed'
          return prev.filter((item) => item !== id)
        }
        if (prev.length >= MAX_COMPARE) {
          result = 'full'
          return prev
        }
        return [...prev, id]
      })
      return result
    },
    [setCompareIds],
  )

  const clearCompare = useCallback(() => setCompareIds([]), [setCompareIds])

  const value = useMemo(
    () => ({ compareIds, toggleCompare, clearCompare }),
    [compareIds, toggleCompare, clearCompare],
  )

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}

export function useCompare() {
  return useContext(CompareContext)
}
