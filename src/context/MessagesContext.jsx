import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// MessagesContext: contact-form messages from the About page. The admin
// reads them in the dashboard inbox.
const MessagesContext = createContext(null)

export function MessagesProvider({ children }) {
  const [messages, setMessages] = useLocalStorage('sabzbagh-messages', [])

  const addMessage = useCallback(
    (message) => {
      setMessages((prev) => [
        { ...message, id: Date.now(), receivedAt: new Date().toISOString() },
        ...prev,
      ])
    },
    [setMessages],
  )

  const removeMessage = useCallback(
    (id) => {
      setMessages((prev) => prev.filter((message) => message.id !== id))
    },
    [setMessages],
  )

  const value = useMemo(
    () => ({ messages, addMessage, removeMessage }),
    [messages, addMessage, removeMessage],
  )

  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>
}

export function useMessages() {
  return useContext(MessagesContext)
}
