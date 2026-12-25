import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'

// Shared layout: Navbar on top, the current page in the middle through
// Outlet, and Footer at the bottom. Every page opens inside this layout.
// It also carries the Back-to-Top button, which appears after scrolling.
export default function Layout() {
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="layout">
      <Navbar />
      <div className="layout-main">
        <Outlet />
      </div>
      <Footer />
      {showTop ? (
        <button
          type="button"
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
        >
          <ArrowUp size={19} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
