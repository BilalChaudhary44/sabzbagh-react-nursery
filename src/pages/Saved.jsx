import { useMemo } from 'react'
import { BellRing, ShoppingCart, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import PlantCard, { effectivePrice } from '../components/PlantCard.jsx'
import { useCart } from '../context/CartContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useReminders } from '../context/RemindersContext.jsx'
import { useSaved } from '../context/SavedContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Saved() {
  const { plants } = usePlants()
  const { savedIds, toggleSaved, isSaved } = useSaved()
  const { reminders, removeReminder } = useReminders()
  const { addToCart } = useCart()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // Only the saved items are shown here — the same SavedContext list that
  // the Plants page writes to, so both pages always agree.
  const savedPlants = useMemo(
    () => plants.filter((plant) => savedIds.includes(plant.id)),
    [plants, savedIds],
  )

  const total = useMemo(
    () => savedPlants.reduce((sum, plant) => sum + effectivePrice(plant), 0),
    [savedPlants],
  )

  const addAllToCart = () => {
    const available = savedPlants.filter((plant) => (plant.stock ?? 0) > 0)
    available.forEach((plant) => addToCart(plant.id))
    if (available.length === 0) {
      showToast('All saved plants are out of stock right now.')
      return
    }
    showToast(`${available.length} saved plants added to cart.`)
    navigate('/cart')
  }

  return (
    <main className="section page">
      <div className="section-heading section-heading-left">
        <span className="eyebrow">Your collection</span>
        <h2>My Garden</h2>
        <p>Plants you saved live here, even after you refresh the page.</p>
      </div>

      {savedPlants.length > 0 ? (
        <>
          <p className="result-count">
            {savedPlants.length} saved {savedPlants.length === 1 ? 'plant' : 'plants'} — total
            value Rs {total.toLocaleString('en-PK')}
          </p>
          <div className="saved-actions">
            <button type="button" className="btn btn-primary" onClick={addAllToCart}>
              <ShoppingCart size={16} aria-hidden="true" /> Add all saved plants to cart
            </button>
          </div>
          <div className="card-grid">
            {savedPlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                isSaved={isSaved(plant.id)}
                onToggleSave={toggleSaved}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <h3>Your garden is empty</h3>
          <p>
            You have not saved any plant yet. Browse the nursery and press Save on the plants
            you like — they will wait for you here.
          </p>
          <Link to="/plants" className="btn btn-primary">
            Browse plants
          </Link>
        </div>
      )}

      {reminders.length > 0 ? (
        <section className="details-section">
          <h2>
            <BellRing size={20} aria-hidden="true" /> Your watering reminders
          </h2>
          <ul className="admin-list">
            {reminders.map((reminder) => (
              <li key={reminder.id}>
                <div>
                  <strong>{reminder.plantName}</strong>
                  <span>
                    {reminder.note} — on {new Date(`${reminder.date}T00:00:00`).toLocaleDateString('en-PK')}
                  </span>
                </div>
                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => removeReminder(reminder.id)}
                  aria-label={`Delete reminder for ${reminder.plantName}`}
                >
                  <Trash2 size={15} aria-hidden="true" /> Done
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  )
}
