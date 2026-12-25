import { memo, useState } from 'react'
import { Droplets, Flower2, GitCompareArrows, Heart, Leaf, ShoppingCart, Sprout, Sun, TreePine, Wind } from 'lucide-react'
import { Link } from 'react-router-dom'
import Stars from './Stars.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useCompare } from '../context/CompareContext.jsx'
import { useReviews } from '../context/ReviewsContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export const categoryIcons = {
  Indoor: Sprout,
  Outdoor: TreePine,
  Flowering: Flower2,
  'Air-Purifying': Wind,
}

// The price a customer actually pays: the sale price when this plant is
// in the Deal of the Week, otherwise the normal price. Every total in the
// app (card, cart, orders, invoice) goes through this one function.
export function effectivePrice(plant) {
  return plant.salePrice ?? plant.price
}

// One place decides how a plant's stock is labelled, so the card, the
// details page and the admin dashboard always agree.
export function stockInfo(plant) {
  const stock = plant.stock ?? 10
  if (stock <= 0) return { label: 'Out of Stock', className: 'stock-out' }
  if (stock <= 5) return { label: `Low Stock — only ${stock} left`, className: 'stock-low' }
  return { label: 'In Stock', className: 'stock-in' }
}

// Reusable card for one plant. Wrapped in React.memo: it re-renders only
// when its own props (plant, isSaved or the save handler) actually change.
// The save handler it receives is wrapped in useCallback in SavedContext.
function PlantCard({ plant, isSaved, onToggleSave }) {
  const Icon = categoryIcons[plant.category] || Leaf
  const [imgError, setImgError] = useState(false)
  const { addToCart } = useCart()
  const { compareIds, toggleCompare } = useCompare()
  const { averageRating } = useReviews()
  const { showToast } = useToast()

  const stock = stockInfo(plant)
  const inCompare = compareIds.includes(plant.id)
  const rating = averageRating(plant)

  const handleCompare = () => {
    const result = toggleCompare(plant.id)
    if (result === 'full') showToast('You can compare at most 3 plants.')
    else if (result === 'added') showToast(`${plant.name} added to compare.`)
  }

  return (
    <article className="plant-card">
      <div className={`plant-art plant-art-${plant.id % 4}`}>
        {plant.image && !imgError ? (
          <img
            src={plant.image}
            alt={plant.name}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <Icon size={54} strokeWidth={1.4} aria-hidden="true" />
        )}
        <span className="plant-category">{plant.category}</span>
        <span className={`stock-badge ${stock.className}`}>{stock.label}</span>
        {plant.salePrice ? <span className="sale-badge">Sale −20%</span> : null}
      </div>
      <div className="plant-body">
        <h3>{plant.name}</h3>
        <p className="plant-rating">
          <Stars value={rating} /> <span>{rating.toFixed(1)}</span>
        </p>
        <p className="plant-care">
          <span>
            <Sun size={14} aria-hidden="true" /> {plant.sunlight}
          </span>
          <span>
            <Droplets size={14} aria-hidden="true" /> {plant.watering}
          </span>
        </p>
        <div className="plant-footer">
          <span className="plant-price">
            {plant.salePrice ? (
              <>
                <s className="price-old">Rs {plant.price.toLocaleString('en-PK')}</s>{' '}
                Rs {plant.salePrice.toLocaleString('en-PK')}
              </>
            ) : (
              <>Rs {plant.price.toLocaleString('en-PK')}</>
            )}
          </span>
          <div className="plant-actions">
            <button
              type="button"
              className={`save-btn${isSaved ? ' save-btn-saved' : ''}`}
              onClick={() => onToggleSave(plant.id)}
              aria-pressed={isSaved}
            >
              <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <Link to={`/plant/${plant.id}`} className="details-link">
              Details
            </Link>
          </div>
        </div>
        <div className="plant-footer plant-footer-second">
          <button
            type="button"
            className="btn btn-primary cart-btn"
            disabled={stock.className === 'stock-out'}
            onClick={() => {
              addToCart(plant.id)
              showToast(`${plant.name} added to cart.`)
            }}
          >
            <ShoppingCart size={15} aria-hidden="true" />
            {stock.className === 'stock-out' ? 'Out of stock' : 'Add to Cart'}
          </button>
          <button
            type="button"
            className={`save-btn${inCompare ? ' save-btn-saved' : ''}`}
            onClick={handleCompare}
            aria-pressed={inCompare}
          >
            <GitCompareArrows size={15} aria-hidden="true" />
            {inCompare ? 'Comparing' : 'Compare'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default memo(PlantCard)
