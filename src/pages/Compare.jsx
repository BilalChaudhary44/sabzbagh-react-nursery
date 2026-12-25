import { useMemo } from 'react'
import { Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Stars from '../components/Stars.jsx'
import { effectivePrice, stockInfo } from '../components/PlantCard.jsx'
import { useCompare } from '../context/CompareContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useReviews } from '../context/ReviewsContext.jsx'

// Compare page: the plants chosen with the Compare button on the cards,
// shown side by side so the differences are easy to see.
export default function Compare() {
  const { plants } = usePlants()
  const { compareIds, toggleCompare, clearCompare } = useCompare()
  const { averageRating } = useReviews()

  const selected = useMemo(
    () => compareIds.map((id) => plants.find((plant) => plant.id === id)).filter(Boolean),
    [compareIds, plants],
  )

  if (selected.length === 0) {
    return (
      <main className="section page">
        <div className="empty-state">
          <h3>Nothing to compare yet</h3>
          <p>Press Compare on any plant card — you can choose up to 3 plants and see them side by side here.</p>
          <Link to="/plants" className="btn btn-primary">
            Browse plants
          </Link>
        </div>
      </main>
    )
  }

  const rows = [
    {
      label: 'Price',
      value: (plant) =>
        plant.salePrice
          ? `Rs ${plant.salePrice.toLocaleString('en-PK')} (sale, was Rs ${plant.price.toLocaleString('en-PK')})`
          : `Rs ${plant.price.toLocaleString('en-PK')}`,
    },
    { label: 'Category', value: (plant) => plant.category },
    {
      label: 'Rating',
      value: (plant) => (
        <span className="compare-stars">
          <Stars value={averageRating(plant)} /> {averageRating(plant).toFixed(1)}
        </span>
      ),
    },
    { label: 'Sunlight', value: (plant) => plant.sunlight },
    { label: 'Watering', value: (plant) => plant.watering },
    { label: 'Difficulty', value: (plant) => plant.difficulty },
    { label: 'Stock', value: (plant) => stockInfo(plant).label },
    { label: 'Benefits', value: (plant) => plant.benefits },
  ]

  return (
    <main className="section page">
      <div className="admin-head">
        <div className="section-heading section-heading-left">
          <span className="eyebrow">Side by side</span>
          <h2>Compare plants</h2>
          <p>The cheapest plant in this comparison is marked, so the value choice stands out.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={clearCompare}>
          Clear all
        </button>
      </div>

      <div className="compare-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th scope="col">Feature</th>
              {selected.map((plant) => (
                <th key={plant.id} scope="col">
                  <Link to={`/plant/${plant.id}`}>{plant.name}</Link>
                  <button
                    type="button"
                    className="compare-remove"
                    onClick={() => toggleCompare(plant.id)}
                    aria-label={`Remove ${plant.name} from comparison`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {selected.map((plant) => (
                  <td
                    key={plant.id}
                    className={
                      row.label === 'Price' &&
                      effectivePrice(plant) === Math.min(...selected.map((p) => effectivePrice(p)))
                        ? 'compare-best'
                        : ''
                    }
                  >
                    {row.value(plant)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
