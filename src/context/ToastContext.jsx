import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

// ToastContext: small confirmation messages ("Added to cart") that appear
// at the bottom of the screen and disappear on their own.
const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const showToast = useCallback((message) => {
    const id = nextId.current++
    setToasts((prev) => [...prev.slice(-2), { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, 2600)
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <p key={toast.id} className="toast">
            <CheckCircle2 size={16} aria-hidden="true" /> {toast.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
