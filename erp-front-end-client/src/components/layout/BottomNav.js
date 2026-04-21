import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, ShoppingCart, UtensilsCrossed, User, Package } from 'lucide-react';
import { useCartQuery } from '@/hooks/useCart';
/** Libellés courts en barre (évite chevauchement sur petits écrans) ; `ariaLabel` reste explicite. */
const items = [
    { to: '/menu', label: 'Menu', ariaLabel: 'Menu', icon: UtensilsCrossed },
    { to: '/cart', label: 'Panier', ariaLabel: 'Panier', icon: ShoppingCart },
    { to: '/orders', label: 'Cmd.', ariaLabel: 'Commandes', icon: Package },
    { to: '/reservations', label: 'Résa.', ariaLabel: 'Réservations', icon: CalendarDays },
    { to: '/profile', label: 'Profil', ariaLabel: 'Profil', icon: User },
];
function BottomNav() {
    const location = useLocation();
    const reduceMotion = useReducedMotion();
    const { data: cart } = useCartQuery();
    const cartCount = cart?.items?.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
    const isActive = (to) => location.pathname === to || location.pathname.startsWith(`${to}/`);
    return (_jsx("nav", { className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] backdrop-blur-md supports-[backdrop-filter]:bg-background/80 md:hidden", style: { paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))' }, "aria-label": "Navigation principale", children: _jsx("div", { className: "flex items-end justify-between gap-0 px-1 pt-1", children: items.map(({ to, label, ariaLabel, icon: Icon }) => {
                const active = isActive(to);
                return (_jsxs(Link, { to: to, "aria-label": ariaLabel, "aria-current": active ? 'page' : undefined, className: `relative flex min-h-[48px] min-w-0 flex-1 basis-0 flex-col items-center justify-end gap-0.5 rounded-xl px-0.5 pb-1 pt-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ${active ? 'text-primary' : 'text-muted-foreground'}`, children: [_jsxs(motion.span, { className: "relative flex h-6 w-6 shrink-0 items-center justify-center", whileTap: reduceMotion ? undefined : { scale: 0.88 }, transition: { type: 'spring', stiffness: 500, damping: 28 }, children: [_jsx(Icon, { className: `h-5 w-5 ${active ? 'text-primary' : ''}`, "aria-hidden": true }), to === '/cart' && cartCount > 0 ? (_jsx("span", { className: "absolute -right-2 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground", children: cartCount > 99 ? '99+' : cartCount })) : null] }), _jsx("span", { className: "w-full max-w-[100%] truncate text-center text-[10px] font-semibold leading-none tracking-tight", children: label })] }, to));
            }) }) }));
}
export default BottomNav;
