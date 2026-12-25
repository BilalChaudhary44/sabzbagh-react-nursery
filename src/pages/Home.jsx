import { useEffect, useState } from 'react'
import { ArrowRight, ChevronDown, Clock3, Package, ShieldCheck, Sprout, Timer, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import PlantCard from '../components/PlantCard.jsx'
import { categories } from '../data/data.js'
import { useOrders } from '../context/OrdersContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useRecent } from '../context/RecentContext.jsx'
import { useSaved } from '../context/SavedContext.jsx'

const tips = [
  'Tip of the moment: Money Plant grows happily in indirect light.',
  'Tip of the moment: Water early in the morning, never at noon.',
  'Tip of the moment: Yellow leaves usually mean too much water.',
  'Tip of the moment: Turn your pots weekly so plants grow evenly.',
]

const testimonials = [
  {
    name: 'Ayesha Khan — Lahore',
    text: 'My money plant arrived fresh and properly packed, with the care guide I actually understood. Three months on, it is the healthiest plant in my house.',
  },
  {
    name: 'Muhammad Ali — Okara',
    text: 'Ordered on Monday morning, plants were at my door the same evening. One pot had a crack and they replaced it without any argument.',
  },
  {
    name: 'Fatima Noor — Karachi',
    text: 'The Plant Finder matched me with a snake plant for my low-light room. It is still thriving a year later — I have ordered four more plants since.',
  },
]

const faqs = [
  {
    q: 'How do I place an order?',
    a: 'Add plants to your cart, fill in your name, mobile number, city and address, and place the order. We call you to confirm, and you pay cash when the plants arrive.',
  },
  {
    q: 'What are the delivery charges?',
    a: 'Delivery in Okara is Rs 150 and takes 1 day. Other cities are Rs 350 and take 2 to 4 days. Orders of Rs 5,000 or more are delivered free anywhere.',
  },
  {
    q: 'What if my plant arrives damaged?',
    a: 'Tell us the same day it arrives and we replace it free of charge. Every box is packed with the pot fixed in place and marked fragile.',
  },
  {
    q: 'How do I track my order?',
    a: 'Your order appears on the Home page and on the Track Order page automatically. You can also type your order ID or mobile number there to see its status.',
  },
  {
    q: 'I am new to plants. Which one should I start with?',
    a: 'Take the Plant Finder quiz — it matches plants to your light, space and experience. Money Plant and Snake Plant are the most forgiving starters.',
  },
]

// Time left until the Deal of the Week ends (Sunday night).
function dealCountdown(now) {
  const end = new Date(now)
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7))
  end.setHours(23, 59, 59, 999)
  if (end <= now) end.setDate(end.getDate() + 7)
  const diff = Math.max(0, end - now)
  const d = Math.floor(diff / 86400000)
  const h = Math.floor((diff % 86400000) / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  const s = Math.floor((diff % 60000) / 1000)
  return `${d}d ${h}h ${m}m ${s}s`
}

export default function Home() {
  const { plants } = usePlants()
  const { toggleSaved, isSaved } = useSaved()
  const { recentIds } = useRecent()
  const { activeOrders } = useOrders()
  const recentPlants = recentIds
    .map((id) => plants.find((plant) => plant.id === id))
    .filter(Boolean)
    .slice(0, 3)

  // useEffect (1): items are "loaded" here, as if they were coming from a
  // server, and a Loading message shows until they appear.
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setFeatured(plants.slice(0, 3))
      setLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [plants])

  // useEffect (2): a live clock and a rotating green tip, both driven by
  // setInterval. The cleanup function clears the interval, so no timer
  // keeps running after the user leaves this page.
  const [now, setNow] = useState(() => new Date())
  const [tipIndex, setTipIndex] = useState(0)
  const [checkerCity, setCheckerCity] = useState('')
  const [checkerResult, setCheckerResult] = useState('')
  const [openFaq, setOpenFaq] = useState(0)

  const dealPlants = plants.filter((plant) => plant.salePrice).slice(0, 4)

  const checkDelivery = () => {
    const city = checkerCity.trim()
    if (city.length < 3) {
      setCheckerResult('Please write your city name first.')
      return
    }
    if (city.toLowerCase() === 'okara') {
      setCheckerResult('Good news — Okara is our own city. Delivery is Rs 150 and your plants arrive today or tomorrow by our rider. Free on orders of Rs 5,000 or more.')
    } else {
      setCheckerResult(`Yes, we deliver to ${city} by courier in 2 to 4 days for Rs 350. Only small, strong plants travel this way, packed in ventilated boxes. Free on orders of Rs 5,000 or more.`)
    }
  }

  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 1000)
    const tipTimer = setInterval(
      () => setTipIndex((index) => (index + 1) % tips.length),
      4000,
    )
    return () => {
      clearInterval(clock)
      clearInterval(tipTimer)
    }
  }, [])

  return (
    <main>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">
            <Sprout size={15} aria-hidden="true" /> Plant nursery &amp; care guide
          </span>
          <h1>
            Plants that arrive healthy, <em>and stay that way.</em>
          </h1>
          <p>
            SabzBagh delivers hand-picked plants to your door with a simple care guide for
            every pot — how much light, how much water, and how to keep it thriving.
          </p>
          <div className="hero-actions">
            <Link to="/plants" className="btn btn-primary">
              Browse all plants <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/about" className="btn btn-secondary">
              How we deliver
            </Link>
          </div>
          <p className="hero-clock">
            <Clock3 size={16} aria-hidden="true" />
            Nursery time: {now.toLocaleTimeString('en-PK')} — {tips[tipIndex]}
          </p>
        </div>
        <div className="hero-panel">
          <img src="/hero-nursery.jpg" alt="Rows of healthy green plants inside the SabzBagh nursery greenhouse" />
          <div className="hero-panel-caption">
            <p>{plants.length} healthy plants in stock</p>
            <span>Starting from Rs 120</span>
          </div>
        </div>
      </section>

      {activeOrders.length > 0 ? (
        <section className="section active-orders">
          <div className="section-heading section-heading-left">
            <span className="eyebrow">
              <Package size={15} aria-hidden="true" /> Your orders on the way
            </span>
            <h2>Your plants are coming</h2>
            <p>Your active orders stay here until your plants reach you.</p>
          </div>
          <div className="active-order-grid">
            {activeOrders.map((order) => (
              <article key={order.id} className="active-order-card">
                <p className="active-order-head">
                  <strong>{order.id}</strong>
                  <span className="order-status-chip">{order.status}</span>
                </p>
                <p className="active-order-items">
                  {order.items.map((item) => `${item.name} × ${item.qty}`).join(', ')}
                </p>
                <p className="active-order-meta">
                  Total Rs {order.total.toLocaleString('en-PK')} (cash on delivery) — placed{' '}
                  {new Date(order.placedAt).toLocaleDateString('en-PK')} — delivery to{' '}
                  {order.customer.city}
                </p>
                <div className="form-button-row">
                  <Link to="/track" className="btn btn-primary">
                    Track this order
                  </Link>
                  <Link to={`/invoice/${order.id}`} className="btn btn-secondary">
                    Invoice
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">Shop by category</span>
          <h2>Find the right plant for your space</h2>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link key={category} to="/plants" className="category-card">
              <strong>{category}</strong>
              <span>
                {plants.filter((plant) => plant.category === category).length}{' '}
                {plants.filter((plant) => plant.category === category).length === 1
                  ? 'plant'
                  : 'plants'}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">Featured plants</span>
          <h2>Loved by our customers</h2>
        </div>
        {loading ? (
          <p className="loading">Loading...</p>
        ) : (
          <div className="card-grid">
            {featured.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                isSaved={isSaved(plant.id)}
                onToggleSave={toggleSaved}
              />
            ))}
          </div>
        )}
      </section>

      {dealPlants.length > 0 ? (
        <section className="section deal-section">
          <div className="section-heading">
            <span className="eyebrow">
              <Timer size={15} aria-hidden="true" /> Deal of the Week — ends in {dealCountdown(now)}
            </span>
            <h2>20% off these plants, this week only</h2>
          </div>
          <div className="card-grid">
            {dealPlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                isSaved={isSaved(plant.id)}
                onToggleSave={toggleSaved}
              />
            ))}
          </div>
        </section>
      ) : null}

      {recentPlants.length > 0 ? (
        <section className="section">
          <div className="section-heading">
            <span className="eyebrow">Pick up where you left off</span>
            <h2>Recently viewed</h2>
          </div>
          <div className="card-grid">
            {recentPlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                isSaved={isSaved(plant.id)}
                onToggleSave={toggleSaved}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="section finder-banner">
        <div>
          <span className="eyebrow">Not sure what to pick?</span>
          <h2>Try the Plant Finder</h2>
          <p>Answer 4 quick questions about your light, space and experience — we will match you with plants that will actually thrive with you.</p>
        </div>
        <Link to="/finder" className="btn btn-primary">
          Find my plant <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>

      <section className="section promise-grid">
        <article>
          <ShieldCheck size={26} aria-hidden="true" />
          <h3>Healthy plant promise</h3>
          <p>If a plant reaches you broken or badly damaged, we replace it free.</p>
        </article>
        <article>
          <Truck size={26} aria-hidden="true" />
          <h3>Packed like a living thing</h3>
          <p>Pots are fixed in ventilated boxes, marked fragile, and sent with care.</p>
        </article>
        <article>
          <Sprout size={26} aria-hidden="true" />
          <h3>Care guide with every plant</h3>
          <p>Light, water and difficulty are written on every plant page, in plain words.</p>
        </article>
      </section>

      <section className="section checker-section">
        <div className="section-heading">
          <span className="eyebrow">
            <Truck size={15} aria-hidden="true" /> Delivery checker
          </span>
          <h2>Do we deliver to your city?</h2>
          <p>Write your city and see the charges and time straight away.</p>
        </div>
        <div className="toolbar checker-bar">
          <label className="search-box">
            <input
              type="text"
              value={checkerCity}
              onChange={(event) => setCheckerCity(event.target.value)}
              placeholder="Your city, e.g. Lahore"
              aria-label="Your city"
            />
          </label>
          <button type="button" className="btn btn-primary" onClick={checkDelivery}>
            Check delivery
          </button>
        </div>
        {checkerResult ? (
          <p className="delivery-note checker-result" role="status">
            {checkerResult}
          </p>
        ) : null}
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">Customer words</span>
          <h2>Loved across Pakistan</h2>
        </div>
        <div className="category-grid testimonials-grid">
          {testimonials.map((item) => (
            <article key={item.name} className="category-card testimonial-card">
              <p>“{item.text}”</p>
              <strong>{item.name}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="section faq-section">
        <div className="section-heading">
          <span className="eyebrow">Good to know</span>
          <h2>Common questions</h2>
        </div>
        <div className="faq-list">
          {faqs.map((item, index) => (
            <div key={item.q} className="faq-item">
              <button
                type="button"
                className="faq-question"
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                aria-expanded={openFaq === index}
              >
                {item.q}
                <ChevronDown size={18} aria-hidden="true" className={openFaq === index ? 'faq-open' : ''} />
              </button>
              {openFaq === index ? <p className="faq-answer">{item.a}</p> : null}
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
