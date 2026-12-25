import { ArrowLeft, Printer } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext.jsx'

// Invoice page: a clean bill for one order, opened from the order
// confirmation, the Home page order card or the Track page. The Print
// button uses the browser's print dialog, which can also save a PDF.
export default function Invoice() {
  const { orderId } = useParams()
  const { orders } = useOrders()
  const order = orders.find((item) => item.id === orderId)

  if (!order) {
    return (
      <main className="section page">
        <div className="empty-state">
          <h2>Invoice not found</h2>
          <p>We could not find an order with this ID on this device.</p>
          <Link to="/track" className="btn btn-primary">
            Go to Track Order
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="section page">
      <div className="invoice-actions no-print">
        <Link to="/track" className="btn btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" /> Back to tracking
        </Link>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> Print / Save as PDF
        </button>
      </div>

      <div className="invoice">
        <div className="invoice-head">
          <div>
            <h2>SabzBagh Nursery</h2>
            <p>Green Town Road, Okara, Pakistan — 0300 1234567</p>
          </div>
          <div className="invoice-meta">
            <p>
              <strong>Invoice {order.id}</strong>
            </p>
            <p>{new Date(order.placedAt).toLocaleDateString('en-PK')}</p>
            <p>Status: {order.status}</p>
          </div>
        </div>

        <div className="invoice-customer">
          <h3>Bill to</h3>
          <p>
            {order.customer.name} — {order.customer.phone}
            <br />
            {order.customer.address}, {order.customer.city}
          </p>
          {order.giftNote ? <p>Gift note card: “{order.giftNote}”</p> : null}
        </div>

        <table className="compare-table invoice-table">
          <thead>
            <tr>
              <th scope="col">Plant</th>
              <th scope="col">Price</th>
              <th scope="col">Qty</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>Rs {item.price.toLocaleString('en-PK')}</td>
                <td>{item.qty}</td>
                <td>Rs {(item.price * item.qty).toLocaleString('en-PK')}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="order-summary invoice-summary">
          <p>
            <span>Subtotal</span> <strong>Rs {order.subtotal.toLocaleString('en-PK')}</strong>
          </p>
          {order.discount > 0 ? (
            <p>
              <span>Promo discount</span> <strong>− Rs {order.discount.toLocaleString('en-PK')}</strong>
            </p>
          ) : null}
          {order.giftFee > 0 ? (
            <p>
              <span>Gift wrap &amp; note card</span> <strong>Rs {order.giftFee.toLocaleString('en-PK')}</strong>
            </p>
          ) : null}
          <p>
            <span>Delivery</span>{' '}
            <strong>{order.deliveryFee === 0 ? 'Free' : `Rs ${order.deliveryFee.toLocaleString('en-PK')}`}</strong>
          </p>
          <p className="summary-total">
            <span>Total — cash on delivery</span> <strong>Rs {order.total.toLocaleString('en-PK')}</strong>
          </p>
        </div>

        <p className="invoice-foot">
          Thank you for growing with SabzBagh. A plant damaged on the way is replaced free —
          just tell us the same day it arrives.
        </p>
      </div>
    </main>
  )
}
