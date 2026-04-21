import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useClientSummaryQuery } from '@/hooks/useAuth';
import { useAuthStore, isClientUser } from '@/store/authStore';
import { LoadingSpinner } from '@/components/ui';
function ProtectedRoute({ children }) {
    const location = useLocation();
    const { token, user, hasHydrated, setHasHydrated, logout } = useAuthStore();
    const summaryQuery = useClientSummaryQuery();
    useEffect(() => {
        try {
            if (useAuthStore.persist.hasHydrated()) {
                setHasHydrated(true);
            }
            const unsub = useAuthStore.persist.onFinishHydration(() => setHasHydrated(true));
            return unsub;
        }
        catch {
            setHasHydrated(true);
        }
    }, [setHasHydrated]);
    useEffect(() => {
        const t = window.setTimeout(() => {
            if (!useAuthStore.getState().hasHydrated) {
                setHasHydrated(true);
            }
        }, 1800);
        return () => window.clearTimeout(t);
    }, [setHasHydrated]);
    if (!hasHydrated) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-muted/40", children: _jsx(LoadingSpinner, { size: "lg", text: "Chargement de la session..." }) }));
    }
    if (!token) {
        return _jsx(Navigate, { to: "/auth?mode=login", replace: true, state: { from: location.pathname } });
    }
    if (user && !isClientUser(user)) {
        return _jsx(Navigate, { to: "/403", replace: true });
    }
    if (summaryQuery.isError && !user) {
        logout();
        return _jsx(Navigate, { to: "/auth?mode=login", replace: true });
    }
    if (summaryQuery.isLoading && !user) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-muted/40", children: _jsx(LoadingSpinner, { size: "lg", text: "V\u00E9rification du compte..." }) }));
    }
    if (summaryQuery.data?.user && !isClientUser(summaryQuery.data.user)) {
        return _jsx(Navigate, { to: "/403", replace: true });
    }
    return _jsx(_Fragment, { children: children ?? _jsx(Outlet, {}) });
}
export default ProtectedRoute;
