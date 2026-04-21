import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from 'framer-motion';
import Navbar from './Navbar';
function MainLayout({ children }) {
    return (_jsxs("div", { className: "min-h-screen bg-gray-50", children: [_jsx(Navbar, {}), _jsx("div", { className: "md:pl-72", children: _jsx(motion.main, { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, ease: 'easeOut' }, className: "mx-auto w-full max-w-7xl px-4 pb-24 pt-20 sm:px-6 md:pb-10 md:pt-8 lg:px-8", children: children }) })] }));
}
export default MainLayout;
