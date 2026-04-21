import { PropsWithChildren, useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useClientSummaryQuery } from '@/hooks/useAuth'
import { useAuthStore, isClientUser } from '@/store/authStore'
import { LoadingSpinner } from '@/components/ui'

function ProtectedRoute({ children }: PropsWithChildren) {
  const location = useLocation()
  const { token, user, hasHydrated, setHasHydrated, logout } = useAuthStore()

  const summaryQuery = useClientSummaryQuery()

  useEffect(() => {
    try {
      if (useAuthStore.persist.hasHydrated()) {
        setHasHydrated(true)
      }
      const unsub = useAuthStore.persist.onFinishHydration(() => setHasHydrated(true))
      return unsub
    } catch {
      setHasHydrated(true)
    }
  }, [setHasHydrated])

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!useAuthStore.getState().hasHydrated) {
        setHasHydrated(true)
      }
    }, 1800)
    return () => window.clearTimeout(t)
  }, [setHasHydrated])

  if (!hasHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <LoadingSpinner size="lg" text="Chargement de la session..." />
      </div>
    )
  }

  if (!token) {
    return <Navigate to="/auth?mode=login" replace state={{ from: location.pathname }} />
  }

  if (user && !isClientUser(user)) {
    return <Navigate to="/403" replace />
  }

  if (summaryQuery.isError && !user) {
    logout()
    return <Navigate to="/auth?mode=login" replace />
  }

  if (summaryQuery.isLoading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <LoadingSpinner size="lg" text="Vérification du compte..." />
      </div>
    )
  }

  if (summaryQuery.data?.user && !isClientUser(summaryQuery.data.user)) {
    return <Navigate to="/403" replace />
  }

  return <>{children ?? <Outlet />}</>
}

export default ProtectedRoute
