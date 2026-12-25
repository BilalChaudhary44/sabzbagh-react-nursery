import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import About from './pages/About.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import Cart from './pages/Cart.jsx'
import Compare from './pages/Compare.jsx'
import Finder from './pages/Finder.jsx'
import Home from './pages/Home.jsx'
import Invoice from './pages/Invoice.jsx'
import NotFound from './pages/NotFound.jsx'
import PlantDetails from './pages/PlantDetails.jsx'
import Plants from './pages/Plants.jsx'
import Saved from './pages/Saved.jsx'
import TrackOrder from './pages/TrackOrder.jsx'

// All routes are nested inside the shared Layout route, so every page
// opens with the same Navbar on top and Footer at the bottom (Outlet).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="plants" element={<Plants />} />
        <Route path="plant/:id" element={<PlantDetails />} />
        <Route path="my-garden" element={<Saved />} />
        <Route path="cart" element={<Cart />} />
        <Route path="track" element={<TrackOrder />} />
        <Route path="invoice/:orderId" element={<Invoice />} />
        <Route path="finder" element={<Finder />} />
        <Route path="compare" element={<Compare />} />
        <Route path="about" element={<About />} />
        <Route path="admin/login" element={<AdminLogin />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
