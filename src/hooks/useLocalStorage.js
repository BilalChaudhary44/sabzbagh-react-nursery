import { useEffect, useState } from 'react'

// Custom hook: keeps a state value saved in the browser's localStorage,
// so the value is still there after the page is refreshed.
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be unavailable (private mode); the app still works in memory.
    }
  }, [key, value])

  return [value, setValue]
}
