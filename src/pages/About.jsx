import { useState } from 'react'
import { Box, PhoneCall, ShieldCheck, Truck } from 'lucide-react'
import { useMessages } from '../context/MessagesContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const deliverySteps = [
  {
    icon: PhoneCall,
    title: '1. Order & confirmation',
    text: 'Pick your plants, save them to My Garden, then send us your name, mobile number and address through the form below. We call you back to confirm the order and the delivery charges. Payment is cash on delivery.',
  },
  {
    icon: Box,
    title: '2. Safe packing',
    text: 'The pot is fixed inside a strong box so it cannot move, the soil is covered so it does not spill, and the box has small air holes so the plant can breathe. Every box is marked: Fragile — Living Plant, Handle With Care.',
  },
  {
    icon: Truck,
    title: '3. Delivery',
    text: 'In our own city our rider delivers the same day or the next day, and large delicate plants only travel this way. To other cities we send small, strong plants by courier in 2 to 4 days.',
  },
  {
    icon: ShieldCheck,
    title: '4. Free replacement',
    text: 'If a plant reaches you broken or in very poor condition, tell us the same day and we replace it free of charge.',
  },
]

export default function About() {
  const { plants } = usePlants()
  const { addMessage } = useMessages()
  const { showToast } = useToast()
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (form.name.trim().length < 3) {
      setError('Please write your full name.')
      return
    }
    if (!/^0\d{10}$/.test(form.phone.trim())) {
      setError('Please write a valid mobile number, e.g. 03001234567.')
      return
    }
    if (form.message.trim().length < 10) {
      setError('Please write a message of at least 10 characters.')
      return
    }
    setError('')
    // The message lands in the admin dashboard inbox.
    addMessage({ name: form.name.trim(), phone: form.phone.trim(), message: form.message.trim() })
    setSent(true)
    showToast('Message sent to the nursery.')
  }

  return (
    <main className="section page">
      <div className="section-heading section-heading-left">
        <span className="eyebrow">About SabzBagh</span>
        <h2>A nursery that teaches, not just sells</h2>
        <p>
          SabzBagh started in Okara with one simple observation: most plants in our homes do
          not die because people do not care — they die because nobody told the buyer how much
          light and water that plant needs. So every one of our {plants.length} plants comes
          with a plain-words care guide, and our team answers care questions even after you
          have bought the plant.
        </p>
      </div>

      <div className="section-heading section-heading-left">
        <h2>How we deliver your plants</h2>
      </div>
      <div className="delivery-grid">
        {deliverySteps.map((step) => (
          <article key={step.title} className="delivery-card">
            <step.icon size={26} aria-hidden="true" />
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </article>
        ))}
      </div>

      <div className="contact-layout">
        <div>
          <h2>Contact &amp; order</h2>
          <p>
            Visit us at Green Town Road, Okara, call 0300 1234567, or write to
            hello@sabzbagh.example. To place an order, save your plants to My Garden and send
            this form — we will call you to confirm.
          </p>
          <p>Open Monday to Saturday, 9am to 7pm. Closed on Fridays from 12pm to 3pm.</p>
        </div>

        {sent ? (
          <div className="form-success" role="status">
            <h3>Message received</h3>
            <p>
              Thank you, {form.name.trim()}. Your message has been noted and we will contact
              you on {form.phone.trim()} shortly.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setForm({ name: '', phone: '', message: '' })
                setSent(false)
              }}
            >
              Send another message
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <label>
              Full name
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Ali Raza"
              />
            </label>
            <label>
              Mobile number
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="03001234567"
              />
            </label>
            <label>
              Message or order details
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                rows="4"
                placeholder="Which plants do you want, and what is your delivery address?"
              />
            </label>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn btn-primary">
              Send message
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
