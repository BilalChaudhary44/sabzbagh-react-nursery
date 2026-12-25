import { useMemo, useState } from 'react'
import { Minus, Plus, Trash2, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { effectivePrice } from '../components/PlantCard.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useOrders } from '../context/OrdersContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

// Delivery charges: Okara is the nursery's own city. Orders of Rs 5,000
// or more are delivered free anywhere.
export function deliveryFee(city, subtotal) {
  if (subtotal >= 5000) return 0
  return city.trim().toLowerCase() === 'okara' ? 150 : 350
}

export default function Cart() {
  const { items, setQty, removeFromCart, clearCart } = useCart()
  const { plants, updatePlant } = usePlants()
  const { placeOrder } = useOrders()
  const { showToast } = useToast()

  const [promo, setPromo] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [promoError, setPromoError] = useState('')
  const [giftWrap, setGiftWrap] = useState(false)
  const [giftNote, setGiftNote] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '' })
  const [error, setError] = useState('')
  const [placed, setPlaced] = useState(null)

  const lines = useMemo(
    () =>
      items
        .map((item) => ({ plant: plants.find((plant) => plant.id === item.id), qty: item.qty }))
        .filter((line) => line.plant),
    [items, plants],
  )

  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + effectivePrice(line.plant) * line.qty, 0),
    [lines],
  )
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0
  const giftFee = giftWrap ? 100 : 0
  const fee = lines.length > 0 ? deliveryFee(form.city, subtotal - discount) : 0
  const total = subtotal - discount + giftFee + fee

  const handlePromo = () => {
    if (promo.trim().toUpperCase() === 'SABZ10') {
      setPromoApplied(true)
      setPromoError('')
      showToast('Promo applied: 10% discount.')
    } else {
      setPromoApplied(false)
      setPromoError('This promo code is not valid. Try SABZ10.')
    }
  }

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const handleOrder = (event) => {
    event.preventDefault()
    if (form.name.trim().length < 3) {
      setError('Please write your full name.')
      return
    }
    if (!/^0\d{10}$/.test(form.phone.trim())) {
      setError('Please write a valid mobile number, e.g. 03001234567.')
      return
    }
    if (form.city.trim().length < 3) {
      setError('Please write your city.')
      return
    }
    if (form.address.trim().length < 10) {
      setError('Please write your full delivery address (at least 10 characters).')
      return
    }
    const order = placeOrder({
      items: lines.map((line) => ({
        id: line.plant.id,
        name: line.plant.name,
        price: effectivePrice(line.plant),
        qty: line.qty,
      })),
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
      },
      subtotal,
      discount,
      giftFee,
      giftNote: giftWrap ? giftNote.trim() : '',
      deliveryFee: fee,
      total,
    })
    // Ordered plants leave the shelf: reduce their stock.
    lines.forEach((line) => {
      updatePlant(line.plant.id, { stock: Math.max(0, (line.plant.stock ?? 10) - line.qty) })
    })
    clearCart()
    setPlaced(order)
    setError('')
  }

  if (placed) {
    return (
      <main className="section page">
        <div className="form-success order-success" role="status">
          <h2>Order placed — thank you!</h2>
          <p>
            Your order ID is <strong>{placed.id}</strong>. We will call {placed.customer.phone}{' '}
            to confirm, and payment of Rs {placed.total.toLocaleString('en-PK')} is cash on
            delivery.
          </p>
          <p>Keep your order ID safe — you can follow your delivery with it any time.</p>
          <div className="hero-actions">
            <Link to="/track" className="btn btn-primary">
              Track my order
            </Link>
            <Link to={`/invoice/${placed.id}`} className="btn btn-secondary">
              View invoice
            </Link>
            <Link to="/plants" className="btn btn-secondary">
              Continue shopping
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="section page">
      <div className="section-heading section-heading-left">
        <span className="eyebrow">Your basket</span>
        <h2>Shopping Cart</h2>
        <p>Review your plants, apply a promo code, and place your order — payment is cash on delivery.</p>
      </div>

      {lines.length === 0 ? (
        <div className="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add plants from the nursery shelf and they will appear here, ready to order.</p>
          <Link to="/plants" className="btn btn-primary">
            Browse plants
          </Link>
        </div>
      ) : (
        <div className="contact-layout">
          <div>
            <ul className="cart-list">
              {lines.map(({ plant, qty }) => (
                <li key={plant.id} className="cart-item">
                  <div>
                    <strong>{plant.name}</strong>
                    <span>
                      Rs {effectivePrice(plant).toLocaleString('en-PK')} each
                      {plant.salePrice ? ' (sale price)' : ''} —{' '}
                      {(plant.stock ?? 0) > 0 ? `${plant.stock} in stock` : 'out of stock'}
                    </span>
                  </div>
                  <div className="qty-controls">
                    <button type="button" onClick={() => setQty(plant.id, qty - 1)} aria-label={`Reduce quantity of ${plant.name}`}>
                      <Minus size={15} aria-hidden="true" />
                    </button>
                    <span aria-label="Quantity">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty(plant.id, Math.min(qty + 1, Math.max(plant.stock ?? 10, 1)))}
                      aria-label={`Increase quantity of ${plant.name}`}
                    >
                      <Plus size={15} aria-hidden="true" />
                    </button>
                  </div>
                  <span className="cart-line-total">Rs {(effectivePrice(plant) * qty).toLocaleString('en-PK')}</span>
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => removeFromCart(plant.id)}
                    aria-label={`Remove ${plant.name} from cart`}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="promo-row">
              <input
                type="text"
                value={promo}
                onChange={(event) => setPromo(event.target.value)}
                placeholder="Promo code (try SABZ10)"
                aria-label="Promo code"
              />
              <button type="button" className="btn btn-secondary" onClick={handlePromo}>
                Apply
              </button>
            </div>
            {promoError ? (
              <p className="form-error" role="alert">
                {promoError}
              </p>
            ) : null}
            {promoApplied ? <p className="form-success-inline">SABZ10 applied — 10% discount added below.</p> : null}

            <div className="gift-box">
              <label className="gift-toggle">
                <input type="checkbox" checked={giftWrap} onChange={(event) => setGiftWrap(event.target.checked)} />
                This is a gift — add gift wrap and a note card (+ Rs 100)
              </label>
              {giftWrap ? (
                <input
                  type="text"
                  value={giftNote}
                  onChange={(event) => setGiftNote(event.target.value)}
                  placeholder="Write the note for the card, e.g. Happy Birthday, Ammi!"
                  aria-label="Gift note"
                  maxLength={120}
                />
              ) : null}
            </div>

            <div className="order-summary">
              <p>
                <span>Subtotal</span> <strong>Rs {subtotal.toLocaleString('en-PK')}</strong>
              </p>
              {discount > 0 ? (
                <p>
                  <span>Promo discount (10%)</span> <strong>− Rs {discount.toLocaleString('en-PK')}</strong>
                </p>
              ) : null}
              {giftFee > 0 ? (
                <p>
                  <span>Gift wrap &amp; note card</span> <strong>Rs {giftFee.toLocaleString('en-PK')}</strong>
                </p>
              ) : null}
              <p>
                <span>
                  <Truck size={15} aria-hidden="true" /> Delivery {fee === 0 ? '(free over Rs 5,000)' : form.city.trim().toLowerCase() === 'okara' ? '(Okara)' : '(other city)'}
                </span>
                <strong>{fee === 0 ? 'Free' : `Rs ${fee}`}</strong>
              </p>
              <p className="summary-total">
                <span>Total (cash on delivery)</span> <strong>Rs {total.toLocaleString('en-PK')}</strong>
              </p>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleOrder} noValidate>
            <h3>Delivery details</h3>
            <label>
              Full name
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Ali Raza" />
            </label>
            <label>
              Mobile number
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="03001234567" />
            </label>
            <label>
              City
              <input type="text" name="city" value={form.city} onChange={handleChange} placeholder="e.g. Okara" />
            </label>
            <label>
              Full address
              <textarea name="address" value={form.address} onChange={handleChange} rows="3" placeholder="House, street, area" />
            </label>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn btn-primary">
              Place order — Rs {total.toLocaleString('en-PK')}
            </button>
          </form>
        </div>
      )}
    </main>
  )
}
