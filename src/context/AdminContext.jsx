import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// Front-end demo login for the nursery owner. There is no backend in this
// assignment, so the credentials are checked here and the logged-in state
// is kept in localStorage. In a real system this check belongs on a server.
export const ADMIN_USERNAME = 'admin'
export const ADMIN_PASSWORD = 'change-me-before-deploy'

const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const [isAdmin, setIsAdmin] = useLocalStorage('sabzbagh-admin', false)

  const login = useCallback(
    (username, password) => {
      const ok = username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD
      if (ok) setIsAdmin(true)
      return ok
    },
    [setIsAdmin],
  )

  const logout = useCallback(() => setIsAdmin(false), [setIsAdmin])

  const value = useMemo(() => ({ isAdmin, login, logout }), [isAdmin, login, logout])

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  return useContext(AdminContext)
}
