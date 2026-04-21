import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui';
import { UtensilsCrossed, Bookmark, Star, Gift, Lock } from 'lucide-react';
function HomePage() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthStore();
    if (!isAuthenticated) {
        return (_jsxs("div", { className: "min-h-screen bg-white flex flex-col", children: [_jsx("section", { className: "bg-gradient-to-br from-orange-50 to-white py-12 sm:py-16", children: _jsxs("div", { className: "max-w-7xl mx-auto px-4 text-center", children: [_jsx("h1", { className: "text-4xl sm:text-5xl font-bold text-gray-900 mb-4", children: "Bienvenue au Restaurant" }), _jsx("p", { className: "text-lg text-gray-600 mb-8 max-w-2xl mx-auto", children: "D\u00E9couvrez une exp\u00E9rience culinaire unique. Commandez en ligne, r\u00E9servez une table et explorez nos d\u00E9licieuses sp\u00E9cialit\u00E9s." }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-4 justify-center", children: [_jsx(Button, { variant: "primary", size: "lg", onClick: () => navigate('/auth?mode=login'), children: "Se connecter" }), _jsx(Button, { variant: "outline", size: "lg", onClick: () => navigate('/auth?mode=register'), children: "S'inscrire" })] })] }) }), _jsx("section", { className: "py-12 sm:py-16", children: _jsx("div", { className: "max-w-7xl mx-auto px-4", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-8", children: [_jsxs("div", { className: "p-6 bg-orange-50 rounded-xl", children: [_jsx(UtensilsCrossed, { className: "w-12 h-12 text-orange-500 mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "Commandez en ligne" }), _jsx("p", { className: "text-gray-600", children: "Explorez notre menu et commandez vos plats pr\u00E9f\u00E9r\u00E9s directement en ligne." })] }), _jsxs("div", { className: "p-6 bg-blue-50 rounded-xl", children: [_jsx(Bookmark, { className: "w-12 h-12 text-blue-500 mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "R\u00E9servez une table" }), _jsx("p", { className: "text-gray-600", children: "Réservez votre table à l'avance pour garantir une place à vos heures préférées." })] }), _jsxs("div", { className: "p-6 bg-green-50 rounded-xl", children: [_jsx(Star, { className: "w-12 h-12 text-green-500 mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "Partagez vos avis" }), _jsx("p", { className: "text-gray-600", children: "Notez votre expérience et aidez d'autres clients à découvrir nos meilleurs plats." })] }), _jsxs("div", { className: "p-6 bg-purple-50 rounded-xl", children: [_jsx(Gift, { className: "w-12 h-12 text-purple-500 mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "Programme fid\u00E9lit\u00E9" }), _jsx("p", { className: "text-gray-600", children: "Gagnez des points \u00E0 chaque commande et profitez de r\u00E9compenses exclusives." })] })] }) }) })] }));
    }
    // Authenticated Home
    return (_jsx(MainLayout, { children: _jsxs("div", { className: "text-center py-12", children: [_jsx("h1", { className: "text-4xl font-bold text-gray-900 mb-4", children: "Bienvenue sur votre espace" }), _jsx("p", { className: "text-lg text-gray-600 mb-8", children: "Explorez nos services pour commander, r\u00E9server et bien plus encore." }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6", children: [
                        { icon: UtensilsCrossed, label: 'Menu', href: '/menu' },
                        { icon: Bookmark, label: 'Mes Commandes', href: '/orders' },
                        { icon: Bookmark, label: 'Réservations', href: '/reservations' },
                        { icon: Star, label: 'Avis', href: '/reviews' },
                        { icon: Gift, label: 'Fidélité', href: '/loyalty' },
                        { icon: Lock, label: 'Mon Profil', href: '/profile' },
                    ].map(({ icon: Icon, label, href }) => (_jsxs("button", { onClick: () => navigate(href), className: "p-6 bg-white border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 transition-all group", children: [_jsx(Icon, { className: "w-8 h-8 text-gray-500 mx-auto mb-3 group-hover:text-orange-500 transition-colors" }), _jsx("p", { className: "font-semibold text-gray-900", children: label })] }, href))) })] }) }));
}
export default HomePage;
