import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="section page">
      <div className="empty-state">
        <span className="eyebrow">404 — Page Not Found</span>
        <h2>This plant did not grow here</h2>
        <p>
          The page you are looking for does not exist. The link may be wrong, or the page may
          have been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Go to Home
        </Link>
      </div>
    </main>
  )
}
