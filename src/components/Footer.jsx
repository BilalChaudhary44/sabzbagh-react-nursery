import { useState } from 'react'
import { Leaf, Mail, MapPin, Phone, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import useLocalStorage from '../hooks/useLocalStorage.js'

// Footer with a newsletter signup: subscribers are kept in localStorage
// with the useLocalStorage custom hook.
export default function Footer() {
  const [subscribers, setSubscribers] = useLocalStorage('sabzbagh-newsletter', [])
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const subscribe = (event) => {
    event.preventDefault()
    const value = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setMessage('Please write a valid email address.')
      return
    }
    if (subscribers.includes(value)) {
      setMessage('You are already subscribed — welcome back!')
      return
    }
    setSubscribers((prev) => [...prev, value])
    setEmail('')
    setMessage('Subscribed! One short plant-care email every month, no spam.')
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-col">
          <p className="footer-brand">
            <Leaf size={18} aria-hidden="true" /> SabzBagh
          </p>
          <p>
            A small plant nursery with a big promise: healthy plants, honest prices and a
            care guide with every plant, so your garden keeps growing.
          </p>
        </div>
        <div className="footer-col">
          <p className="footer-heading">Explore</p>
          <Link to="/">Home</Link>
          <Link to="/plants">All Plants</Link>
          <Link to="/finder">Plant Finder</Link>
          <Link to="/my-garden">My Garden</Link>
          <Link to="/track">Track Order</Link>
          <Link to="/about">About &amp; Contact</Link>
        </div>
        <div className="footer-col">
          <p className="footer-heading">Visit the nursery</p>
          <p>
            <MapPin size={15} aria-hidden="true" /> Green Town Road, Okara, Pakistan
          </p>
          <p>
            <Phone size={15} aria-hidden="true" /> 0300 1234567
          </p>
          <p>
            <Mail size={15} aria-hidden="true" /> hello@sabzbagh.example
          </p>
        </div>
        <div className="footer-col">
          <p className="footer-heading">Plant-care newsletter</p>
          <p>One short email a month: seasonal care tips and the Deal of the Week.</p>
          <form className="newsletter-form" onSubmit={subscribe} noValidate>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your email address"
              aria-label="Email address for newsletter"
            />
            <button type="submit" className="btn btn-primary newsletter-btn">
              <Send size={15} aria-hidden="true" /> Join
            </button>
          </form>
          {message ? (
            <p className="newsletter-message" role="status">
              {message}
            </p>
          ) : null}
        </div>
      </div>
      <p className="footer-bottom">© 2026 SabzBagh Nursery. Grown with care in Pakistan.</p>
    </footer>
  )
}
