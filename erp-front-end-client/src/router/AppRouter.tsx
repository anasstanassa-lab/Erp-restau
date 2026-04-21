import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import LandingPage from '@/pages/LandingPage'
import AuthPage from '@/pages/auth/AuthPage'
import ForbiddenPage from '@/pages/ForbiddenPage'
import NotFoundPage from '@/pages/NotFoundPage'
import MenuPage from '@/pages/menu/MenuPage'
import MenuDetailPage from '@/pages/menu/MenuDetailPage'
import FavoritesPage from '@/pages/favorites/FavoritesPage'
import CartPage from '@/pages/cart/CartPage'
import OrderSuccessPage from '@/pages/orders/OrderSuccessPage'
import OrderTrackingPage from '@/pages/orders/OrderTrackingPage'
import OrdersPage from '@/pages/orders/OrdersPage'
import OrderDetailPage from '@/pages/orders/OrderDetailPage'
import ReservationsPage from '@/pages/reservations/ReservationsPage'
import LoyaltyPage from '@/pages/loyalty/LoyaltyPage'
import ProfilePage from '@/pages/profile/ProfilePage'
import PaymentsPage from '@/pages/payments/PaymentsPage'
import ProtectedRoute from '@/components/shared/ProtectedRoute'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function AppRouter() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="/login" element={<Navigate to="/auth?mode=login" replace />} />
          <Route path="/register" element={<Navigate to="/auth?mode=register" replace />} />

          <Route element={<ProtectedRoute />}>
            <Route path="menu" element={<MenuPage />} />
            <Route path="menu/:id" element={<MenuDetailPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="orders/success/:orderId" element={<OrderSuccessPage />} />
            <Route path="orders/track/:orderId" element={<OrderTrackingPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:orderId" element={<OrderDetailPage />} />
            <Route path="reservations" element={<ReservationsPage />} />
            <Route path="loyalty" element={<LoyaltyPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="payments" element={<PaymentsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <Toaster position="top-center" richColors closeButton duration={4000} />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default AppRouter
