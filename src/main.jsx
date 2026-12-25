import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource/sora/600.css'
import '@fontsource/sora/700.css'
import './index.css'
import App from './App.jsx'
import { AdminProvider } from './context/AdminContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { CompareProvider } from './context/CompareContext.jsx'
import { MessagesProvider } from './context/MessagesContext.jsx'
import { OrdersProvider } from './context/OrdersContext.jsx'
import { PlantsProvider } from './context/PlantsContext.jsx'
import { RecentProvider } from './context/RecentContext.jsx'
import { RemindersProvider } from './context/RemindersContext.jsx'
import { ReviewsProvider } from './context/ReviewsContext.jsx'
import { SavedProvider } from './context/SavedContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <PlantsProvider>
          <SavedProvider>
            <CartProvider>
              <CompareProvider>
                <ReviewsProvider>
                  <OrdersProvider>
                    <MessagesProvider>
                      <RemindersProvider>
                        <RecentProvider>
                          <AdminProvider>
                            <ToastProvider>
                              <App />
                            </ToastProvider>
                          </AdminProvider>
                        </RecentProvider>
                      </RemindersProvider>
                    </MessagesProvider>
                  </OrdersProvider>
                </ReviewsProvider>
              </CompareProvider>
            </CartProvider>
          </SavedProvider>
        </PlantsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
