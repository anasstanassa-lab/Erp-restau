import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import LandingPage from '@/pages/LandingPage';
import AuthPage from '@/pages/auth/AuthPage';
import ForbiddenPage from '@/pages/ForbiddenPage';
import NotFoundPage from '@/pages/NotFoundPage';
import MenuPage from '@/pages/menu/MenuPage';
import MenuDetailPage from '@/pages/menu/MenuDetailPage';
import FavoritesPage from '@/pages/favorites/FavoritesPage';
import CartPage from '@/pages/cart/CartPage';
import OrderSuccessPage from '@/pages/orders/OrderSuccessPage';
import OrderTrackingPage from '@/pages/orders/OrderTrackingPage';
import OrdersPage from '@/pages/orders/OrdersPage';
import OrderDetailPage from '@/pages/orders/OrderDetailPage';
import ReservationsPage from '@/pages/reservations/ReservationsPage';
import LoyaltyPage from '@/pages/loyalty/LoyaltyPage';
import ProfilePage from '@/pages/profile/ProfilePage';
import PaymentsPage from '@/pages/payments/PaymentsPage';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
        },
    },
});
function AppRouter() {
    return (_jsx(QueryClientProvider, { client: queryClient, children: _jsxs(BrowserRouter, { future: { v7_startTransition: true, v7_relativeSplatPath: true }, children: [_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(LandingPage, {}) }), _jsx(Route, { path: "/auth", element: _jsx(AuthPage, {}) }), _jsx(Route, { path: "/403", element: _jsx(ForbiddenPage, {}) }), _jsx(Route, { path: "/login", element: _jsx(Navigate, { to: "/auth?mode=login", replace: true }) }), _jsx(Route, { path: "/register", element: _jsx(Navigate, { to: "/auth?mode=register", replace: true }) }), _jsxs(Route, { element: _jsx(ProtectedRoute, {}), children: [_jsx(Route, { path: "menu", element: _jsx(MenuPage, {}) }), _jsx(Route, { path: "menu/:id", element: _jsx(MenuDetailPage, {}) }), _jsx(Route, { path: "favorites", element: _jsx(FavoritesPage, {}) }), _jsx(Route, { path: "cart", element: _jsx(CartPage, {}) }), _jsx(Route, { path: "orders/success/:orderId", element: _jsx(OrderSuccessPage, {}) }), _jsx(Route, { path: "orders/track/:orderId", element: _jsx(OrderTrackingPage, {}) }), _jsx(Route, { path: "orders", element: _jsx(OrdersPage, {}) }), _jsx(Route, { path: "orders/:orderId", element: _jsx(OrderDetailPage, {}) }), _jsx(Route, { path: "reservations", element: _jsx(ReservationsPage, {}) }), _jsx(Route, { path: "loyalty", element: _jsx(LoyaltyPage, {}) }), _jsx(Route, { path: "profile", element: _jsx(ProfilePage, {}) }), _jsx(Route, { path: "payments", element: _jsx(PaymentsPage, {}) })] }), _jsx(Route, { path: "*", element: _jsx(NotFoundPage, {}) })] }), _jsx(Toaster, { position: "top-center", richColors: true, closeButton: true, duration: 4000 })] }) }));
}
export default AppRouter;
