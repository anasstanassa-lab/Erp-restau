import type { ComponentType } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  CreditCard,
  Gift,
  Heart,
  LogOut,
  ShoppingCart,
  User,
  UtensilsCrossed,
  Package,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/authStore'
import { useCartQuery } from '@/hooks/useCart'
import { useCartUiStore } from '@/store/cartUiStore'
import { useLogoutMutation } from '@/hooks/useAuth'

interface NavigationItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
}

const navigationItems: NavigationItem[] = [
  { to: '/menu', label: 'Menu', icon: UtensilsCrossed },
  { to: '/favorites', label: 'Favoris', icon: Heart },
  { to: '/cart', label: 'Panier', icon: ShoppingCart },
  { to: '/orders', label: 'Commandes', icon: Package },
  { to: '/reservations', label: 'Réservations', icon: CalendarDays },
  { to: '/loyalty', label: 'Fidélité', icon: Gift },
  { to: '/payments', label: 'Paiements', icon: CreditCard },
  { to: '/profile', label: 'Profil', icon: User },
]

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { setDrawerOpen } = useCartUiStore()
  const logoutMutation = useLogoutMutation()
  const { data: cart } = useCartQuery()

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0

  const isActive = (to: string) =>
    location.pathname === to || location.pathname.startsWith(`${to}/`)

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => toast.success('Déconnexion effectuée.'),
      onError: () => toast.message('Session terminée.'),
      onSettled: () => navigate('/auth?mode=login', { replace: true }),
    })
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden">
        <Link to="/menu" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <span className="font-semibold text-foreground">Restaurant</span>
        </Link>
        <button
          type="button"
          className="relative rounded-lg p-2 text-foreground hover:bg-muted md:hidden"
          aria-label="Ouvrir le panier"
          onClick={() => setDrawerOpen(true)}
        >
          <ShoppingCart className="h-6 w-6" />
          {cartCount > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          ) : null}
        </button>
      </header>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-card md:flex">
        <div className="border-b border-border px-5 py-5">
          <Link to="/menu" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Restaurant</p>
              <p className="text-lg font-semibold text-foreground">Espace client</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.to === '/cart' && cartCount > 0 ? (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                    {cartCount}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-border p-3">
          <div className="mb-2 rounded-xl bg-muted p-3">
            <p className="text-sm font-semibold text-foreground">{user?.name ?? 'Client'}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/15"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  )
}

export default Navbar
