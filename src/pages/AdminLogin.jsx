import { useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext.jsx'

// The owner's login lives at its own URL, /admin/login — it is not linked
// from the public navigation. Customers never need to see this page.
export default function AdminLogin() {
  const { isAdmin, login } = useAdmin()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')

  if (isAdmin) return <Navigate to="/admin" replace />

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (login(form.username, form.password)) {
      navigate('/admin')
    } else {
      setError('Wrong username or password. Please try again.')
    }
  }

  return (
    <main className="section page">
      <div className="login-card">
        <span className="login-icon">
          <LockKeyhole size={26} aria-hidden="true" />
        </span>
        <h2>Owner login</h2>
        <p>This area is only for the SabzBagh owner, to manage the plant list.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Username
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
              placeholder="admin"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              placeholder="Your password"
            />
          </label>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary">
            Log in to dashboard
          </button>
        </form>
        <p className="login-hint">Demo credentials for marking: admin / change-me-before-deploy (set your own in AdminContext.jsx)</p>
      </div>
    </main>
  )
}
