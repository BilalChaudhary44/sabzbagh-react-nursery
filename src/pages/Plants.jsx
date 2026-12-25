import { useMemo, useRef, useState } from 'react'
import { GitCompareArrows, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import PlantCard from '../components/PlantCard.jsx'
import { categories } from '../data/data.js'
import { useCompare } from '../context/CompareContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useReviews } from '../context/ReviewsContext.jsx'
import { useSaved } from '../context/SavedContext.jsx'

const PAGE_SIZE = 12

const priceRanges = [
  { value: 'all', label: 'All prices', test: () => true },
  { value: 'under500', label: 'Under Rs 500', test: (price) => price < 500 },
  { value: '500to1000', label: 'Rs 500 to 1,000', test: (price) => price >= 500 && price <= 1000 },
  { value: 'above1000', label: 'Above Rs 1,000', test: (price) => price > 1000 },
]

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'easy', label: 'Easiest first' },
]

const difficultyRank = { Easy: 0, Medium: 1, Hard: 2 }

export default function Plants() {
  const { plants } = usePlants()
  const { toggleSaved, isSaved } = useSaved()
  const { compareIds } = useCompare()
  const { averageRating } = useReviews()

  // useState: search text, category, the advanced filters, the sort order
  // and how many cards are visible — the list updates live as they change.
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [difficulty, setDifficulty] = useState('All')
  const [sunlight, setSunlight] = useState('All')
  const [priceRange, setPriceRange] = useState('all')
  const [minRating, setMinRating] = useState('0')
  const [sort, setSort] = useState('featured')
  const [visible, setVisible] = useState(PAGE_SIZE)

  // useRef: points at the search input, so the "Go to Search" button can
  // bring the cursor straight into the box without any page reload.
  const searchRef = useRef(null)

  const sunlightOptions = useMemo(
    () => ['All', ...new Set(plants.map((plant) => plant.sunlight))],
    [plants],
  )

  // useMemo: the filtered and sorted list is re-calculated only when one
  // of its inputs actually changes.
  const filteredPlants = useMemo(() => {
    const term = search.trim().toLowerCase()
    const range = priceRanges.find((item) => item.value === priceRange) || priceRanges[0]
    const list = plants.filter((plant) => {
      const matchesSearch =
        term === '' ||
        plant.name.toLowerCase().includes(term) ||
        plant.category.toLowerCase().includes(term)
      const matchesCategory = category === 'All' || plant.category === category
      const matchesDifficulty = difficulty === 'All' || plant.difficulty === difficulty
      const matchesSunlight = sunlight === 'All' || plant.sunlight === sunlight
      const matchesRating = averageRating(plant) >= Number(minRating)
      return matchesSearch && matchesCategory && matchesDifficulty && matchesSunlight && matchesRating && range.test(plant.price)
    })
    const sorted = [...list]
    if (sort === 'price-low') sorted.sort((a, b) => a.price - b.price)
    else if (sort === 'price-high') sorted.sort((a, b) => b.price - a.price)
    else if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'rating') sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    else if (sort === 'easy') sorted.sort((a, b) => difficultyRank[a.difficulty] - difficultyRank[b.difficulty])
    return sorted
  }, [plants, search, category, difficulty, sunlight, priceRange, minRating, sort, averageRating])

  const visiblePlants = filteredPlants.slice(0, visible)

  const resetFilters = () => {
    setSearch('')
    setCategory('All')
    setDifficulty('All')
    setSunlight('All')
    setPriceRange('all')
    setMinRating('0')
    setSort('featured')
    setVisible(PAGE_SIZE)
  }

  return (
    <main className="section page">
      <div className="section-heading section-heading-left">
        <span className="eyebrow">The nursery shelf</span>
        <h2>All plants</h2>
        <p>Search by name, or filter by category. Save the plants you like to My Garden.</p>
      </div>

      <div className="toolbar">
        <label className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setVisible(PAGE_SIZE)
            }}
            placeholder="Search plants, e.g. rose or snake"
            aria-label="Search plants"
          />
        </label>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => searchRef.current && searchRef.current.focus()}
        >
          Go to Search
        </button>
      </div>

      <div className="filter-row" role="group" aria-label="Filter by category">
        {['All', ...categories].map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-btn${category === item ? ' filter-btn-active' : ''}`}
            onClick={() => {
              setCategory(item)
              setVisible(PAGE_SIZE)
            }}
            aria-pressed={category === item}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="advanced-filters">
        <label>
          Difficulty
          <select value={difficulty} onChange={(event) => { setDifficulty(event.target.value); setVisible(PAGE_SIZE) }} aria-label="Filter by difficulty">
            <option value="All">All levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </label>
        <label>
          Sunlight
          <select value={sunlight} onChange={(event) => { setSunlight(event.target.value); setVisible(PAGE_SIZE) }} aria-label="Filter by sunlight">
            {sunlightOptions.map((option) => (
              <option key={option} value={option}>
                {option === 'All' ? 'All sunlight needs' : option}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price
          <select value={priceRange} onChange={(event) => { setPriceRange(event.target.value); setVisible(PAGE_SIZE) }} aria-label="Filter by price range">
            {priceRanges.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Rating
          <select value={minRating} onChange={(event) => { setMinRating(event.target.value); setVisible(PAGE_SIZE) }} aria-label="Filter by minimum rating">
            <option value="0">All ratings</option>
            <option value="4">4.0 stars &amp; up</option>
            <option value="4.5">4.5 stars &amp; up</option>
          </select>
        </label>
        <label>
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort plants">
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="result-count">
        Showing {visiblePlants.length} of {filteredPlants.length} matching plants ({plants.length} in the nursery)
      </p>

      {filteredPlants.length > 0 ? (
        <>
          <div className="card-grid">
            {visiblePlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                isSaved={isSaved(plant.id)}
                onToggleSave={toggleSaved}
              />
            ))}
          </div>
          {visible < filteredPlants.length ? (
            <div className="load-more-row">
              <button type="button" className="btn btn-secondary" onClick={() => setVisible((value) => value + PAGE_SIZE)}>
                Load more plants
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="empty-state">
          <h3>No plant found</h3>
          <p>No plant matches these filters. Try a different name, category or filter.</p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            Clear search &amp; filters
          </button>
        </div>
      )}

      {compareIds.length > 0 ? (
        <div className="compare-bar">
          <span>
            <GitCompareArrows size={16} aria-hidden="true" /> {compareIds.length}{' '}
            {compareIds.length === 1 ? 'plant' : 'plants'} selected to compare
          </span>
          <Link to="/compare" className="btn btn-primary">
            Open comparison
          </Link>
        </div>
      ) : null}
    </main>
  )
}
