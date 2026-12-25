import { Star, StarHalf } from 'lucide-react'

// Shows a rating like 4.5 as five stars (full, half or empty).
export default function Stars({ value, size = 14 }) {
  const stars = []
  for (let i = 1; i <= 5; i++) {
    if (value >= i - 0.25) {
      stars.push(<Star key={i} size={size} fill="currentColor" aria-hidden="true" />)
    } else if (value >= i - 0.75) {
      stars.push(<StarHalf key={i} size={size} fill="currentColor" aria-hidden="true" />)
    } else {
      stars.push(<Star key={i} size={size} aria-hidden="true" />)
    }
  }
  return (
    <span className="stars" role="img" aria-label={`Rated ${value} out of 5`}>
      {stars}
    </span>
  )
}
