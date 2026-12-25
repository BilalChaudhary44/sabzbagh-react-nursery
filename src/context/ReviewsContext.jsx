import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage.js'

// ReviewsContext: customer reviews per plant. Two sample reviews are
// generated for every plant so a new visitor never sees an empty section;
// reviews a visitor writes are stored with useLocalStorage.
const ReviewsContext = createContext(null)

const sampleNames = ['Ayesha Khan', 'Muhammad Ali', 'Fatima Noor', 'Usman Tariq', 'Hira Shahid', 'Bilal Hussain']
const sampleTexts = [
  'Arrived healthy and exactly as shown. The care guide made it easy to look after.',
  'Good quality plant, packed very safely. It is growing well on my balcony.',
  'Fresh and green when it arrived. I would happily order from SabzBagh again.',
  'The pot was fixed properly in the box and not a single leaf was damaged.',
]

export function seededReviews(plantId) {
  const first = sampleNames[plantId % sampleNames.length]
  const second = sampleNames[(plantId + 3) % sampleNames.length]
  return [
    { name: first, rating: 4 + (plantId % 2), text: sampleTexts[plantId % sampleTexts.length], sample: true },
    { name: second, rating: 5 - (plantId % 2), text: sampleTexts[(plantId + 2) % sampleTexts.length], sample: true },
  ]
}

export function ReviewsProvider({ children }) {
  const [userReviews, setUserReviews] = useLocalStorage('sabzbagh-reviews', {})

  const getReviews = useCallback(
    (plantId) => [...(userReviews[plantId] || []), ...seededReviews(plantId)],
    [userReviews],
  )

  const addReview = useCallback(
    (plantId, review) => {
      setUserReviews((prev) => ({
        ...prev,
        [plantId]: [{ ...review, date: new Date().toISOString() }, ...(prev[plantId] || [])],
      }))
    },
    [setUserReviews],
  )

  const averageRating = useCallback(
    (plant) => {
      const reviews = getReviews(plant.id)
      if (reviews.length === 0) return plant.rating
      const sum = reviews.reduce((total, review) => total + review.rating, 0)
      // Blend the nursery's base rating with the review average.
      return Math.round(((plant.rating + sum / reviews.length) / 2) * 10) / 10
    },
    [getReviews],
  )

  const value = useMemo(
    () => ({ getReviews, addReview, averageRating }),
    [getReviews, addReview, averageRating],
  )

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>
}

export function useReviews() {
  return useContext(ReviewsContext)
}
