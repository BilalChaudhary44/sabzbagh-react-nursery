import { useState } from 'react'
import { Leaf, Menu, Moon, ShoppingCart, Sun, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useSaved } from '../context/SavedContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/plants', label: 'Plants' },
  { to: '/finder', label: 'Plant Finder' },
  { to: '/my-garden', label: 'My Garden', badge: 'saved' },
  { to: '/track', label: 'Track Order' },
  { to: '/about', label: 'About & Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { savedIds } = useSaved()
  const { count } = useCart()
  const { theme, toggleTheme } = useTheme()

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`

  const renderLinks = (onNavigate) =>
    links.map((link) => (
      <NavLink key={link.to} to={link.to} end={link.end} className={linkClass} onClick={onNavigate}>
        {link.label}
        {link.badge === 'saved' && savedIds.length > 0 ? (
          <span className="nav-badge">{savedIds.length}</span>
        ) : null}
      </NavLink>
    ))

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <Leaf size={20} aria-hidden="true" />
          </span>
          Sabz<em>Bagh</em>
        </Link>

        <nav className="nav-desktop" aria-label="Main navigation">
          {renderLinks()}
        </nav>

        <div className="nav-tools">
          <NavLink to="/cart" className={linkClass} aria-label="Shopping cart">
            <ShoppingCart size={18} aria-hidden="true" />
            {count > 0 ? <span className="nav-badge">{count}</span> : null}
          </NavLink>
          <button
            type="button"
            className="nav-toggle theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="nav-mobile" aria-label="Mobile navigation">
          {renderLinks(() => setOpen(false))}
          <NavLink to="/cart" className={linkClass} onClick={() => setOpen(false)}>
            Cart {count > 0 ? `(${count})` : ''}
          </NavLink>
          <NavLink to="/compare" className={linkClass} onClick={() => setOpen(false)}>
            Compare Plants
          </NavLink>
        </nav>
      ) : null}
    </header>
  )
}
