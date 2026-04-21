import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion, useReducedMotion } from 'framer-motion';
import Navbar from './Navbar';
import BottomNav from './BottomNav';
import CartDrawer from '@/components/cart/CartDrawer';
function AppLayout({ children }) {
    const reduceMotion = useReducedMotion();
    return (_jsxs("div", { className: "min-h-screen bg-muted/40", children: [_jsx(Navbar, {}), _jsx("div", { className: "md:pl-60", children: _jsx(motion.main, { initial: reduceMotion ? false : { opacity: 0, y: 16 }, animate: reduceMotion ? undefined : { opacity: 1, y: 0 }, transition: { duration: 0.28, ease: 'easeOut' }, className: "mx-auto w-full max-w-7xl px-4 pb-28 pt-20 sm:px-6 md:pb-10 md:pt-8 lg:px-8", children: children }) }), _jsx(BottomNav, {}), _jsx(CartDrawer, {})] }));
}
export default AppLayout;
