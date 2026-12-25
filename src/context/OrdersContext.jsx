import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// OrdersContext: customer orders placed from the Cart page. Orders live in
// localStorage (front-end demo — a real shop would store them on a server).
// Order flow: Placed → Confirmed → Packed → Delivered.
export const ORDER_STATUSES = ['Placed', 'Confirmed', 'Packed', 'Delivered']

const OrdersContext = createContext(null)

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useLocalStorage('sabzbagh-orders', [])

  const placeOrder = useCallback(
    (order) => {
      const id = `SB-${Math.floor(100000 + Math.random() * 900000)}`
      const full = { ...order, id, status: 'Placed', placedAt: new Date().toISOString() }
      setOrders((prev) => [full, ...prev])
      return full
    },
    [setOrders],
  )

  const updateOrderStatus = useCallback(
    (id, status) => {
      setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, status } : order)))
    },
    [setOrders],
  )

  const findOrder = useCallback(
    (query) => {
      const q = query.trim().toLowerCase()
      if (!q) return null
      return (
        orders.find(
          (order) => order.id.toLowerCase() === q || order.customer.phone.replace(/\s/g, '') === q,
        ) || null
      )
    },
    [orders],
  )

  // Orders still on their way — these stay visible on the Home page
  // until their status becomes Delivered.
  const activeOrders = useMemo(
    () => orders.filter((order) => order.status !== 'Delivered'),
    [orders],
  )

  const value = useMemo(
    () => ({ orders, activeOrders, placeOrder, updateOrderStatus, findOrder }),
    [orders, activeOrders, placeOrder, updateOrderStatus, findOrder],
  )

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export function useOrders() {
  return useContext(OrdersContext)
}
