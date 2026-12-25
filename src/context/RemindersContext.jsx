import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// RemindersContext: watering reminders a customer creates on a plant's
// Details page. They are listed on the My Garden page.
const RemindersContext = createContext(null)

export function RemindersProvider({ children }) {
  const [reminders, setReminders] = useLocalStorage('sabzbagh-reminders', [])

  const addReminder = useCallback(
    (reminder) => {
      setReminders((prev) => [{ ...reminder, id: Date.now() }, ...prev])
    },
    [setReminders],
  )

  const removeReminder = useCallback(
    (id) => {
      setReminders((prev) => prev.filter((reminder) => reminder.id !== id))
    },
    [setReminders],
  )

  const value = useMemo(
    () => ({ reminders, addReminder, removeReminder }),
    [reminders, addReminder, removeReminder],
  )

  return <RemindersContext.Provider value={value}>{children}</RemindersContext.Provider>
}

export function useReminders() {
  return useContext(RemindersContext)
}
