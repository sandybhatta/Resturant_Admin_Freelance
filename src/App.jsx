import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login from './pages/Login'
import { AuthProvider } from './hooks/useAuth'
import ProtectedRoute from './components/layout/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import KitchenView from './components/features/orders/KitchenView'
import MenuCategories from './pages/MenuCategories'
import MenuItems from './pages/MenuItems'
import Reservations from './pages/Reservations'
import Events from './pages/Events'
import Reviews from './pages/Reviews'
import Coupons from './pages/Coupons'
import BlogPosts from './pages/BlogPosts'
import ContactMessages from './pages/ContactMessages'
import Customers from './pages/Customers'
import Analytics from './pages/Analytics'
import { NotificationProvider } from './context/NotificationContext'
import Settings from './pages/Settings'

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <div className="min-h-screen bg-dark-bg text-gray-100 font-sans">
          <Toaster 
            position="top-right"
            toastOptions={{
              style: {
                background: '#1E293B',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
              },
            }}
          />
          <Routes>
            <Route path="/admin/login" element={<Login />} />
            
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<Dashboard />} />
                <Route path="/admin/analytics" element={<Analytics />} />
                <Route path="/admin/orders" element={<Orders />} />
                <Route path="/admin/kitchen" element={<KitchenView />} />
                <Route path="/admin/menu-categories" element={<MenuCategories />} />
                <Route path="/admin/menu-items" element={<MenuItems />} />
                <Route path="/admin/reservations" element={<Reservations />} />
                <Route path="/admin/events" element={<Events />} />
                <Route path="/admin/reviews" element={<Reviews />} />
                <Route path="/admin/coupons" element={<Coupons />} />
                <Route path="/admin/blog-posts" element={<BlogPosts />} />
                <Route path="/admin/contact-messages" element={<ContactMessages />} />
                <Route path="/admin/customers" element={<Customers />} />
                <Route path="/admin/settings" element={<Settings />} />
                {/* Add other protected routes here */}
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </div>
      </NotificationProvider>
    </AuthProvider>
  )
}

export default App
