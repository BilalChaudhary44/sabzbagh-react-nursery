import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// CartContext: the shopping cart, separate from the My Garden saved list.
// Items are { id, qty } pairs stored with useLocalStorage, so the cart
// survives a refresh.
const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage('sabzbagh-cart', [])

  const addToCart = useCallback(
    (id, qty = 1) => {
      setItems((prev) => {
        const existing = prev.find((item) => item.id === id)
        if (existing) {
          return prev.map((item) => (item.id === id ? { ...item, qty: item.qty + qty } : item))
        }
        return [...prev, { id, qty }]
      })
    },
    [setItems],
  )

  const setQty = useCallback(
    (id, qty) => {
      setItems((prev) =>
        qty <= 0
          ? prev.filter((item) => item.id !== id)
          : prev.map((item) => (item.id === id ? { ...item, qty } : item)),
      )
    },
    [setItems],
  )

  const removeFromCart = useCallback(
    (id) => {
      setItems((prev) => prev.filter((item) => item.id !== id))
    },
    [setItems],
  )

  const clearCart = useCallback(() => setItems([]), [setItems])

  const count = useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items])

  const value = useMemo(
    () => ({ items, addToCart, setQty, removeFromCart, clearCart, count }),
    [items, addToCart, setQty, removeFromCart, clearCart, count],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  return useContext(CartContext)
}
