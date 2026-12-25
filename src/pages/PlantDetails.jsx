import { useEffect, useState } from 'react'
import { ArrowLeft, BellPlus, Droplets, Gauge, Heart, Leaf, ShoppingCart, Sparkles, Star, Sun } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import PlantCard, { categoryIcons, stockInfo } from '../components/PlantCard.jsx'
import Stars from '../components/Stars.jsx'
import { useCart } from '../context/CartContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useRecent } from '../context/RecentContext.jsx'
import { useReminders } from '../context/RemindersContext.jsx'
import { useReviews } from '../context/ReviewsContext.jsx'
import { useSaved } from '../context/SavedContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function PlantDetails() {
  // useParams: reads the :id from the URL, e.g. /plant/3 shows plant 3 only.
  const { id } = useParams()
  // useNavigate: the Back button navigates programmatically, not by a link.
  const navigate = useNavigate()
  const { plants } = usePlants()
  const { toggleSaved, isSaved } = useSaved()
  const { addToCart } = useCart()
  const { getReviews, addReview, averageRating } = useReviews()
  const { addReminder } = useReminders()
  const { addRecent } = useRecent()
  const { showToast } = useToast()
  const [imgError, setImgError] = useState(false)
  const [reviewForm, setReviewForm] = useState({ name: '', rating: '5', text: '' })
  const [reviewError, setReviewError] = useState('')
  const [reminderDate, setReminderDate] = useState('')

  const plant = plants.find((item) => item.id === Number(id))

  // Remember this visit for the "Recently viewed" row on the Home page.
  useEffect(() => {
    if (plant) addRecent(plant.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (!plant) {
    return (
      <main className="section page">
        <div className="empty-state">
          <h2>Plant not found</h2>
          <p>We could not find a plant with this link. It may have been sold or removed.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/plants')}>
            <ArrowLeft size={17} aria-hidden="true" /> Back to Plants
          </button>
        </div>
      </main>
    )
  }

  const Icon = categoryIcons[plant.category] || Leaf
  const saved = isSaved(plant.id)
  const stock = stockInfo(plant)
  const rating = averageRating(plant)
  const reviews = getReviews(plant.id)
  const related = plants
    .filter((item) => item.category === plant.category && item.id !== plant.id)
    .slice(0, 3)

  const handleReview = (event) => {
    event.preventDefault()
    if (reviewForm.name.trim().length < 3) {
      setReviewError('Please write your name.')
      return
    }
    if (reviewForm.text.trim().length < 10) {
      setReviewError('Please write a review of at least 10 characters.')
      return
    }
    addReview(plant.id, {
      name: reviewForm.name.trim(),
      rating: Number(reviewForm.rating),
      text: reviewForm.text.trim(),
    })
    setReviewForm({ name: '', rating: '5', text: '' })
    setReviewError('')
    showToast('Thank you — your review is live below.')
  }

  const handleReminder = (event) => {
    event.preventDefault()
    if (!reminderDate) return
    addReminder({
      plantId: plant.id,
      plantName: plant.name,
      date: reminderDate,
      note: `Water your ${plant.name} (${plant.watering.toLowerCase()}).`,
    })
    setReminderDate('')
    showToast(`Watering reminder set for ${plant.name}. Find it in My Garden.`)
  }

  return (
    <main className="section page">
      <button type="button" className="btn btn-secondary back-btn" onClick={() => navigate('/plants')}>
        <ArrowLeft size={17} aria-hidden="true" /> Back to Plants
      </button>

      <div className="details-layout">
        <div className={`plant-art plant-art-large plant-art-${plant.id % 4}`}>
          {plant.image && !imgError ? (
            <img src={plant.image} alt={plant.name} onError={() => setImgError(true)} />
          ) : (
            <Icon size={110} strokeWidth={1} aria-hidden="true" />
          )}
          <span className="plant-category">{plant.category}</span>
          <span className={`stock-badge ${stock.className}`}>{stock.label}</span>
        </div>

        <div className="details-body">
          <h2>{plant.name}</h2>
          <p className="plant-rating details-rating">
            <Stars value={rating} size={17} /> <span>{rating.toFixed(1)} — {reviews.length} reviews</span>
          </p>
          <p className="details-price">
            {plant.salePrice ? (
              <>
                <s className="price-old">Rs {plant.price.toLocaleString('en-PK')}</s> Rs{' '}
                {plant.salePrice.toLocaleString('en-PK')}{' '}
                <span className="sale-inline">Deal of the Week −20%</span>
              </>
            ) : (
              <>Rs {plant.price.toLocaleString('en-PK')}</>
            )}
          </p>
          <p>{plant.description}</p>

          <div className="care-grid">
            <div>
              <Sun size={19} aria-hidden="true" />
              <strong>Sunlight</strong>
              <span>{plant.sunlight}</span>
            </div>
            <div>
              <Droplets size={19} aria-hidden="true" />
              <strong>Watering</strong>
              <span>{plant.watering}</span>
            </div>
            <div>
              <Gauge size={19} aria-hidden="true" />
              <strong>Difficulty</strong>
              <span>{plant.difficulty}</span>
            </div>
            <div>
              <Sparkles size={19} aria-hidden="true" />
              <strong>Benefits</strong>
              <span>{plant.benefits}</span>
            </div>
          </div>

          <div className="details-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={stock.className === 'stock-out'}
              onClick={() => {
                addToCart(plant.id)
                showToast(`${plant.name} added to cart.`)
              }}
            >
              <ShoppingCart size={17} aria-hidden="true" />
              {stock.className === 'stock-out' ? 'Out of stock' : 'Add to Cart'}
            </button>
            <button
              type="button"
              className={`save-btn save-btn-large${saved ? ' save-btn-saved' : ''}`}
              onClick={() => toggleSaved(plant.id)}
              aria-pressed={saved}
            >
              <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
              {saved ? 'Saved to My Garden' : 'Save to My Garden'}
            </button>
          </div>

          <form className="reminder-box" onSubmit={handleReminder}>
            <label>
              <BellPlus size={16} aria-hidden="true" /> Remind me to water this plant on
              <input
                type="date"
                value={reminderDate}
                onChange={(event) => setReminderDate(event.target.value)}
                aria-label="Watering reminder date"
              />
            </label>
            <button type="submit" className="btn btn-secondary" disabled={!reminderDate}>
              Set reminder
            </button>
          </form>

          <p className="delivery-note">
            Delivery: packed in a fixed, ventilated box and marked fragile. Same-city delivery
            in 1 day, other cities in 2 to 4 days, cash on delivery. A plant damaged on the way
            is replaced free.
          </p>
        </div>
      </div>

      <section className="details-section">
        <h2>Customer reviews</h2>
        <div className="reviews-layout">
          <ul className="review-list">
            {reviews.map((review, index) => (
              <li key={`${review.name}-${index}`} className="review-item">
                <p className="review-head">
                  <strong>{review.name}</strong>
                  <Stars value={review.rating} />
                </p>
                <p>{review.text}</p>
              </li>
            ))}
          </ul>

          <form className="contact-form" onSubmit={handleReview} noValidate>
            <h3>
              <Star size={17} aria-hidden="true" /> Write a review
            </h3>
            <label>
              Your name
              <input
                type="text"
                value={reviewForm.name}
                onChange={(event) => setReviewForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="e.g. Ali Raza"
              />
            </label>
            <label>
              Rating
              <select
                value={reviewForm.rating}
                onChange={(event) => setReviewForm((prev) => ({ ...prev, rating: event.target.value }))}
              >
                <option value="5">5 — Excellent</option>
                <option value="4">4 — Good</option>
                <option value="3">3 — Average</option>
                <option value="2">2 — Poor</option>
                <option value="1">1 — Very poor</option>
              </select>
            </label>
            <label>
              Your review
              <textarea
                rows="3"
                value={reviewForm.text}
                onChange={(event) => setReviewForm((prev) => ({ ...prev, text: event.target.value }))}
                placeholder="How is this plant doing at your home?"
              />
            </label>
            {reviewError ? (
              <p className="form-error" role="alert">
                {reviewError}
              </p>
            ) : null}
            <button type="submit" className="btn btn-primary">
              Post review
            </button>
          </form>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="details-section">
          <h2>You may also like</h2>
          <div className="card-grid">
            {related.map((item) => (
              <PlantCard key={item.id} plant={item} isSaved={isSaved(item.id)} onToggleSave={toggleSaved} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  )
}
