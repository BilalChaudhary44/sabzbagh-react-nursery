import { useState } from 'react'
import { CheckCircle2, Circle, PackageSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ORDER_STATUSES, useOrders } from '../context/OrdersContext.jsx'

// Track Order: orders placed on this device appear automatically — the
// customer does not even need the order ID. Anyone can also type an order
// ID (or the mobile number used in the order) to look an order up.
export default function TrackOrder() {
  const { orders, activeOrders, findOrder } = useOrders()
  const [query, setQuery] = useState('')
  const [pickedId, setPickedId] = useState(null)
  const [notFound, setNotFound] = useState(false)

  // The order on screen: the one the customer picked (looked up live, so a
  // status change shows at once), otherwise their latest active order.
  const order =
    orders.find((item) => item.id === pickedId) || activeOrders[0] || orders[0] || null

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = findOrder(query)
    setPickedId(found ? found.id : null)
    setNotFound(!found)
  }

  const stepIndex = order ? ORDER_STATUSES.indexOf(order.status) : -1

  return (
    <main className="section page">
      <div className="section-heading section-heading-left">
        <span className="eyebrow">Where is my plant?</span>
        <h2>Track your order</h2>
        <p>Write your order ID (for example SB-123456) or the mobile number you ordered with.</p>
      </div>

      <form className="toolbar track-form" onSubmit={handleSubmit}>
        <label className="search-box">
          <PackageSearch size={18} aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Order ID or mobile number"
            aria-label="Order ID or mobile number"
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Track
        </button>
      </form>

      {orders.length > 0 ? (
        <div className="my-orders">
          <h3>Your orders on this device</h3>
          <ul className="admin-list">
            {orders.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>
                    {item.id} — {item.status}
                  </strong>
                  <span>
                    {item.items.map((entry) => `${entry.name} × ${entry.qty}`).join(', ')} — Rs{' '}
                    {item.total.toLocaleString('en-PK')} —{' '}
                    {new Date(item.placedAt).toLocaleDateString('en-PK')}
                  </span>
                </div>
                <button
                  type="button"
                  className="edit-btn"
                  onClick={() => {
                    setPickedId(item.id)
                    setNotFound(false)
                  }}
                >
                  View status
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {notFound ? (
        <div className="empty-state">
          <h3>No order found</h3>
          <p>We could not find an order for “{query}”. Please check the order ID on your confirmation and try again.</p>
        </div>
      ) : null}

      {order && !notFound ? (
        <div className="track-result">
          <h3>
            Order {order.id} — Rs {order.total.toLocaleString('en-PK')}
          </h3>
          <p className="track-meta">
            {order.items.map((item) => `${item.name} × ${item.qty}`).join(', ')} — delivery to{' '}
            {order.customer.city}. Placed on {new Date(order.placedAt).toLocaleDateString('en-PK')}.
          </p>
          <ol className="track-steps">
            {ORDER_STATUSES.map((status, index) => (
              <li key={status} className={index <= stepIndex ? 'track-step-done' : ''}>
                {index <= stepIndex ? (
                  <CheckCircle2 size={20} aria-hidden="true" />
                ) : (
                  <Circle size={20} aria-hidden="true" />
                )}
                <span>{status}</span>
              </li>
            ))}
          </ol>
          <p className="delivery-note">
            {order.status === 'Delivered'
              ? 'This order has been delivered. Enjoy your plants — and remember, a plant damaged on the way is replaced free.'
              : 'We call before dispatch to confirm. Same-city orders arrive in 1 day, other cities in 2 to 4 days.'}
          </p>
          <Link to={`/invoice/${order.id}`} className="btn btn-secondary">
            View invoice
          </Link>
        </div>
      ) : null}
    </main>
  )
}
