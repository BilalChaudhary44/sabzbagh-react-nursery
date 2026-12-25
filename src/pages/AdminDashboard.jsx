import { useMemo, useState } from 'react'
import { Download, LogOut, Pencil, RotateCcw, Trash2, X } from 'lucide-react'
import { categories } from '../data/data.js'
import { useAdmin } from '../context/AdminContext.jsx'
import { useMessages } from '../context/MessagesContext.jsx'
import { ORDER_STATUSES, useOrders } from '../context/OrdersContext.jsx'
import { usePlants } from '../context/PlantsContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const emptyForm = {
  name: '',
  category: 'Indoor',
  price: '',
  stock: '10',
  image: '',
  sunlight: '',
  watering: '',
  difficulty: 'Easy',
  benefits: '',
  description: '',
}

const tabs = [
  { key: 'plants', label: 'Plants' },
  { key: 'orders', label: 'Orders' },
  { key: 'messages', label: 'Messages' },
]

export default function AdminDashboard() {
  const { logout } = useAdmin()
  const { plants, addPlant, updatePlant, removePlant, resetPlants } = usePlants()
  const { orders, updateOrderStatus } = useOrders()
  const { messages, removeMessage } = useMessages()
  const { showToast } = useToast()

  const [tab, setTab] = useState('plants')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [adminSearch, setAdminSearch] = useState('')

  const stats = useMemo(() => {
    const stockValue = plants.reduce((sum, plant) => sum + plant.price * (plant.stock ?? 0), 0)
    const revenue = orders.reduce((sum, order) => sum + order.total, 0)
    const lowStock = plants.filter((plant) => (plant.stock ?? 0) > 0 && (plant.stock ?? 0) <= 5).length
    const outOfStock = plants.filter((plant) => (plant.stock ?? 0) <= 0).length
    return { stockValue, revenue, lowStock, outOfStock }
  }, [plants, orders])

  const visiblePlants = useMemo(() => {
    const term = adminSearch.trim().toLowerCase()
    if (!term) return plants
    return plants.filter(
      (plant) => plant.name.toLowerCase().includes(term) || plant.category.toLowerCase().includes(term),
    )
  }, [plants, adminSearch])

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const startEdit = (plant) => {
    setEditingId(plant.id)
    setForm({
      name: plant.name,
      category: plant.category,
      price: String(plant.price),
      stock: String(plant.stock ?? 10),
      image: plant.image || '',
      sunlight: plant.sunlight,
      watering: plant.watering,
      difficulty: plant.difficulty,
      benefits: plant.benefits,
      description: plant.description,
    })
    setError('')
    setNotice(`Editing “${plant.name}” — change the fields and press Save changes.`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
    setNotice('')
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const price = Number(form.price)
    const stock = Number(form.stock)
    if (form.name.trim().length < 3) {
      setError('Plant name must be at least 3 characters.')
      return
    }
    if (!price || price <= 0) {
      setError('Price must be a number greater than zero.')
      return
    }
    if (Number.isNaN(stock) || stock < 0) {
      setError('Stock must be zero or more.')
      return
    }
    if (form.sunlight.trim() === '' || form.watering.trim() === '') {
      setError('Sunlight and watering are required — every plant needs its care guide.')
      return
    }
    if (form.description.trim().length < 20) {
      setError('Description must be at least 20 characters.')
      return
    }
    const data = {
      name: form.name.trim(),
      category: form.category,
      price,
      stock,
      image: form.image.trim(),
      sunlight: form.sunlight.trim(),
      watering: form.watering.trim(),
      difficulty: form.difficulty,
      benefits: form.benefits.trim() || 'A healthy addition to your space.',
      description: form.description.trim(),
    }
    if (editingId) {
      updatePlant(editingId, data)
      setNotice(`“${data.name}” has been updated everywhere on the website.`)
      showToast(`${data.name} updated.`)
    } else {
      addPlant(data)
      setNotice(`“${data.name}” has been added and is now live on the Plants page.`)
      showToast(`${data.name} added.`)
    }
    setForm(emptyForm)
    setEditingId(null)
    setError('')
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(plants, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'sabzbagh-plants.json'
    link.click()
    URL.revokeObjectURL(url)
    showToast('Plant list downloaded as JSON.')
  }

  return (
    <main className="section page">
      <div className="admin-head">
        <div className="section-heading section-heading-left">
          <span className="eyebrow">Owner area</span>
          <h2>Admin Dashboard</h2>
          <p>
            Manage the nursery: plants, stock, customer orders and messages. Changes are saved
            in the browser and appear on the public pages straight away.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={logout}>
          <LogOut size={16} aria-hidden="true" /> Logout
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <strong>{plants.length}</strong>
          <span>Plants live</span>
        </div>
        <div className="stat-card">
          <strong>Rs {stats.stockValue.toLocaleString('en-PK')}</strong>
          <span>Stock value</span>
        </div>
        <div className="stat-card">
          <strong>{orders.length}</strong>
          <span>Orders received</span>
        </div>
        <div className="stat-card">
          <strong>Rs {stats.revenue.toLocaleString('en-PK')}</strong>
          <span>Order revenue</span>
        </div>
        <div className="stat-card">
          <strong>{stats.lowStock}</strong>
          <span>Low stock plants</span>
        </div>
        <div className="stat-card">
          <strong>{stats.outOfStock}</strong>
          <span>Out of stock</span>
        </div>
      </div>

      <div className="filter-row admin-tabs" role="group" aria-label="Admin sections">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`filter-btn${tab === item.key ? ' filter-btn-active' : ''}`}
            onClick={() => setTab(item.key)}
            aria-pressed={tab === item.key}
          >
            {item.label}
            {item.key === 'orders' && orders.length > 0 ? ` (${orders.length})` : ''}
            {item.key === 'messages' && messages.length > 0 ? ` (${messages.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'plants' ? (
        <div className="admin-layout">
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <h3>{editingId ? 'Edit plant' : 'Add a new plant'}</h3>
            <label>
              Plant name
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Jade Plant" />
            </label>
            <label>
              Category
              <select name="category" value={form.category} onChange={handleChange}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Price (Rs)
              <input type="number" name="price" value={form.price} onChange={handleChange} min="1" placeholder="e.g. 550" />
            </label>
            <label>
              Stock (plants available)
              <input type="number" name="stock" value={form.stock} onChange={handleChange} min="0" placeholder="e.g. 10" />
            </label>
            <label>
              Photo URL (optional)
              <input type="text" name="image" value={form.image} onChange={handleChange} placeholder="/plants/plant-1.jpg or https://…" />
            </label>
            <label>
              Sunlight
              <input type="text" name="sunlight" value={form.sunlight} onChange={handleChange} placeholder="e.g. Bright indirect light" />
            </label>
            <label>
              Watering
              <input type="text" name="watering" value={form.watering} onChange={handleChange} placeholder="e.g. Once a week" />
            </label>
            <label>
              Difficulty
              <select name="difficulty" value={form.difficulty} onChange={handleChange}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </label>
            <label>
              Benefits
              <input type="text" name="benefits" value={form.benefits} onChange={handleChange} placeholder="e.g. Purifies the air" />
            </label>
            <label>
              Description
              <textarea name="description" value={form.description} onChange={handleChange} rows="3" placeholder="A short, honest description of this plant" />
            </label>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            {notice ? (
              <p className="form-success-inline" role="status">
                {notice}
              </p>
            ) : null}
            <div className="form-button-row">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save changes' : 'Add plant'}
              </button>
              {editingId ? (
                <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                  <X size={15} aria-hidden="true" /> Cancel edit
                </button>
              ) : null}
            </div>
          </form>

          <div>
            <h3 className="admin-list-title">Live plants</h3>
            <div className="toolbar">
              <label className="search-box">
                <input
                  type="text"
                  value={adminSearch}
                  onChange={(event) => setAdminSearch(event.target.value)}
                  placeholder="Search plants…"
                  aria-label="Search plants in admin"
                />
              </label>
            </div>
            <div className="form-button-row admin-tools">
              <button type="button" className="btn btn-secondary" onClick={handleExport}>
                <Download size={15} aria-hidden="true" /> Export plant list (JSON)
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  resetPlants()
                  cancelEdit()
                  setNotice('The original 50 plants from data.js have been restored.')
                  showToast('Default plant list restored.')
                }}
              >
                <RotateCcw size={15} aria-hidden="true" /> Restore default plants
              </button>
            </div>
            <ul className="admin-list">
              {visiblePlants.map((plant) => (
                <li key={plant.id}>
                  <div>
                    <strong>{plant.name}</strong>
                    <span>
                      {plant.category} — Rs {plant.price.toLocaleString('en-PK')} — stock{' '}
                      {plant.stock ?? 0}
                    </span>
                  </div>
                  <div className="admin-item-actions">
                    <button type="button" className="edit-btn" onClick={() => startEdit(plant)} aria-label={`Edit ${plant.name}`}>
                      <Pencil size={15} aria-hidden="true" /> Edit
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => {
                        removePlant(plant.id)
                        if (editingId === plant.id) cancelEdit()
                        setNotice(`“${plant.name}” has been removed from the website.`)
                      }}
                      aria-label={`Delete ${plant.name}`}
                    >
                      <Trash2 size={15} aria-hidden="true" /> Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {visiblePlants.length === 0 ? <p className="result-count">No plant matches “{adminSearch}”.</p> : null}
          </div>
        </div>
      ) : null}

      {tab === 'orders' ? (
        <div>
          {orders.length === 0 ? (
            <div className="empty-state">
              <h3>No orders yet</h3>
              <p>Orders placed from the Cart page will appear here, ready to confirm, pack and deliver.</p>
            </div>
          ) : (
            <ul className="admin-list">
              {orders.map((order) => (
                <li key={order.id} className="admin-order">
                  <div>
                    <strong>
                      {order.id} — {order.customer.name} ({order.customer.city})
                    </strong>
                    <span>
                      {order.items.map((item) => `${item.name} × ${item.qty}`).join(', ')} — Rs{' '}
                      {order.total.toLocaleString('en-PK')} — {order.customer.phone} —{' '}
                      {new Date(order.placedAt).toLocaleDateString('en-PK')}
                      {order.giftNote ? ` — GIFT, note card: “${order.giftNote}”` : ''}
                      {order.giftFee > 0 && !order.giftNote ? ' — GIFT (no note)' : ''}
                    </span>
                  </div>
                  <label className="order-status">
                    Status
                    <select
                      value={order.status}
                      onChange={(event) => {
                        updateOrderStatus(order.id, event.target.value)
                        showToast(`Order ${order.id} is now ${event.target.value}.`)
                      }}
                      aria-label={`Status of order ${order.id}`}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {tab === 'messages' ? (
        <div>
          {messages.length === 0 ? (
            <div className="empty-state">
              <h3>Inbox is empty</h3>
              <p>Messages sent from the About &amp; Contact form will appear here.</p>
            </div>
          ) : (
            <ul className="admin-list">
              {messages.map((message) => (
                <li key={message.id}>
                  <div>
                    <strong>
                      {message.name} — {message.phone}
                    </strong>
                    <span>
                      {message.message} — {new Date(message.receivedAt).toLocaleDateString('en-PK')}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => removeMessage(message.id)}
                    aria-label={`Delete message from ${message.name}`}
                  >
                    <Trash2 size={15} aria-hidden="true" /> Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </main>
  )
}
