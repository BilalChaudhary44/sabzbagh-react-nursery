import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// RecentContext: the last plants the visitor opened, shown on the Home
// page as "Recently viewed".
const RecentContext = createContext(null)

export function RecentProvider({ children }) {
  const [recentIds, setRecentIds] = useLocalStorage('sabzbagh-recent', [])

  const addRecent = useCallback(
    (id) => {
      setRecentIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 6))
    },
    [setRecentIds],
  )

  const value = useMemo(() => ({ recentIds, addRecent }), [recentIds, addRecent])

  return <RecentContext.Provider value={value}>{children}</RecentContext.Provider>
}

export function useRecent() {
  return useContext(RecentContext)
}
