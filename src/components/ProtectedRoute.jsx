import { Navigate } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext.jsx'

// Guards the admin area: anyone who is not logged in as the owner is
// sent to the separate admin login page at /admin/login.
export default function ProtectedRoute({ children }) {
  const { isAdmin } = useAdmin()
  if (!isAdmin) return <Navigate to="/admin/login" replace />
  return children
}
